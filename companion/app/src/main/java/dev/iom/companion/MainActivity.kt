package dev.iom.companion

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.projection.MediaProjectionManager
import android.os.Bundle
import android.view.Gravity
import android.view.WindowInsets
import android.widget.*

class MainActivity : Activity() {
    private lateinit var state: TextView
    private lateinit var signals: TextView
    private lateinit var action: Button
    private val mint = Color.rgb(88, 232, 199)
    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()
    private fun tile(color: Int) = GradientDrawable().apply {
        setColor(color)
        cornerRadius = dp(15).toFloat()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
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
        text("IOM    /    USB LINK", 13, mint, true).letterSpacing = .13f
        text("Companion", 34, bold = true)
        state = text("", 17, mint, true)
        text("01    Pair with your PC", 18, bold = true)
        text("Enter this code in the USB monitor. Only detection results leave your phone.", 15, dim)
        text(Link.code, 32, mint, true).apply {
            typeface = Typeface.MONOSPACE
            letterSpacing = .18f
            gravity = Gravity.CENTER
            setPadding(0, dp(14), 0, dp(14))
            background = tile(Color.rgb(21, 43, 57))
        }
        text("02    Share the game", 18, bold = true)
        text("Choose one app and select Idle Obelisk Miner. Keep the game visible in portrait. No screenshots are saved and no taps are sent.", 15, dim)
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
        setContentView(scroll)
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode != 42) return
        if (resultCode == RESULT_OK && data != null && !Link.running) {
            startForegroundService(Intent(this, CaptureService::class.java).putExtra("consent", data))
        } else if (!Link.running) Link.note = "Sharing cancelled"
    }

    private val update = object : Runnable {
        override fun run() {
            state.text = Link.note
            val label = if (Link.running) "Stop sharing" else "Share game window"
            if (action.text != label) {
                action.text = label
                action.background = tile(if (Link.running) Color.rgb(255, 158, 133) else mint)
            }
            val data = Link.snapshot()
            signals.text = if (!data.optBoolean("active")) "Waiting for a visible game window."
                else if (data.optLong("ageMs") > 1500) "Waiting for a fresh frame."
                else listOf("hud" to "Game HUD", "freebie" to "Freebie", "claim" to "Claim", "lootbug" to "Lootbug")
                    .filter { data.optBoolean(it.first) }.joinToString("   ·   ") { it.second }
                    .ifEmpty { "No matches" } + "\nAnalysis " + data.optLong("analysisMs") + " ms"
            state.postDelayed(this, 400)
        }
    }
    override fun onResume() { super.onResume(); update.run() }
    override fun onPause() { state.removeCallbacks(update); super.onPause() }
}
