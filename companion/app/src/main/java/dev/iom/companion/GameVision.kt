package dev.iom.companion

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.sqrt

/** Read-only observations for the English 864 x 1872 phone profile. */
class GameVision(context: Context) {
    private companion object {
        const val W = 864
        const val H = 1872

        fun gray(c: Int): Int = (77 * (c shr 16 and 255) +
            150 * (c shr 8 and 255) + 29 * (c and 255) + 128) shr 8
    }

    private val pixels = IntArray(W * H)
    private val light = IntArray(W * H)
    private data class Hit(val x: Int, val y: Int, val score: Double)

    // Normalized grayscale correlation. Precompute offsets and template moments.
    private class Pattern(image: IntArray, w: Int, h: Int, step: Int) {
        private val count = ((w + step - 1) / step) * ((h + step - 1) / step)
        private val offset = IntArray(count)
        private val value = IntArray(count)
        private var sum = 0
        private val variance: Double

        init {
            var n = 0
            var squares = 0
            for (y in 0 until h step step) for (x in 0 until w step step) {
                val v = image[y * w + x]
                sum += v
                squares += v * v
                offset[n] = y * W + x
                value[n++] = v
            }
            variance = squares.toDouble() * count - sum.toDouble() * sum
        }

        fun score(frame: IntArray, start: Int): Double {
            var total = 0
            var dot = 0
            var squares = 0
            for (i in 0 until count) {
                val p = frame[start + offset[i]]
                total += p
                squares += p * p
                dot += p * value[i]
            }
            val cov = dot.toDouble() * count - total.toDouble() * sum
            val v = squares.toDouble() * count - total.toDouble() * total
            if (cov <= 0 || v <= 0) return 0.0
            return cov / sqrt(v * variance)
        }
    }

    private class Template(val w: Int, val h: Int, val data: IntArray) {
        val quick = Pattern(data, w, h, maxOf(2, sqrt(w * h / 60.0).toInt()))
        val exact = Pattern(data, w, h, 1)
    }

    private val templates = context.assets.list("vision").orEmpty().associate { file ->
        val image = context.assets.open("vision/$file").use { BitmapFactory.decodeStream(it) }
        val w = image.width
        val h = image.height
        val data = IntArray(w * h)
        image.getPixels(data, 0, w, 0, 0, w, h)
        image.recycle()
        for (i in data.indices) data[i] = gray(data[i])
        file.removeSuffix(".png") to Template(w, h, data)
    }
    private val bugs = templates.keys.filter { it.startsWith("lootbug_tpl_") }

    private fun match(name: String, left: Int, top: Int, right: Int, bottom: Int,
                      threshold: Double, stride: Int = 1): Hit? {
        val t = templates.getValue(name)
        val maxX = right - t.w
        val maxY = bottom - t.h
        if (maxX < left || maxY < top) return null
        // Search sparsely, keeping several peaks. Verify every pixel at the final position.
        val scores = DoubleArray(5) { .42 }
        val positions = IntArray(5) { -1 }
        var weakest = 0
        for (y in top..maxY step stride) for (x in left..maxX step stride) {
            val pos = y * W + x
            val score = t.quick.score(light, pos)
            if (score > scores[weakest]) {
                scores[weakest] = score
                positions[weakest] = pos
                for (i in scores.indices) if (scores[i] < scores[weakest]) weakest = i
            }
        }
        var best: Hit? = null
        for (pos in positions) {
            if (pos < 0) continue
            val x0 = pos % W
            val y0 = pos / W
            val r = stride / 2
            for (y in maxOf(top, y0 - r)..minOf(maxY, y0 + r)) {
                for (x in maxOf(left, x0 - r)..minOf(maxX, x0 + r)) {
                    val score = t.exact.score(light, y * W + x)
                    if (score >= threshold && score > (best?.score ?: 0.0))
                        best = Hit(x + t.w / 2, y + t.h / 2, score)
                }
            }
        }
        return best
    }

    private fun read(bitmap: Bitmap, top: Int, bottom: Int) {
        bitmap.getPixels(pixels, top * W, W, 0, top, W, bottom - top)
        for (i in top * W until bottom * W) light[i] = gray(pixels[i])
    }

    private fun greenButton(hit: Hit): Boolean {
        var green = 0
        for (y in hit.y - 38 until hit.y + 38) for (x in hit.x - 55 until hit.x + 55) {
            val c = pixels[y * W + x]
            if ((c shr 8 and 255) > 110 && (c shr 16 and 255) < 85 && (c and 255) < 130) green++
        }
        return green > 110 * 76 * .36
    }

    @Synchronized
    fun inspect(bitmap: Bitmap): JSONObject {
        require(bitmap.width == W && bitmap.height == H)
        read(bitmap, 78, 249)
        read(bitmap, 1725, 1836)
        val hud = match("phone_hud", 8, 78, 53, 124, .80) != null
        val shop = match("phone_shop_header", 655, 178, 850, 249, .92) != null
        var brightness = 0
        for (y in 1746 until 1818) for (x in 395 until 468) brightness += light[y * W + x]
        val menu = hud && !shop && brightness >= 55 * 73 * 72 &&
            match("phone_menu", 378, 1728, 490, 1832, .94) != null &&
            match("phone_close", 455, 1728, 630, 1832, .90) == null
        val freebie = menu && (match("phone_store", 657, 1725, 798, 1836, .92) != null ||
            match("phone_full", 657, 1725, 798, 1836, .92) != null)
        val result = JSONObject().put("hud", hud).put("shop", shop)
            .put("freebie", freebie).put("claim", false).put("lootbug", false)
        if (menu) {
            read(bitmap, 820, 1065)
            for (name in bugs) {
                val bug = match(name, 280, 820, 678, 1065, .80, 2) ?: continue
                result.put("lootbug", true).put("lootbugX", bug.x).put("lootbugY", bug.y)
                break
            }
        }
        if (shop && hud) {
            read(bitmap, 215, 1732)
            val pack = match("phone_pack", 115, 245, 380, 1720, .90, 2) ?: return result
            val y = pack.y
            match("phone_banked", 580, y - 30, 738, y + 30, .91) ?: return result
            val button = match("phone_claim", 652, y + 22, 826, minOf(y + 135, 1730), .91)
                ?: match("phone_claim_alt", 652, y + 22, 826, minOf(y + 135, 1730), .91)
            if (button != null && greenButton(button)) {
                result.put("claim", true).put("claimX", button.x).put("claimY", button.y)
            }
            readPack(result, y)
        }
        return result
    }

    // Pixel font and bounds follow core/freebie_timer.py. Keep unreadable fields absent.
    private data class Box(val x: Int, val y: Int, val w: Int, val h: Int)

    private fun components(left: Int, right: Int, center: Int, threshold: Int): List<Box> {
        val width = right - left
        val top = center - 21
        val mask = BooleanArray(width * 41) {
            light[(top + it / width) * W + left + it % width] > threshold
        }
        val stack = IntArray(mask.size)
        val boxes = mutableListOf<Box>()
        for (start in mask.indices) {
            if (!mask[start]) continue
            mask[start] = false
            stack[0] = start
            var size = 1
            var x0 = width
            var y0 = 41
            var x1 = 0
            var y1 = 0
            while (size > 0) {
                val index = stack[--size]
                val x = index % width
                val y = index / width
                x0 = minOf(x0, x)
                y0 = minOf(y0, y)
                x1 = maxOf(x1, x)
                y1 = maxOf(y1, y)
                for (j in maxOf(0, y - 1)..minOf(40, y + 1)) {
                    for (i in maxOf(0, x - 1)..minOf(width - 1, x + 1)) {
                        val next = j * width + i
                        if (mask[next]) {
                            mask[next] = false
                            stack[size++] = next
                        }
                    }
                }
            }
            boxes.add(Box(left + x0, top + y0, x1 - x0 + 1, y1 - y0 + 1))
        }
        return boxes.sortedBy { it.x }
    }

    private fun digit(box: Box, threshold: Int): Int? {
        val font = templates.getValue("phone_digits").data
        val errors = DoubleArray(10)
        fun pixel(x: Int, y: Int) = if (light[(box.y + y) * W + box.x + x] > threshold) 1.0 else 0.0
        for (y in 0..18) for (x in 0..9) {
            val sx = ((x + .5) * box.w / 10 - .5).coerceIn(0.0, box.w - 1.0)
            val sy = ((y + .5) * box.h / 19 - .5).coerceIn(0.0, box.h - 1.0)
            val x0 = sx.toInt()
            val y0 = sy.toInt()
            val x1 = minOf(x0 + 1, box.w - 1)
            val y1 = minOf(y0 + 1, box.h - 1)
            val dx = sx - x0
            val dy = sy - y0
            val row0 = pixel(x0, y0) * (1 - dx) + pixel(x1, y0) * dx
            val row1 = pixel(x0, y1) * (1 - dx) + pixel(x1, y1) * dx
            val value = row0 * (1 - dy) + row1 * dy
            for (i in errors.indices) errors[i] += abs(font[y * 100 + i * 10 + x] / 255.0 - value)
        }
        val best = errors.indices.minBy { errors[it] }
        if (errors[best] > .26 * 190 ||
            errors.indices.any { it != best && errors[it] - errors[best] < .012 * 190 }) return null
        return best
    }

    private fun number(left: Int, right: Int, y: Int, clock: Boolean = false): Int? {
        fun glyphs(threshold: Int) = components(left, right, y, threshold)
            .filter { it.w in 7..12 && it.h in 17..21 }
        val boxes = glyphs(120)
        if (boxes.size !in 1..3 || clock && boxes.size != 3) return null
        fun parse(parts: List<Box>, threshold: Int): Int? {
            if (parts.size != boxes.size) return null
            var value = 0
            for (part in parts) value = value * 10 + (digit(part, threshold) ?: return null)
            return value
        }
        val value = parse(boxes, 120)
        if (value != null || clock) return value
        val votes = listOf(110, 125, 130).mapNotNull { parse(glyphs(it), it) }
        return votes.firstOrNull()?.takeIf { votes.size >= 2 && votes.distinct().size == 1 }
    }

    private fun readPack(result: JSONObject, y: Int) {
        val clock = number(455, 530, y, true)
        if (clock != null && clock % 100 < 60)
            result.put("nextSeconds", clock / 100 * 60 + clock % 100)
        val slash = components(710, 819, y, 120)
            .singleOrNull { it.x in 738..786 && it.h in 22..28 && it.w in 9..16 } ?: return
        val capacity = number(slash.x + slash.w, 819, y) ?: return
        val count = number(maxOf(710, slash.x - 48), slash.x, y) ?: return
        if (capacity > 0 && count <= capacity) result.put("banked", count).put("capacity", capacity)
    }
}
