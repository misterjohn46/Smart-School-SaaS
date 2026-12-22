package id.vegamediapro.sekolah

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.ActionMode
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import java.net.URI

/**
 * Exambro Kiosk Activity untuk ujian CBT siswa (BYOD Android):
 * - FLAG_SECURE (blokir screenshot, screen recording & preview recent apps)
 * - Screen Pinning / LockTask mode (tahan Home/Recents/Split Screen)
 * - Immersive Sticky Fullscreen (sembunyikan status bar & navigation bar)
 * - Keep Screen On selama sesi ujian berlangsung
 * - Blokir tombol Back & copy-paste menu di WebView
 * - Hanya mengizinkan navigasi HTTPS ke origin resmi sekolah
 */
class ExamLockActivity : ComponentActivity() {
    companion object {
        const val EXTRA_ORIGIN = "extra_origin"
        const val EXTRA_URL = "extra_url"
        const val EXTRA_SCHOOL = "extra_school"

        fun createIntent(context: Context, origin: String, url: String, schoolName: String): Intent =
            Intent(context, ExamLockActivity::class.java).apply {
                putExtra(EXTRA_ORIGIN, origin)
                putExtra(EXTRA_URL, url)
                putExtra(EXTRA_SCHOOL, schoolName)
            }
    }

    private var exitWarningCount = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 1. Blokir screenshot, screen recording, dan pratinjau di Recent Apps
        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
        // 2. Pastikan layar tetap menyala selama ujian
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        // 3. Aktifkan Immersive Sticky Fullscreen
        enableImmersiveMode()

        // 4. Kunci aplikasi ke layar (Screen Pinning / LockTask Mode)
        tryStartLockTask()

        val origin = intent.getStringExtra(EXTRA_ORIGIN)
        val url = intent.getStringExtra(EXTRA_URL)
        val schoolName = intent.getStringExtra(EXTRA_SCHOOL) ?: "Exambro CBT"

        if (origin.isNullOrBlank() || url.isNullOrBlank()) {
            finishSafely()
            return
        }

        // 5. Blokir tombol Back fisik/gestur agar siswa tidak keluar sembarangan
        val showExitDialogState = mutableStateOf(false)
        val warningCountState = mutableIntStateOf(0)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                exitWarningCount++
                warningCountState.intValue = exitWarningCount
                showExitDialogState.value = true
            }
        })

        setContent {
            MaterialTheme {
                var showExitDialog by remember { showExitDialogState }
                val warnings by remember { warningCountState }

                ExamLockScreen(
                    schoolName = schoolName,
                    origin = origin,
                    url = url,
                    warnings = warnings,
                    onRequestExit = { showExitDialog = true },
                )

                if (showExitDialog) {
                    AlertDialog(
                        onDismissRequest = { showExitDialog = false },
                        title = { Text("Keluar dari Mode Ujian?") },
                        text = {
                            Text(
                                "Pastikan seluruh jawaban ujian CBT sudah dikirim (Finish) sebelum keluar dari mode Exambro terkunci. " +
                                    "Percobaan keluar tercatat: $warnings kali."
                            )
                        },
                        confirmButton = {
                            Button(
                                onClick = {
                                    showExitDialog = false
                                    finishSafely()
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626)),
                            ) {
                                Text("Ya, Keluar Ujian")
                            }
                        },
                        dismissButton = {
                            TextButton(onClick = { showExitDialog = false }) {
                                Text("Lanjutkan Ujian")
                            }
                        },
                    )
                }
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            enableImmersiveMode()
        }
    }

    override fun onActionModeStarted(mode: ActionMode?) {
        // Nonaktifkan menu pop-up copy/paste/share saat menyeleksi teks soal
        mode?.finish()
        super.onActionModeStarted(mode)
    }

    override fun onDestroy() {
        CookieManager.getInstance().removeAllCookies(null)
        super.onDestroy()
    }

    private fun enableImmersiveMode() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    private fun tryStartLockTask() {
        try {
            val am = getSystemService(ActivityManager::class.java)
            val alreadyLocked = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am?.lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
            } else {
                false
            }
            if (!alreadyLocked) {
                startLockTask()
            }
        } catch (_: IllegalArgumentException) {
            // Abaikan bila perangkat tidak mengizinkan pinning otomatis
        } catch (_: SecurityException) {
            // Abaikan bila pengguna menolak prompt Screen Pinning sistem
        }
    }

    private fun finishSafely() {
        try {
            stopLockTask()
        } catch (_: Exception) {
            // Abaikan bila task tidak sedang di-pin
        }
        finish()
    }
}

@Composable
private fun ExamLockScreen(
    schoolName: String,
    origin: String,
    url: String,
    warnings: Int,
    onRequestExit: () -> Unit,
) {
    val host = remember(origin) { runCatching { URI(origin).host }.getOrNull() }

    Column(modifier = Modifier.fillMaxSize().background(Color(0xFF0F172A))) {
        Surface(color = Color(0xFF0F172A), tonalElevation = 0.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "EXAMBRO TERKUNCI • $schoolName",
                        color = Color(0xFF34D399),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                    )
                    if (warnings > 0) {
                        Text(
                            text = "Peringatan keluar layar: $warnings×",
                            color = Color(0xFFFBBF24),
                            fontSize = 10.sp,
                        )
                    }
                }
                TextButton(onClick = onRequestExit) {
                    Text("Keluar", color = Color(0xFFFCA5A5), fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context ->
                WebView(context).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.allowFileAccess = false
                    settings.allowContentAccess = false
                    settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                    isLongClickable = false
                    setOnLongClickListener { true }
                    isHapticFeedbackEnabled = false
                    webViewClient = object : WebViewClient() {
                        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                            request.url.scheme != "https" || request.url.host != host || request.url.port !in listOf(-1, 443)
                    }
                    loadUrl(url)
                }
            },
            onRelease = {
                it.stopLoading()
                it.destroy()
            },
        )
    }
}
