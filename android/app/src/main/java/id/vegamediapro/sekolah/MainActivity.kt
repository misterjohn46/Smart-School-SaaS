package id.vegamediapro.sekolah

import android.Manifest
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.Image
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Person
import androidx.compose.ui.graphics.luminance
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import java.net.URI
import kotlin.coroutines.resume

class MainActivity : ComponentActivity() {
    private val api = SchoolApi()
    private val preferences by lazy { getSharedPreferences("school", MODE_PRIVATE) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent { SchoolApp() }
    }

    @Composable
    private fun SchoolApp() {
        var school by remember { mutableStateOf(savedSchool()) }
        var token by remember { mutableStateOf(preferences.getString("auth_token", null)) }
        var home by remember { mutableStateOf<JSONObject?>(null) }
        var cbt by remember { mutableStateOf<String?>(null) }
        var busy by remember { mutableStateOf(false) }
        var error by remember { mutableStateOf<String?>(null) }
        var notice by remember { mutableStateOf<String?>(null) }
        var journalSchedule by remember { mutableStateOf<JSONObject?>(null) }
        var tab by remember { mutableIntStateOf(0) }
        val scope = rememberCoroutineScope()
        val selectedSchool = school
        val currentHome = home
        val logo by produceState<android.graphics.Bitmap?>(null, selectedSchool) {
            value = selectedSchool?.let { api.logo(it) }
        }

        fun perform(action: suspend () -> Unit) {
            if (busy) return
            busy = true
            error = null
            notice = null
            scope.launch {
                try {
                    action()
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (failure: Exception) {
                    error = (failure as? java.io.IOException)?.message ?: "Data tidak dapat dimuat. Coba lagi."
                } finally {
                    busy = false
                }
            }
        }

        fun clearSession() {
            token = null
            home = null
            cbt = null
            tab = 0
            preferences.edit().remove("auth_token").apply()
            CookieManager.getInstance().removeAllCookies(null)
        }

        // Pulihkan sesi login secara otomatis saat aplikasi dibuka ulang
        LaunchedEffect(selectedSchool?.origin, token) {
            val origin = selectedSchool?.origin ?: return@LaunchedEffect
            val savedToken = token ?: return@LaunchedEffect
            if (home != null || busy) return@LaunchedEffect
            busy = true
            try {
                home = api.request(origin, "/api/v1/mobile/home", savedToken)
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (_: Exception) {
                clearSession()
            } finally {
                busy = false
            }
        }

        fun openPortal(target: String, title: String) {
            val origin = selectedSchool?.origin ?: return
            val access = token ?: return
            perform {
                val ticket = api.request(origin, "/api/v1/mobile/portal-ticket", access, JSONObject().put("target", target))
                val path = ticket.getString("path")
                require(Regex("/mobile/portal/[A-Za-z0-9]{64}").matches(path))
                startActivity(PortalWebActivity.createIntent(this@MainActivity, origin, origin + path, title))
            }
        }

        fun checkIn() {
            val origin = selectedSchool?.origin ?: return
            val access = token ?: return
            perform {
                val location = withTimeoutOrNull(15_000) { currentPosition() }
                    ?: throw java.io.IOException("Lokasi belum tersedia. Aktifkan GPS dan coba lagi.")
                if (location.accuracy > 70f) {
                    throw java.io.IOException("Akurasi lokasi belum cukup. Coba lagi di area terbuka.")
                }
                val result = api.request(origin, "/api/v1/mobile/attendance", access,
                    JSONObject().put("latitude", location.latitude).put("longitude", location.longitude))
                notice = result.optString("message")
                home = api.request(origin, "/api/v1/mobile/home", access)
            }
        }

        val locationPermission = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { grants ->
            if (grants[Manifest.permission.ACCESS_FINE_LOCATION] == true) checkIn()
            else error = "Izinkan lokasi presisi untuk presensi."
        }

        val schoolColor = runCatching {
            Color(android.graphics.Color.parseColor(selectedSchool?.color ?: "#5B3DAD"))
        }.getOrDefault(Color(0xFF5B3DAD))
        val textColor = if (schoolColor.luminance() > 0.18f) Color.Black else Color.White
        MaterialTheme(colorScheme = lightColorScheme(primary = schoolColor, onPrimary = textColor, background = Color(0xFFFFFBF6))) {
            val cbtUrl = cbt
            if (cbtUrl != null && selectedSchool != null) {
                LaunchedEffect(cbtUrl) {
                    startActivity(ExamLockActivity.createIntent(this@MainActivity, selectedSchool.origin, cbtUrl, selectedSchool.name))
                    cbt = null
                }
                return@MaterialTheme
            }

            Scaffold(bottomBar = {
                if (currentHome != null) {
                    NavigationBar(containerColor = Color.White, tonalElevation = 0.dp) {
                        listOf("Beranda", "Menu", "Profil").forEachIndexed { index, label ->
                            NavigationBarItem(
                                selected = tab == index,
                                onClick = { tab = index },
                                icon = { Icon(listOf(Icons.Filled.Home, Icons.Filled.Menu, Icons.Filled.Person)[index], null) },
                                colors = NavigationBarItemDefaults.colors(
                                    indicatorColor = Color(0xFFFFE4DB),
                                    selectedIconColor = Color(0xFF9B3626),
                                    selectedTextColor = Color(0xFF9B3626),
                                ),
                                label = { Text(label) },
                            )
                        }
                    }
                }
            }) { padding ->
                Column(
                    Modifier.fillMaxSize().padding(padding).imePadding().verticalScroll(rememberScrollState()).padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
                    error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
                    notice?.let { Text(it, color = MaterialTheme.colorScheme.primary) }
                    if (currentHome == null) logo?.let { Image(it.asImageBitmap(), "Logo sekolah", Modifier.size(54.dp)) }
                    when {
                        selectedSchool == null -> SchoolPicker(busy) { code ->
                            perform {
                                val found = api.lookup(code)
                                preferences.edit().putString("name", found.name).putString("origin", found.origin)
                                    .putString("color", found.color).putString("logo", found.logo).apply()
                                school = found
                            }
                        }
                        currentHome == null -> LoginScreen(selectedSchool, busy, changeSchool = {
                            preferences.edit().clear().apply()
                            school = null
                            error = null
                        }) { credentials ->
                            perform {
                                val login = api.request(selectedSchool.origin, "/api/v1/mobile/login", payload = credentials)
                                val access = login.getString("token")
                                val result = api.request(selectedSchool.origin, "/api/v1/mobile/home", access)
                                preferences.edit().putString("auth_token", access).apply()
                                token = access
                                home = result
                            }
                        }
                        tab == 2 -> {
                            Title("Profil", currentHome.optString("name"))
                            Text(selectedSchool.name)
                            Button(enabled = !busy, onClick = {
                                perform {
                                    try {
                                        token?.let { api.request(selectedSchool.origin, "/api/v1/logout", it, JSONObject()) }
                                    } finally {
                                        clearSession()
                                    }
                                }
                            }) { Text("Keluar") }
                        }
                        else -> {
                            CampusHome(currentHome, selectedSchool.name, logo?.asImageBitmap(), tab == 1, busy, onCheckIn = {
                                if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.ACCESS_FINE_LOCATION)
                                    == PackageManager.PERMISSION_GRANTED) checkIn()
                                else locationPermission.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION))
                            }, onJournal = { journalSchedule = it }, onRefresh = {
                                perform { home = api.request(selectedSchool.origin, "/api/v1/mobile/home", token) }
                            }, openPortal = { target, title -> openPortal(target, title) }) {
                                perform {
                                    val ticket = api.request(selectedSchool.origin, "/api/v1/mobile/cbt", token, JSONObject())
                                    val path = ticket.getString("path")
                                    require(Regex("/mobile/cbt/[A-Za-z0-9]{64}").matches(path))
                                    CookieManager.getInstance().removeAllCookies {
                                        cbt = selectedSchool.origin + path
                                    }
                                }
                            }
                        }
                    }
                }
            }
            journalSchedule?.let { schedule ->
                JournalDialog(schedule, busy, error, { journalSchedule = null }) { entry ->
                    val origin = selectedSchool?.origin ?: return@JournalDialog
                    perform {
                        api.request(origin, "/api/v1/mobile/journals", token, entry)
                        journalSchedule = null
                        notice = "Jurnal berhasil disimpan."
                        home = api.request(origin, "/api/v1/mobile/home", token)
                    }
                }
            }
        }
    }

    @Suppress("MissingPermission", "DEPRECATION")
    private suspend fun currentPosition(): Location? = suspendCancellableCoroutine { continuation ->
        val manager = getSystemService(LocationManager::class.java)
        if (manager == null || !manager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            continuation.resume(null)
            return@suspendCancellableCoroutine
        }
        val signal = androidx.core.os.CancellationSignal()
        continuation.invokeOnCancellation { signal.cancel() }
        try {
            LocationManagerCompat.getCurrentLocation(manager, LocationManager.GPS_PROVIDER, signal, mainExecutorCompat()) {
                if (continuation.isActive) continuation.resume(it)
            }
        } catch (_: SecurityException) {
            if (continuation.isActive) continuation.resume(null)
        }
    }

    private fun mainExecutorCompat() = ContextCompat.getMainExecutor(this)

    private fun savedSchool(): School? {
        val origin = preferences.getString("origin", null) ?: return null
        val name = preferences.getString("name", null) ?: return null
        return School(name, origin, preferences.getString("color", null), preferences.getString("logo", null))
    }
}

@Composable
private fun SchoolPicker(busy: Boolean, submit: (String) -> Unit) {
    var code by remember { mutableStateOf("") }
    Title("Pilih sekolah", "Gunakan NPSN atau domain resmi sekolah.")
    OutlinedTextField(code, { code = it }, Modifier.fillMaxWidth(), label = { Text("NPSN atau domain") }, singleLine = true)
    Button(onClick = { submit(code) }, enabled = !busy && code.isNotBlank(), modifier = Modifier.fillMaxWidth()) {
        Text("Cari sekolah")
    }
}

@Composable
private fun LoginScreen(school: School, busy: Boolean, changeSchool: () -> Unit, submit: (JSONObject) -> Unit) {
    var role by remember { mutableIntStateOf(0) }
    var identifier by remember { mutableStateOf("") }
    var secret by remember { mutableStateOf("") }
    Title(school.name, "Masuk ke akun sekolah")
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        listOf("Guru", "Siswa", "Orang Tua").forEachIndexed { index, label ->
            FilterChip(selected = role == index, onClick = { role = index; secret = "" }, label = { Text(label) })
        }
    }
    OutlinedTextField(identifier, { identifier = it }, Modifier.fillMaxWidth(), singleLine = true,
        label = { Text(listOf("Email atau username", "NISN, email, atau username", "NISN anak")[role]) })
    OutlinedTextField(secret, { secret = it }, Modifier.fillMaxWidth(), singleLine = true,
        label = { Text(if (role == 2) "Tanggal lahir anak (YYYY-MM-DD)" else "Kata sandi") },
        visualTransformation = if (role == 2) androidx.compose.ui.text.input.VisualTransformation.None else PasswordVisualTransformation())
    Button(enabled = !busy && identifier.isNotBlank() && secret.isNotBlank(), modifier = Modifier.fillMaxWidth(), onClick = {
        submit(JSONObject().put("login_type", listOf("staff", "student", "parent")[role])
            .put("identifier", identifier.trim()).put(if (role == 2) "birth_date" else "password", secret))
    }) { Text("Masuk") }
    TextButton(enabled = !busy, onClick = changeSchool) { Text("Ganti sekolah") }
}


@Composable
private fun JournalDialog(lesson: JSONObject, busy: Boolean, error: String?, close: () -> Unit, save: (JSONObject) -> Unit) {
    var topic by remember { mutableStateOf("") }
    var activity by remember { mutableStateOf("") }
    var jp by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = { if (!busy) close() },
        title = { Text("Jurnal " + lesson.optString("subject")) },
        text = {
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(topic, { topic = it.take(255) }, label = { Text("Topik") }, singleLine = true)
                OutlinedTextField(activity, { activity = it.take(5000) }, label = { Text("Kegiatan belajar") })
                OutlinedTextField(jp, { jp = it.filter(Char::isDigit).take(2) }, label = { Text("Jumlah JP") }, singleLine = true)
                error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
            }
        },
        confirmButton = {
            TextButton(enabled = !busy && topic.isNotBlank() && activity.isNotBlank() && (jp.toIntOrNull() ?: 0) in 1..20, onClick = {
                save(JSONObject().put("schedule_id", lesson.getInt("id")).put("topic_title", topic.trim())
                    .put("learning_activity", activity.trim()).put("jp_count", jp.toInt()))
            }) { Text("Simpan") }
        },
        dismissButton = { TextButton(onClick = close, enabled = !busy) { Text("Batal") } },
    )
}

@Composable
private fun Title(title: String, subtitle: String) {
    Text(title, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
    Text(subtitle, style = MaterialTheme.typography.bodyMedium)
}


@Composable
private fun CbtWebView(origin: String, url: String, modifier: Modifier) {
    val host = URI(origin).host
    AndroidView(
        modifier = modifier.fillMaxSize(),
        factory = { context ->
            WebView(context).apply {
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                        request.url.scheme != "https" || request.url.host != host || request.url.port !in listOf(-1, 443)
                }
                loadUrl(url)
            }
        },
        onRelease = { it.stopLoading(); it.destroy() },
    )
}
