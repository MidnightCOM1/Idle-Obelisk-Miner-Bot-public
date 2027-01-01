package dev.iom.companion

import android.app.*
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.PixelFormat
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.media.ImageReader
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.*

class CaptureService : Service() {
    private val worker = HandlerThread("game-frames")
    private lateinit var handler: Handler
    private var projection: MediaProjection? = null
    private var display: VirtualDisplay? = null
    private var reader: ImageReader? = null
    private val width = 864
    private val height = 1872
    private var visible = true
    private var fits = true
    private var last = -1000L
    private var sequence = 0L
    private val vision by lazy { GameVision(applicationContext) }
    private var padded: Bitmap? = null
    private val frame by lazy { Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888) }
    private val callback = object : MediaProjection.Callback() {
        override fun onStop() {
            Link.running = false
            Session.clear()
            stopSelf()
        }
        override fun onCapturedContentResize(w: Int, h: Int) {
            fits = kotlin.math.abs(w.toDouble() / h - width.toDouble() / height) < .02
            updateStatus()
        }
        override fun onCapturedContentVisibilityChanged(isVisible: Boolean) {
            visible = isVisible
            updateStatus()
        }
    }

    private fun updateStatus() {
        if (!Link.running) return
        if (!visible || !fits) {
            Link.clear()
            Session.clear()
        }
        Link.note = when {
            !visible -> "Paused · game window hidden"
            !fits -> "Check portrait layout"
            else -> "Sharing · game capture ready"
        }
    }

    override fun onCreate() {
        super.onCreate()
        worker.start()
        handler = Handler(worker.looper)
    }

    override fun onBind(intent: Intent?) = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "STOP") {
            stopSelf()
            return START_NOT_STICKY
        }
        if (projection != null) return START_NOT_STICKY
        val consent = intent?.getParcelableExtra("consent", Intent::class.java)
        if (consent == null) {
            stopSelf()
            return START_NOT_STICKY
        }
        val channel = "screen"
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(channel, "Game capture", NotificationManager.IMPORTANCE_LOW))
        val stop = PendingIntent.getService(this, 1, Intent(this, CaptureService::class.java)
            .setAction("STOP"), PendingIntent.FLAG_IMMUTABLE)
        val show = PendingIntent.getActivity(this, 2, Intent(this, MainActivity::class.java),
            PendingIntent.FLAG_IMMUTABLE)
        val note = Notification.Builder(this, channel).setSmallIcon(R.drawable.gem)
            .setContentTitle("IOM Companion").setContentText("Game sharing active. Stop to disconnect.")
            .setContentIntent(show).setOngoing(true)
            .addAction(Notification.Action.Builder(null, "Stop", stop).build()).build()
        try {
            startForeground(1, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION)
            val mp = getSystemService(MediaProjectionManager::class.java)
                .getMediaProjection(Activity.RESULT_OK, consent) ?: error("No projection")
            projection = mp
            mp.registerCallback(callback, handler)
            val images = ImageReader.newInstance(width, height, PixelFormat.RGBA_8888, 3)
            reader = images
            Link.clear()
            Link.running = true
            updateStatus()
            images.setOnImageAvailableListener({ source ->
                try {
                    source.acquireLatestImage()?.use { image ->
                        val now = SystemClock.elapsedRealtime()
                        if (!Link.running || !visible || !fits || (now-last < 180 && !Session.requested())) return@use
                        last = now
                        if (WifiLink.address != null && !GameInput.gameVisible()) {
                            Link.clear()
                            Session.clear()
                            return@use
                        }
                        val plane = image.planes[0]
                        check(plane.pixelStride == 4)
                        val stride = plane.rowStride / 4
                        if (stride == width) frame.copyPixelsFromBuffer(plane.buffer)
                        else {
                            if (padded?.width != stride)
                                padded = Bitmap.createBitmap(stride, height, Bitmap.Config.ARGB_8888)
                            val temp = checkNotNull(padded)
                            temp.copyPixelsFromBuffer(plane.buffer)
                            android.graphics.Canvas(frame).drawBitmap(temp, 0f, 0f, null)
                        }
                        val data = vision.inspect(frame)
                        data.put("sequence", ++sequence).put("active", true)
                            .put("analysisMs", SystemClock.elapsedRealtime()-now)
                        if (Link.running) {
                            Link.publish(now, data)
                            Session.onFrame(now, frame, data)
                        }
                    }
                } catch (e: RuntimeException) {
                    fail(e)
                }
            }, handler)
            display = mp.createVirtualDisplay("IOM", width, height, resources.displayMetrics.densityDpi,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR, images.surface, null, handler)
                ?: error("No display")
        } catch (e: RuntimeException) {
            fail(e)
        }
        return START_NOT_STICKY
    }

    private fun fail(error: RuntimeException) {
        Link.note = "Capture ended · " + error.javaClass.simpleName
        android.util.Log.e("IomCapture", "Capture failed", error)
        stopSelf()
    }

    override fun onDestroy() {
        Link.running = false
        Session.stop()
        Link.clear()
        if (!Link.note.startsWith("Capture ended")) Link.note = "Sharing stopped"
        projection?.unregisterCallback(callback)
        display?.release()
        projection?.stop()
        reader?.setOnImageAvailableListener(null, null)
        handler.post { reader?.close() }
        worker.quitSafely()
        stopForeground(STOP_FOREGROUND_REMOVE)
        super.onDestroy()
    }
}
