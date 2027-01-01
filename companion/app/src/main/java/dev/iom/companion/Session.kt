package dev.iom.companion

import android.graphics.Bitmap
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

/** The only operations exposed after TLS pairing. No filesystem, shell or clipboard requests. */
object Session {
    private class Request {
        val epoch = visibilityEpoch
        val start = SystemClock.elapsedRealtime()
        val ready = CountDownLatch(1)
        var response: Pair<JSONObject, ByteArray?>? = null
    }
    private val pending = AtomicReference<Request?>()
    @Volatile private var export: String? = null
    @Volatile private var visibilityEpoch = Any()

    fun clear() {
        visibilityEpoch = Any()
        pending.getAndSet(null)?.ready?.countDown()
    }

    fun reset() {
        clear()
        export = null
    }

    fun stop() {
        WifiLink.stop()
        reset()
    }

    // Only the foreground Paste button can supply an export. Keep the game fields only.
    fun importStats(text: String): Boolean = runCatching {
        require(text.length in 100..120000)
        val root = JSONObject(text)
        val stats = root.getJSONObject("stats")
        val version = root.getString("version")
        require(Regex("v[0-9]+[.][0-9]+[.][0-9]+").matches(version))
        require(stats.has("freebie_bank_cap") && stats.has("game_speed_multi") &&
            stats.has("obelisk_level") && stats.optJSONArray("stickers_array") != null)
        for (key in stats.keys()) {
            require(Regex("[a-z0-9_]+").matches(key))
            val v = stats.get(key)
            require(v is Number || v is Boolean || (v is JSONArray &&
                (0 until v.length()).all { v.get(it) is Number || v.get(it) is Boolean }))
        }
        export = JSONObject().put("version", version).put("time", root.getDouble("time"))
            .put("stats", stats).toString()
        true
    }.getOrDefault(false)

    fun requested() = pending.get() != null

    fun onFrame(at: Long, frame: Bitmap, data: JSONObject) {
        val request = pending.get() ?: return
        if (at <= request.start) return
        if (!pending.compareAndSet(request, null)) return
        try {
            if (!safe()) return
            val out = ByteArrayOutputStream()
            if (!frame.compress(Bitmap.CompressFormat.PNG, 100, out)) return
            val age = SystemClock.elapsedRealtime() - at
            if (age > 1200 || !safe() || request.epoch !== visibilityEpoch) return
            val reply = JSONObject(data.toString()).put("ok", true).put("length", out.size())
                .put("ageMs", age).put("gameVisible", true).put("inputEnabled", true)
            request.response = reply to out.toByteArray()
        } finally {
            request.ready.countDown()
        }
    }

    private fun safe() = WifiLink.address != null && Link.running && GameInput.gameVisible()

    /** One sequential TLS connection. Another connection's image never authorizes input. */
    class Client(private val connected: () -> Boolean) {
        private var deliveredEpoch: Any? = null
        private var requestedAt = 0L

        private fun canDispatch() = connected() && deliveredEpoch === visibilityEpoch &&
            SystemClock.elapsedRealtime() - requestedAt in 0L..5000L

        fun exchange(command: String, send: (JSONObject, ByteArray?) -> Unit) {
            val epoch = visibilityEpoch
            if (command == "FRAME") {
                deliveredEpoch = null
                // Start the age budget before acquisition, including the network write.
                requestedAt = SystemClock.elapsedRealtime()
            }
            val (status, data) = handle(command, ::canDispatch)
            if (!connected()) return
            if (data != null && epoch !== visibilityEpoch) {
                send(JSONObject().put("ok", false).put("error", "Game window changed"), null)
                return
            }
            if (!status.optBoolean("ok") || (command == "STATUS" && !status.optBoolean("active"))) {
                deliveredEpoch = null
            }
            send(status, data)
            if (data != null) deliveredEpoch = epoch
        }
    }

    private fun handle(command: String, canDispatch: () -> Boolean): Pair<JSONObject, ByteArray?> {
        fun fail(reason: String) = JSONObject().put("ok", false).put("error", reason) to null
        if (WifiLink.address == null) return fail("Wi-Fi stopped")
        if (command == "STATUS") {
            val visible = GameInput.gameVisible()
            val snapshot = Link.snapshot()
            val fresh = visible && snapshot.optBoolean("active") &&
                snapshot.optLong("ageMs", -1L) in 0L..1500L
            val result = if (fresh) snapshot else JSONObject().put("ok", true).put("active", false)
            return result.put("gameVisible", visible).put("inputEnabled", GameInput.enabled())
                .put("statsReady", export != null) to null
        }
        if (command == "STATS") {
            val item = export ?: return fail("Paste a game export in Companion")
            return JSONObject().put("ok", true).put("stats", JSONObject(item)) to null
        }
        if (!safe()) return fail("Share the visible game and enable game input")
        if (command == "FRAME") {
            val request = Request()
            if (!pending.compareAndSet(null, request)) return fail("Camera busy")
            try {
                if (!request.ready.await(1800, TimeUnit.MILLISECONDS) || !safe())
                    return fail("No fresh game frame")
                return request.response ?: fail("Game frame unavailable")
            } finally {
                pending.compareAndSet(request, null)
            }
        }
        if (command.startsWith("TAP ") || command.startsWith("SWIPE ")) {
            if (!canDispatch())
                return fail("Request a fresh frame before input")
            if (GameInput.perform(command, canDispatch)) return JSONObject().put("ok", true) to null
            return fail("Gesture cancelled")
        }
        return fail("Unknown command")
    }
}
