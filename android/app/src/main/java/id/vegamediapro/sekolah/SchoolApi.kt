package id.vegamediapro.sekolah

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URI
import java.net.URLEncoder

internal data class School(val name: String, val origin: String, val color: String?, val logo: String?)

internal class SchoolApi {
    suspend fun lookup(code: String): School {
        val query = URLEncoder.encode(code.trim(), "UTF-8")
        val result = request(BuildConfig.SCHOOL_DIRECTORY, "/api/v1/mobile/school?school=$query")
        val origin = result.getString("origin")
        requireOrigin(origin)
        return School(result.getString("name"), origin, result.stringOrNull("color"), result.stringOrNull("logo"))
    }

    suspend fun logo(school: School): Bitmap? = withContext(Dispatchers.IO) {
        val path = school.logo ?: return@withContext null
        if (!path.startsWith("/school-media/image?file=")) return@withContext null
        val connection = requireOrigin(school.origin).resolve(path).toURL().openConnection() as HttpURLConnection
        try {
            connection.connectTimeout = 4_000
            connection.readTimeout = 4_000
            connection.instanceFollowRedirects = false
            if (connection.responseCode != 200) return@withContext null
            BitmapFactory.decodeStream(connection.inputStream, null, BitmapFactory.Options().apply { inSampleSize = 2 })
        } catch (_: IOException) {
            null
        } finally {
            connection.disconnect()
        }
    }

    suspend fun request(origin: String, path: String, bearer: String? = null, payload: JSONObject? = null): JSONObject =
        withContext(Dispatchers.IO) {
            val base = requireOrigin(origin)
            require(path.startsWith("/") && !path.startsWith("//"))
            val connection = base.resolve(path).toURL().openConnection() as HttpURLConnection
            try {
                connection.connectTimeout = 12_000
                connection.readTimeout = 20_000
                connection.instanceFollowRedirects = false
                connection.setRequestProperty("Accept", "application/json")
                bearer?.let { connection.setRequestProperty("Authorization", "Bearer $it") }
                if (payload != null) {
                    connection.requestMethod = "POST"
                    connection.doOutput = true
                    connection.setRequestProperty("Content-Type", "application/json")
                    connection.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }
                }
                val status = connection.responseCode
                if (status !in 200..299) {
                    val details = runCatching {
                        connection.errorStream?.bufferedReader()?.use { JSONObject(it.readText()).optString("message") }
                    }.getOrNull()
                    val message = when (status) {
                        401 -> "Sesi berakhir atau data masuk salah."
                        403 -> "Akun ini belum dapat mengakses layanan."
                        404 -> "Sekolah atau layanan belum ditemukan."
                        409 -> "Jurnal untuk jadwal ini sudah tercatat."
                        422 -> details?.takeIf { it.isNotBlank() } ?: "Periksa kembali data yang Anda masukkan."
                        429 -> "Terlalu banyak percobaan. Coba lagi nanti."
                        else -> "Layanan sekolah sedang tidak tersedia."
                    }
                    throw IOException(message)
                }
                if (status == 204) JSONObject() else connection.inputStream.bufferedReader().use {
                    JSONObject(it.readText())
                }
            } finally {
                connection.disconnect()
            }
        }

    private fun requireOrigin(value: String): URI = URI(value).also {
        require(it.scheme == "https" && it.host != null && it.userInfo == null &&
            it.port == -1 && it.rawPath.isNullOrEmpty() && it.rawQuery == null && it.rawFragment == null)
    }
}

internal fun JSONObject.stringOrNull(key: String): String? =
    if (isNull(key)) null else optString(key).ifBlank { null }
