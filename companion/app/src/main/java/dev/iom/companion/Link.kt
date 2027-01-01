package dev.iom.companion

import android.net.LocalServerSocket
import android.os.SystemClock
import org.json.JSONObject
import java.io.IOException
import java.security.SecureRandom
import kotlin.concurrent.thread

/** Only an authorized ADB forward may read the latest observations. No image or input commands. */
object Link {
    val code = SecureRandom().nextInt(1_000_000).toString().padStart(6, '0')
    @Volatile var note = "Ready to share"
    @Volatile var running = false
    @Volatile private var observation: Pair<Long, String>? = null
    private var listening = false

    fun clear() { observation = null }

    fun publish(at: Long, result: JSONObject) {
        observation = at to result.toString()
    }

    fun snapshot(): JSONObject {
        val item = observation
        val data = if (item != null && running) JSONObject(item.second).apply {
            put("ageMs", SystemClock.elapsedRealtime() - item.first)
        } else JSONObject().put("active", false)
        return data.put("ok", true).put("status", note)
    }

    @Synchronized fun listen() {
        if (listening) return
        listening = true
        thread(name = "companion-status", isDaemon = true) {
            try {
                LocalServerSocket("iom_companion_v1").use { server ->
                    while (true) {
                        val client = server.accept()
                        try {
                            client.use {
                                if (it.peerCredentials.uid !in setOf(2000, 0)) return@use
                                it.soTimeout = 1500
                                val line = "STATUS $code\n".toByteArray()
                                val input = it.inputStream
                                val request = input.readNBytes(line.size)
                                val response = if (request.contentEquals(line)) snapshot().toString()
                                    else """{"ok":false,"error":"Pairing failed"}"""
                                it.outputStream.write((response + "\n").toByteArray())
                            }
                        } catch (_: IOException) {
                            // A disconnect or timeout should not stop the next connection.
                        }
                    }
                }
            } catch (_: IOException) {
                note = "USB link unavailable. Reopen the app."
                synchronized(this) { listening = false }
            }
        }
    }
}
