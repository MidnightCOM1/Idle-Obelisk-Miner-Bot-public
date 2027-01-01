package dev.iom.companion

import android.content.Context
import android.net.ConnectivityManager
import android.net.IpPrefix
import android.net.Network
import android.net.NetworkCapabilities
import android.os.SystemClock
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.io.InputStream
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.SocketTimeoutException
import java.security.KeyPairGenerator
import java.security.KeyStore
import java.security.MessageDigest
import java.security.SecureRandom
import java.security.spec.ECGenParameterSpec
import java.util.Date
import java.util.concurrent.ConcurrentHashMap
import javax.crypto.Mac
import javax.crypto.spec.SecretKeySpec
import javax.net.ssl.KeyManagerFactory
import javax.net.ssl.SSLContext
import javax.net.ssl.SSLServerSocket
import javax.net.ssl.SSLSocket
import javax.security.auth.x500.X500Principal
import kotlin.concurrent.thread

/** One explicit Wi-Fi session. The caller must pin the leaf certificate before sending the PIN. */
object WifiLink {
    private const val PORT = 49871
    private const val ALIAS = "iom-wifi-v1"
    private const val REJECT = """{"ok":false,"error":"Pairing rejected"}"""
    @Volatile var address: String? = null
        private set
    @Volatile var pairing = ""
        private set
    @Volatile var error: String? = null
        private set
    @Volatile private var current: Listener? = null

    val qrStatus: String? get() = current?.qrStatus()

    @Synchronized fun start(context: Context, ticket: String? = null) {
        if (ticket != null) {
            require(Regex("IOM1:[0-9A-F]{40}").matches(ticket))
            stop()
        }
        if (current != null) return
        Session.reset()
        val listener = Listener(context.applicationContext.getSystemService(ConnectivityManager::class.java), ticket)
        error = null
        current = listener
        thread(name = "companion-wifi", isDaemon = true) { listener.serve() }
    }

    @Synchronized fun stop() {
        val old = current
        current = null
        address = null
        pairing = ""
        error = null
        old?.close()
    }

    private data class Lan(val network: Network, val ip: Inet4Address, val subnet: IpPrefix, val nic: String)

    private fun lan(cm: ConnectivityManager): Lan? {
        val network = cm.activeNetwork ?: return null
        val caps = cm.getNetworkCapabilities(network) ?: return null
        if (!caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
            caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN) ||
            !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN)) return null
        val link = cm.getLinkProperties(network) ?: return null
        val nic = link.interfaceName ?: return null
        for (addr in link.linkAddresses) {
            val ip = addr.address as? Inet4Address ?: continue
            if (!ip.isSiteLocalAddress || addr.prefixLength !in 8..30) continue
            val prefix = IpPrefix(ip, addr.prefixLength)
            if (link.routes.any { it.destination == prefix && !it.hasGateway() && it.getInterface() == nic })
                return Lan(network, ip, prefix, nic)
        }
        return null
    }

    @Synchronized private fun tls(): Pair<SSLContext, String> {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (!store.containsAlias(ALIAS)) {
            val generator = KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore")
            generator.initialize(KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_SIGN or KeyProperties.PURPOSE_VERIFY)
                .setAlgorithmParameterSpec(ECGenParameterSpec("secp256r1"))
                .setDigests(KeyProperties.DIGEST_NONE, KeyProperties.DIGEST_SHA256,
                    KeyProperties.DIGEST_SHA384, KeyProperties.DIGEST_SHA512)
                .setCertificateSubject(X500Principal("CN=IOM Companion"))
                .setCertificateNotAfter(Date(System.currentTimeMillis() + 3650L * 86400000))
                .build())
            generator.generateKeyPair()
        }
        val fingerprint = MessageDigest.getInstance("SHA-256")
            .digest(store.getCertificate(ALIAS).encoded)
            .take(8).joinToString("") { "%02x".format(it) }
        val keys = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm())
        keys.init(store, null)
        return SSLContext.getInstance("TLS").apply { init(keys.keyManagers, null, null) } to fingerprint
    }

    private class Listener(private val cm: ConnectivityManager, private var ticket: String?) {
        private val expires = SystemClock.elapsedRealtime() + 120000
        private var paired = false

        @Synchronized fun qrStatus(): String? = when {
            paired -> "Dashboard QR accepted"
            ticket == null -> null
            SystemClock.elapsedRealtime() >= expires -> "Expired. Scan a new QR code."
            else -> "Scanned. Waiting for dashboard..."
        }

        private fun mac(secret: String, message: String): String {
            val mac = Mac.getInstance("HmacSHA256")
            mac.init(SecretKeySpec(secret.toByteArray(), "HmacSHA256"))
            return mac.doFinal(message.toByteArray()).joinToString("") { "%02x".format(it) }
        }

        // Prove possession of the scanned ticket on this TLS endpoint.
        // No credential is sent by the PC until the certificate is authenticated.
        @Synchronized private fun proof(peer: SSLSocket, nonce: String): Pair<String, String>? {
            val secret = ticket ?: return null
            if (SystemClock.elapsedRealtime() >= expires || !Regex("[0-9a-f]{32}").matches(nonce)) return null
            val cert = MessageDigest.getInstance("SHA-256").digest(peer.session.localCertificates[0].encoded)
                .joinToString("") { "%02x".format(it) }
            return mac(secret, "phone:$cert:$nonce") to mac(secret, "desktop:$cert:$nonce")
        }

        @Synchronized private fun consume(answer: String, expected: String): Boolean {
            if (ticket == null || SystemClock.elapsedRealtime() >= expires ||
                !MessageDigest.isEqual(answer.toByteArray(), expected.toByteArray())) return false
            ticket = null
            paired = true
            return true
        }

        @Volatile private var server: SSLServerSocket? = null
        private val clients = ConcurrentHashMap.newKeySet<SSLSocket>()
        private lateinit var local: Lan
        private val pin by lazy { SecureRandom().nextInt(100_000_000).toString().padStart(8, '0') }
        private var lockUntil = 0L
        private var failures = 0

        fun close() {
            runCatching { server?.close() }
            clients.forEach { runCatching { it.close() } }
        }

        private fun end(message: String) {
            synchronized(WifiLink) {
                if (current !== this) return
                stop()
                error = message
            }
        }

        private fun valid(): Boolean = current === this && local == lan(cm)

        fun serve() {
            try {
                local = lan(cm) ?: return end("Connect to a private Wi-Fi network without a VPN.")
                val (context, fingerprint) = tls()
                val socket = context.serverSocketFactory.createServerSocket() as SSLServerSocket
                server = socket
                socket.use {
                    socket.enabledProtocols = arrayOf("TLSv1.3", "TLSv1.2")
                    socket.reuseAddress = true
                    socket.soTimeout = 500
                    socket.bind(InetSocketAddress(local.ip, PORT), 4)
                    synchronized(WifiLink) {
                        if (current !== this) return
                        pairing = "$fingerprint-$pin"
                        address = local.ip.hostAddress
                    }
                    while (valid()) {
                        val peer = try { socket.accept() as SSLSocket } catch (_: SocketTimeoutException) { continue }
                        val remote = peer.inetAddress
                        if (remote !is Inet4Address || !remote.isSiteLocalAddress || remote == local.ip ||
                            !local.subnet.contains(remote) || clients.size >= 4 || !valid()) {
                            peer.close()
                            continue
                        }
                        clients.add(peer)
                        thread(name = "companion-client", isDaemon = true) {
                            try {
                                peer.use { talk(it) }
                            } catch (_: Exception) {
                                // A disconnected or malformed peer must not stop other clients.
                            } finally {
                                clients.remove(peer)
                            }
                        }
                    }
                }
                end("Network changed. Start Wi-Fi again.")
            } catch (e: Exception) {
                end("Wi-Fi unavailable · " + e.javaClass.simpleName)
            } finally {
                close()
            }
        }

        @Synchronized private fun authenticate(value: String): Boolean {
            val now = SystemClock.elapsedRealtime()
            if (now < lockUntil) return false
            if (MessageDigest.isEqual(pin.toByteArray(), value.toByteArray())) {
                failures = 0
                return true
            }
            failures++
            lockUntil = now + if (failures < 5) 1000 else 30000
            return false
        }

        private fun readLine(input: InputStream): String? {
            val line = StringBuilder()
            while (line.length < 512) {
                val b = input.read()
                if (b == 10) return line.toString()
                if (b !in 32..126) return null
                line.append(b.toChar())
            }
            return null
        }

        private fun talk(peer: SSLSocket) {
            peer.soTimeout = 4000
            peer.tcpNoDelay = true
            peer.startHandshake()
            val input = peer.inputStream.buffered()
            val out = peer.outputStream.buffered()
            val client = Session.Client(::valid)
            while (current === this) {
                val line = readLine(input) ?: return
                if (!valid()) return
                if (line.startsWith("PAIR ")) {
                    val challenge = proof(peer, line.removePrefix("PAIR ")) ?: return
                    out.write((challenge.first + "\n").toByteArray())
                    out.flush()
                    val answer = readLine(input) ?: return
                    if (!valid() || !consume(answer, challenge.second)) return
                    out.write((pin + "\n").toByteArray())
                    out.flush()
                    return
                }
                if (!authenticate(line.substringBefore(' ', ""))) {
                    out.write((REJECT + "\n").toByteArray())
                    out.flush()
                    return
                }
                peer.soTimeout = 120000
                client.exchange(line.substringAfter(' ')) { status, data ->
                    out.write((status.toString() + "\n").toByteArray())
                    if (data != null) out.write(data)
                    out.flush()
                }
            }
        }
    }
}
