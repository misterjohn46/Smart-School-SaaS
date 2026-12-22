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
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
            Color(android.graphics.Color.parseColor(selectedSchool?.color ?: "#4F46E5"))
        }.getOrDefault(AppPalette.Indigo)
        val textColor = if (schoolColor.luminance() > 0.18f) AppPalette.TextPrimary else Color.White
        MaterialTheme(
            colorScheme = lightColorScheme(
                primary = schoolColor,
                onPrimary = textColor,
                background = AppPalette.Background,
                surface = AppPalette.Surface,
            ),
        ) {
            val cbtUrl = cbt
            if (cbtUrl != null && selectedSchool != null) {
                LaunchedEffect(cbtUrl) {
                    startActivity(ExamLockActivity.createIntent(this@MainActivity, selectedSchool.origin, cbtUrl, selectedSchool.name))
                    cbt = null
                }
                return@MaterialTheme
            }

            Scaffold(
                containerColor = AppPalette.Background,
                bottomBar = {
                    if (currentHome != null) {
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 10.dp)
                                .navigationBarsPadding()
                                .shadow(10.dp, RoundedCornerShape(24.dp), spotColor = Color(0x220F172A)),
                            shape = RoundedCornerShape(24.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, AppPalette.Border),
                        ) {
                            NavigationBar(
                                containerColor = Color.Transparent,
                                tonalElevation = 0.dp,
                                windowInsets = WindowInsets(0, 0, 0, 0),
                                modifier = Modifier.height(66.dp),
                            ) {
                                listOf("Beranda", "Menu", "Profil").forEachIndexed { index, label ->
                                    NavigationBarItem(
                                        selected = tab == index,
                                        onClick = { tab = index },
                                        icon = { Icon(listOf(Icons.Filled.Home, Icons.Filled.Menu, Icons.Filled.Person)[index], null) },
                                        colors = NavigationBarItemDefaults.colors(
                                            indicatorColor = schoolColor.copy(alpha = 0.14f),
                                            selectedIconColor = schoolColor,
                                            selectedTextColor = schoolColor,
                                            unselectedIconColor = AppPalette.TextMuted,
                                            unselectedTextColor = AppPalette.TextMuted,
                                        ),
                                        label = { Text(label, fontSize = 11.sp, fontWeight = if (tab == index) FontWeight.Bold else FontWeight.Medium) },
                                    )
                                }
                            }
                        }
                    }
                },
            ) { padding ->
                AnimatedContent(
                    targetState = Triple(selectedSchool == null, currentHome == null, tab),
                    transitionSpec = { fadeIn() togetherWith fadeOut() },
                    label = "app_screen_transition",
                ) { (needsSchool, needsLogin, activeTab) ->
                    Column(
                        Modifier
                            .fillMaxSize()
                            .padding(padding)
                            .imePadding()
                            .verticalScroll(rememberScrollState()),
                    ) {
                        if (busy) {
                            LinearProgressIndicator(
                                modifier = Modifier.fillMaxWidth().height(3.dp),
                                color = schoolColor,
                                trackColor = schoolColor.copy(alpha = 0.15f),
                            )
                        }
                        when {
                            needsSchool -> SchoolPicker(busy, schoolColor, error, notice) { code ->
                                perform {
                                    val found = api.lookup(code)
                                    preferences.edit().putString("name", found.name).putString("origin", found.origin)
                                        .putString("color", found.color).putString("logo", found.logo).apply()
                                    school = found
                                }
                            }
                            needsLogin && selectedSchool != null -> LoginScreen(
                                school = selectedSchool,
                                logo = logo?.asImageBitmap(),
                                accent = schoolColor,
                                busy = busy,
                                error = error,
                                notice = notice,
                                changeSchool = {
                                    preferences.edit().clear().apply()
                                    school = null
                                    error = null
                                },
                            ) { credentials ->
                                perform {
                                    val login = api.request(selectedSchool.origin, "/api/v1/mobile/login", payload = credentials)
                                    val access = login.getString("token")
                                    val result = api.request(selectedSchool.origin, "/api/v1/mobile/home", access)
                                    preferences.edit().putString("auth_token", access).apply()
                                    token = access
                                    home = result
                                }
                            }
                            activeTab == 2 && selectedSchool != null && currentHome != null -> ProfileScreen(
                                name = currentHome.optString("name"),
                                role = currentHome.optString("role"),
                                schoolName = selectedSchool.name,
                                accent = schoolColor,
                                logo = logo?.asImageBitmap(),
                                busy = busy,
                                error = error,
                                notice = notice,
                                onOpenPortal = { openPortal("home", "Portal Lengkap") },
                                onLogout = {
                                    perform {
                                        try {
                                            token?.let { api.request(selectedSchool.origin, "/api/v1/logout", it, JSONObject()) }
                                        } finally {
                                            clearSession()
                                        }
                                    }
                                },
                            )
                            selectedSchool != null && currentHome != null -> {
                                Column(
                                    Modifier.padding(horizontal = 18.dp, vertical = 14.dp),
                                    verticalArrangement = Arrangement.spacedBy(14.dp),
                                ) {
                                    error?.let { StatusBanner(it, isError = true) }
                                    notice?.let { StatusBanner(it, isError = false) }
                                    CampusHome(currentHome, selectedSchool.name, logo?.asImageBitmap(), activeTab == 1, busy, onCheckIn = {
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
private fun AuthHero(
    badge: String,
    title: String,
    subtitle: String,
    accent: Color,
    logo: ImageBitmap? = null,
) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(Brush.linearGradient(listOf(accent, AppPalette.IndigoDark)))
            .statusBarsPadding()
            .padding(horizontal = 24.dp, vertical = 34.dp),
    ) {
        Canvas(Modifier.matchParentSize()) {
            drawCircle(Color.White.copy(alpha = 0.08f), radius = size.width * 0.38f, center = Offset(size.width * 0.92f, size.height * 0.1f))
            drawCircle(Color.White.copy(alpha = 0.06f), radius = size.width * 0.28f, center = Offset(size.width * 0.12f, size.height * 0.95f))
        }
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White,
                shadowElevation = 6.dp,
            ) {
                if (logo != null) {
                    Image(logo, "Logo sekolah", Modifier.size(56.dp).padding(6.dp))
                } else {
                    Box(Modifier.size(56.dp), contentAlignment = Alignment.Center) {
                        Text("S", color = accent, fontWeight = FontWeight.Black, fontSize = 26.sp)
                    }
                }
            }
            Surface(shape = RoundedCornerShape(999.dp), color = Color.White.copy(alpha = 0.18f)) {
                Text(
                    text = badge,
                    color = Color.White,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
                )
            }
            Text(title, color = Color.White, fontSize = 26.sp, fontWeight = FontWeight.Black, lineHeight = 32.sp)
            Text(subtitle, color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp, lineHeight = 19.sp)
        }
    }
}

@Composable
private fun SchoolPicker(
    busy: Boolean,
    accent: Color,
    error: String?,
    notice: String?,
    submit: (String) -> Unit,
) {
    var code by remember { mutableStateOf("") }
    Column(Modifier.fillMaxWidth()) {
        AuthHero(
            badge = "SMART SCHOOL SAAS",
            title = "Temukan Sekolah Anda",
            subtitle = "Masukkan NPSN atau domain resmi sekolah untuk terhubung ke portal Guru, Siswa, dan Orang Tua.",
            accent = accent,
        )
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .offset(y = (-20).dp)
                .padding(horizontal = 16.dp),
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            shadowElevation = 8.dp,
            border = BorderStroke(1.dp, AppPalette.Border),
        ) {
            Column(Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                error?.let { StatusBanner(it, isError = true) }
                notice?.let { StatusBanner(it, isError = false) }
                Text("Identitas Sekolah", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = AppPalette.TextPrimary)
                OutlinedTextField(
                    value = code,
                    onValueChange = { code = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("NPSN atau domain sekolah") },
                    placeholder = { Text("Contoh: 20102030") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                )
                Button(
                    onClick = { submit(code) },
                    enabled = !busy && code.isNotBlank(),
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = accent),
                ) {
                    Text(if (busy) "Mencari..." else "Lanjutkan", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }
            }
        }
    }
}

@Composable
private fun LoginScreen(
    school: School,
    logo: ImageBitmap?,
    accent: Color,
    busy: Boolean,
    error: String?,
    notice: String?,
    changeSchool: () -> Unit,
    submit: (JSONObject) -> Unit,
) {
    var role by remember { mutableIntStateOf(0) }
    var identifier by remember { mutableStateOf("") }
    var secret by remember { mutableStateOf("") }
    Column(Modifier.fillMaxWidth()) {
        AuthHero(
            badge = "PORTAL AKADEMIK & CBT",
            title = school.name,
            subtitle = "Satu aplikasi untuk presensi, jadwal, e-Raport, perpustakaan, e-kantin, dan ujian CBT terkunci.",
            accent = accent,
            logo = logo,
        )
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .offset(y = (-20).dp)
                .padding(horizontal = 16.dp),
            shape = RoundedCornerShape(28.dp),
            color = Color.White,
            shadowElevation = 8.dp,
            border = BorderStroke(1.dp, AppPalette.Border),
        ) {
            Column(Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                error?.let { StatusBanner(it, isError = true) }
                notice?.let { StatusBanner(it, isError = false) }
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = AppPalette.SurfaceMuted,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Row(Modifier.padding(4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        listOf("Guru", "Siswa", "Orang Tua").forEachIndexed { index, label ->
                            val selected = role == index
                            Surface(
                                onClick = { role = index; secret = "" },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(12.dp),
                                color = if (selected) Color.White else Color.Transparent,
                                shadowElevation = if (selected) 2.dp else 0.dp,
                            ) {
                                Text(
                                    text = label,
                                    textAlign = TextAlign.Center,
                                    fontSize = 12.sp,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (selected) accent else AppPalette.TextSecondary,
                                    modifier = Modifier.padding(vertical = 10.dp),
                                )
                            }
                        }
                    }
                }
                OutlinedTextField(
                    value = identifier,
                    onValueChange = { identifier = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    label = { Text(listOf("Email atau username", "NISN, email, atau username", "NISN anak")[role]) },
                )
                OutlinedTextField(
                    value = secret,
                    onValueChange = { secret = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    label = { Text(if (role == 2) "Tanggal lahir anak (YYYY-MM-DD)" else "Kata sandi") },
                    visualTransformation = if (role == 2) VisualTransformation.None else PasswordVisualTransformation(),
                )
                Button(
                    enabled = !busy && identifier.isNotBlank() && secret.isNotBlank(),
                    modifier = Modifier.fillMaxWidth().height(52.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = accent),
                    onClick = {
                        submit(
                            JSONObject().put("login_type", listOf("staff", "student", "parent")[role])
                                .put("identifier", identifier.trim())
                                .put(if (role == 2) "birth_date" else "password", secret),
                        )
                    },
                ) {
                    Text(if (busy) "Memverifikasi..." else "Masuk Sekarang", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }
                TextButton(enabled = !busy, onClick = changeSchool, modifier = Modifier.align(Alignment.CenterHorizontally)) {
                    Text("Ganti sekolah", color = AppPalette.TextSecondary, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun ProfileScreen(
    name: String,
    role: String,
    schoolName: String,
    accent: Color,
    logo: ImageBitmap?,
    busy: Boolean,
    error: String?,
    notice: String?,
    onOpenPortal: () -> Unit,
    onLogout: () -> Unit,
) {
    val roleLabel = when (role) {
        "guru" -> "Guru Pengajar"
        "siswa" -> "Siswa"
        else -> "Orang Tua / Wali"
    }
    Column(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        error?.let { StatusBanner(it, isError = true) }
        notice?.let { StatusBanner(it, isError = false) }
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(26.dp),
            color = accent,
        ) {
            Box(Modifier.background(Brush.linearGradient(listOf(accent, AppPalette.IndigoDark))).padding(22.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    Surface(shape = CircleShape, color = Color.White, modifier = Modifier.size(62.dp)) {
                        if (logo != null) {
                            Image(logo, "Logo sekolah", Modifier.fillMaxSize().padding(8.dp))
                        } else {
                            Box(contentAlignment = Alignment.Center) {
                                Text(name.take(1).uppercase(), color = accent, fontSize = 24.sp, fontWeight = FontWeight.Black)
                            }
                        }
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(name, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Black)
                        Surface(shape = RoundedCornerShape(999.dp), color = Color.White.copy(alpha = 0.2f)) {
                            Text(roleLabel, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 3.dp))
                        }
                        Text(schoolName, color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
                    }
                }
            }
        }
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(22.dp),
            color = Color.White,
            border = BorderStroke(1.dp, AppPalette.Border),
        ) {
            Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Akses Cepat Akun", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = AppPalette.TextPrimary)
                OutlinedButton(
                    onClick = onOpenPortal,
                    enabled = !busy,
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                ) {
                    Text("Buka Portal Web Lengkap", fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = onLogout,
                    enabled = !busy,
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = AppPalette.Rose),
                ) {
                    Text("Keluar dari Akun", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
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
