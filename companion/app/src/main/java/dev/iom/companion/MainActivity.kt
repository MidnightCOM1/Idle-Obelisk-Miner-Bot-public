package dev.iom.companion

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.projection.MediaProjectionManager
import android.os.Bundle
import android.view.WindowInsets
import android.widget.*

class PairScanner : com.journeyapps.barcodescanner.CaptureActivity()

class MainActivity : Activity() {
    private lateinit var state: TextView
    private lateinit var signals: TextView
    private lateinit var wifi: Button
    private lateinit var key: TextView
    private lateinit var input: Button
    private lateinit var action: Button
    private val mint = Color.rgb(88, 232, 199)
    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
    private fun tile(color: Int) = GradientDrawable().apply {
        setColor(color)
        cornerRadius = dp(15).toFloat()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Keep manual pairing credentials out of screenshots and Recents.
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
        Link.listen()
        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.rgb(10, 17, 30))
            setOnApplyWindowInsetsListener { view, insets ->
                val bars = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
                insets
            }
        }
        val stack = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(22), dp(28), dp(22), dp(32))
        }
        scroll.addView(stack)
        fun text(value: String, size: Int, tint: Int = Color.WHITE, bold: Boolean = false): TextView {
            return TextView(this).apply {
                text = value
                textSize = size.toFloat()
                setTextColor(tint)
                if (bold) setTypeface(typeface, Typeface.BOLD)
                setLineSpacing(0f, 1.18f)
                stack.addView(this, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(13) })
            }
        }
        val dim = Color.rgb(177, 195, 220)
        text("IOM    /    LOCAL LINK", 13, mint, true).letterSpacing = .13f
        text("Companion", 34, bold = true)
        state = text("", 17, mint, true)
        fun button(label: String, click: () -> Unit) = Button(this).apply {
            isAllCaps = false
            text = label
            setTextColor(mint)
            background = tile(Color.rgb(21, 43, 57))
            setOnClickListener { click() }
            stack.addView(this, LinearLayout.LayoutParams(-1, dp(48)).apply { bottomMargin = dp(12) })
        }
        text("01    Local Wi-Fi", 18, bold = true)
        text("Your paired bot can request game images and send taps or swipes. Keep your session code private.", 15, dim)
        button("Scan dashboard QR") {
            val scan = com.journeyapps.barcodescanner.ScanOptions()
                .setCaptureActivity(PairScanner::class.java)
                .setDesiredBarcodeFormats("QR_CODE")
                .setOrientationLocked(false)
                .setBeepEnabled(false)
                .setPrompt("Scan your own bot dashboard code")
            startActivityForResult(scan.createScanIntent(this), 43)
        }
        input = button("Game controls") {
            startActivity(Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }
        wifi = button("Enable local Wi-Fi") {
            if (WifiLink.address == null) WifiLink.start(this) else Session.stop()
        }
        key = text("", 17, mint, true).apply { typeface = Typeface.MONOSPACE }
        text("02    Share the game", 18, bold = true)
        text("Select Idle Obelisk Miner as a single app. Stay in portrait. Stopping sharing also ends Wi-Fi.", 15, dim)
        action = Button(this).apply {
            isAllCaps = false
            textSize = 17f
            setTextColor(Color.rgb(9, 23, 36))
            setOnClickListener {
                if (Link.running) stopService(Intent(this@MainActivity, CaptureService::class.java))
                else startActivityForResult(getSystemService(MediaProjectionManager::class.java)
                    .createScreenCaptureIntent(), 42)
            }
        }
        stack.addView(action, LinearLayout.LayoutParams(-1, dp(54)).apply { bottomMargin = dp(25) })
        text("03    Live detection", 18, bold = true)
        signals = text("", 15, dim)
        text("English phone profile   ·   1440 × 3120", 13, dim)
        button("Paste game stats for paired PC") {
            val clip = if (WifiLink.address != null)
                getSystemService(android.content.ClipboardManager::class.java).primaryClip else null
            val ok = WifiLink.address != null && clip != null && clip.itemCount > 0 &&
                Session.importStats(clip.getItemAt(0).text?.toString().orEmpty())
            Toast.makeText(this, if (ok) "Stats ready" else "Enable Wi-Fi and copy an in-game stats export", Toast.LENGTH_LONG).show()
        }
        text("USB monitor only  ·  " + Link.code, 15, dim)
        setContentView(scroll)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == 43) {
            if (resultCode != RESULT_OK) return
            val ticket = data?.getStringExtra("SCAN_RESULT").orEmpty()
            if (Regex("IOM1:[0-9A-F]{40}").matches(ticket)) WifiLink.start(this, ticket)
            else Toast.makeText(this, "Scan an IOM dashboard QR code", Toast.LENGTH_LONG).show()
            return
        }
        if (requestCode != 42) return
        if (resultCode == RESULT_OK && data != null && !Link.running) {
            startForegroundService(Intent(this, CaptureService::class.java).putExtra("consent", data))
        } else if (!Link.running) Link.note = "Sharing cancelled"
    }

    private val update = object : Runnable {
        override fun run() {
            fun TextView.show(value: String) { if (text.toString() != value) text = value }
            state.show(WifiLink.qrStatus ?: Link.note)
            input.show(if (GameInput.enabled()) "Game controls enabled" else "Enable game controls in Accessibility")
            val ip = WifiLink.address
            wifi.show(if (ip == null) "Enable local Wi-Fi" else "Disconnect Wi-Fi")
            key.show(if (ip == null) WifiLink.error.orEmpty() else ip + "\n" + WifiLink.pairing)
            val label = if (Link.running) "Stop sharing" else "Share game window"
            if (action.text != label) {
                action.text = label
                action.background = tile(if (Link.running) Color.rgb(255, 158, 133) else mint)
            }
            val data = Link.snapshot()
            signals.show(if (!data.optBoolean("active")) "Waiting for a visible game window."
                else if (data.optLong("ageMs") > 1500) "Waiting for a fresh frame."
                else listOf("hud" to "Game HUD", "freebie" to "Freebie", "claim" to "Claim", "lootbug" to "Lootbug")
                    .filter { data.optBoolean(it.first) }.joinToString("   ·   ") { it.second }
                    .ifEmpty { "No matches" } + "\nAnalysis " + data.optLong("analysisMs") + " ms")
            state.postDelayed(this, 400)
        }
    }
    override fun onResume() { super.onResume(); update.run() }
    override fun onPause() { state.removeCallbacks(update); super.onPause() }
}
