package dev.iom.companion

import android.accessibilityservice.AccessibilityService
import android.accessibilityservice.GestureDescription
import android.app.KeyguardManager
import android.content.Intent
import android.graphics.Path
import android.graphics.Rect
import android.graphics.Region
import android.os.Looper
import android.os.PowerManager
import android.view.Display
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityWindowInfo
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.math.roundToInt

/** Explicit opt-in. The game window is checked on demand without reading node text. */
class GameInput : AccessibilityService() {
    override fun onServiceConnected() {
        super.onServiceConnected()
        current = this
    }

    private fun detachInput() {
        if (current === this) {
            current = null
            Session.clear()
        }
    }

    override fun onUnbind(intent: Intent?): Boolean {
        detachInput()
        return super.onUnbind(intent)
    }

    override fun onDestroy() {
        detachInput()
        super.onDestroy()
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) = Unit
    override fun onInterrupt() = Unit

    // Accessibility may briefly supply no root while a window is refreshing.
    // Serialize the reader and network threads. Never retry dispatchGesture.
    @Synchronized private fun unobstructed(path: Rect?): Boolean {
        repeat(3) {
            if (checkWindow(path)) return true
            if (it < 2) android.os.SystemClock.sleep(35)
        }
        return false
    }

    private fun checkWindow(path: Rect?): Boolean {
        if (!getSystemService(PowerManager::class.java).isInteractive ||
            getSystemService(KeyguardManager::class.java).isKeyguardLocked) return false
        val screen = Rect(0, 0, 1440, 3120)
        if (getSystemService(WindowManager::class.java).maximumWindowMetrics.bounds != screen) return false
        val root = rootInActiveWindow ?: return false
        if (root.packageName?.toString() != GAME) return false
        val bounds = Rect()
        root.getBoundsInScreen(bounds)
        if (bounds != screen) return false

        // Windows arrive front-to-back. Permit narrow system bars only outside
        // the play area and never where a requested gesture would touch them.
        for (window in windows) {
            if (window.displayId != Display.DEFAULT_DISPLAY) continue
            if (window.id == root.windowId) {
                window.getBoundsInScreen(bounds)
                return window.type == AccessibilityWindowInfo.TYPE_APPLICATION &&
                    window.isActive && window.isFocused && !window.isInPictureInPictureMode &&
                    bounds == screen
            }
            if (window.type != AccessibilityWindowInfo.TYPE_SYSTEM ||
                window.isActive || window.isFocused) return false
            val region = Region()
            window.getRegionInScreen(region)
            if (Region(region).op(0, 145, 1440, 2975, Region.Op.INTERSECT) ||
                path != null && region.op(path, Region.Op.INTERSECT)) return false
        }
        return false
    }

    private fun send(move: Movement, canDispatch: () -> Boolean): Boolean {
        val path = Path().apply {
            moveTo(move.x1.toFloat(), move.y1.toFloat())
            if (move.x1 != move.x2 || move.y1 != move.y2)
                lineTo(move.x2.toFloat(), move.y2.toFloat())
        }
        val gesture = GestureDescription.Builder()
            .setDisplayId(Display.DEFAULT_DISPLAY)
            .addStroke(GestureDescription.StrokeDescription(path, 0, move.ms))
            .build()
        val done = CountDownLatch(1)
        val success = AtomicBoolean(false)
        val callback = object : GestureResultCallback() {
            override fun onCompleted(gestureDescription: GestureDescription) {
                success.set(true)
                done.countDown()
            }

            override fun onCancelled(gestureDescription: GestureDescription) {
                done.countDown()
            }
        }
        val area = Rect(minOf(move.x1, move.x2), minOf(move.y1, move.y2),
            maxOf(move.x1, move.x2) + 1, maxOf(move.y1, move.y2) + 1)
        if (!unobstructed(area) || current !== this || !Link.running || WifiLink.address == null)
            return false
        if (!canDispatch() || !dispatchGesture(gesture, callback, null)) return false
        return done.await(move.ms + 1500, TimeUnit.MILLISECONDS) && success.get()
    }

    companion object {
        private const val GAME = "com.checkbox.minershminer"
        @Volatile private var current: GameInput? = null
        private val busy = AtomicBoolean(false)
        fun enabled(): Boolean = current != null

        fun gameVisible(): Boolean = try {
            current?.unobstructed(null) == true
        } catch (_: RuntimeException) {
            false
        }

        /** Called only by the authenticated worker. Never enqueue or replay a gesture. */
        fun perform(command: String, canDispatch: () -> Boolean): Boolean {
            if (Looper.myLooper() == Looper.getMainLooper() || !Link.running ||
                WifiLink.address == null) return false
            val move = Movement.parse(command) ?: return false
            if (!busy.compareAndSet(false, true)) return false
            return try {
                current?.send(move, canDispatch) == true
            } catch (_: InterruptedException) {
                Thread.currentThread().interrupt()
                false
            } catch (_: RuntimeException) {
                false
            } finally {
                busy.set(false)
            }
        }
    }
}

internal data class Movement(val x1: Int, val y1: Int, val x2: Int, val y2: Int, val ms: Long) {
    companion object {
        fun parse(command: String): Movement? {
            if (command.length > 32) return null
            val fields = command.split(' ')
            val tap = fields[0] == "TAP" && fields.size == 4
            if (!tap && !(fields[0] == "SWIPE" && fields.size == 6)) return null
            val args = fields.drop(1).map { token ->
                if (token.isEmpty() || token.any { it !in '0'..'9' }) return null
                token.toIntOrNull() ?: return null
            }
            val ms = args.last()
            if (ms > 5000 || !tap && ms == 0) return null
            fun point(value: Int, span: Int): Int? =
                if (value in 0 until span) (value * (5.0 / 3)).roundToInt() else null
            val x = point(args[0], 864) ?: return null
            val y = point(args[1], 1872) ?: return null
            return if (tap) Movement(x, y, x, y, if (ms == 0) 50L else ms.toLong())
                else Movement(x, y, point(args[2], 864) ?: return null,
                    point(args[3], 1872) ?: return null, ms.toLong())
        }
    }
}
