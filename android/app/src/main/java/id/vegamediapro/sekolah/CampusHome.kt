package id.vegamediapro.sekolah

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBox
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.List
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import org.json.JSONObject
import java.text.NumberFormat
import java.util.Locale

private enum class CampusSection(val title: String, val icon: ImageVector, val background: Color, val ink: Color) {
    Schedule("Jadwal", Icons.Filled.DateRange, Color(0xFFFFDFBE), Color(0xFF863908)),
    Cbt("CBT", Icons.Filled.PlayArrow, Color(0xFFC9F1E2), Color(0xFF126859)),
    Card("Kartu Pelajar", Icons.Filled.AccountBox, Color(0xFFD9E9FF), Color(0xFF195392)),
    Attendance("Presensi", Icons.Filled.CheckCircle, Color(0xFFFFDBDA), Color(0xFF9E302F)),
    Journal("Jurnal", Icons.AutoMirrored.Filled.List, Color(0xFFEBDEFF), Color(0xFF604191)),
    Bills("Tagihan", Icons.AutoMirrored.Filled.List, Color(0xFFFFE8AA), Color(0xFF745100)),
    Library("Perpustakaan", Icons.Filled.AccountBox, Color(0xFFE0E7FF), Color(0xFF3730A3)),
    Canteen("E-Kantin", Icons.Filled.PlayArrow, Color(0xFFDCFCE7), Color(0xFF166534)),
    FullPortal("Portal Lengkap", Icons.AutoMirrored.Filled.KeyboardArrowRight, Color(0xFFF1F5F9), Color(0xFF0F172A)),
}

@Composable
internal fun CampusHome(
    home: JSONObject, school: String, logo: ImageBitmap?, menu: Boolean, busy: Boolean,
    onCheckIn: () -> Unit, onJournal: (JSONObject) -> Unit, onRefresh: () -> Unit,
    openPortal: (target: String, title: String) -> Unit, openCbt: () -> Unit,
) {
    var section by remember(menu) { mutableStateOf<CampusSection?>(null) }
    var childIndex by remember { mutableIntStateOf(0) }
    var childMenu by remember { mutableStateOf(false) }
    BackHandler(section != null) { section = null }
    val role = home.optString("role")
    val roleLabel = when (role) {
        "guru" -> "Guru"
        "siswa" -> "Siswa"
        else -> "Orang Tua"
    }
    val name = home.optString("name")
    val schedule = home.items("schedule")
    val journals = home.items("journals")
    val children = home.items("children")
    val child = children.getOrNull(childIndex) ?: children.firstOrNull()
    val attendance = if (role == "orang_tua") child?.optString("attendance") ?: "Belum ada data"
        else home.optString("attendance", "Belum presensi")
    val bills = child?.items("bills").orEmpty()
    val classroom = home.stringOrNull("classroom")

    fun open(item: CampusSection) {
        when (item) {
            CampusSection.Cbt -> openCbt()
            CampusSection.Library -> openPortal("library", "Perpustakaan Digital")
            CampusSection.Canteen -> openPortal("canteen", "E-Kantin Sekolah")
            CampusSection.FullPortal -> openPortal("home", "Portal Lengkap")
            else -> section = item
        }
    }

    CampusHeader(school, logo, roleLabel, busy, onRefresh)
    val active = section
    if (active != null) {
        TextButton(onClick = { section = null }, contentPadding = PaddingValues(0.dp)) {
            Icon(Icons.AutoMirrored.Filled.ArrowBack, null, Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
            Text(if (menu) "Kembali ke menu" else "Kembali ke beranda")
        }
        Text(active.title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        when (active) {
            CampusSection.Card -> StudentCard(name, classroom, home.stringOrNull("nisn"))
            CampusSection.Schedule -> {
                if (schedule.isEmpty()) Text("Belum ada jadwal hari ini.")
                schedule.forEach { lesson ->
                    DetailCard(lesson.optString("subject"), lesson.caption()) {
                        if (role == "guru") TextButton(onClick = { onJournal(lesson) }, enabled = !busy) { Text("Isi jurnal") }
                    }
                }
            }
            CampusSection.Attendance -> DetailCard(child?.optString("name") ?: "Presensi hari ini", attendance) {
                if (role == "guru") Button(onClick = onCheckIn, enabled = !busy) { Text("Mulai Presensi GPS") }
            }
            CampusSection.Journal -> {
                if (journals.isEmpty()) Text("Belum ada jurnal mengajar.")
                journals.forEach { DetailCard(it.optString("title"), it.optString("date")) }
            }
            CampusSection.Bills -> {
                if (bills.isEmpty()) Text("Tidak ada tagihan tertunggak.")
                bills.forEach { bill -> DetailCard(bill.optString("title"), rupiah(bill.optDouble("remaining", 0.0))) }
            }
            CampusSection.Cbt, CampusSection.Library, CampusSection.Canteen, CampusSection.FullPortal -> Unit
        }
        return
    }

    if (!menu) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f)) {
                Text("Halo, $name!", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, maxLines = 2, overflow = TextOverflow.Ellipsis)
                classroom?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = Color(0xFF625A68)) }
            }
            Initials(name, Color(0xFFFFE5D5), Color(0xFF8D3D28))
        }
    } else {
        Text("Menu $roleLabel", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
    }

    if (role == "orang_tua") {
        if (child == null) {
            DetailCard("Data anak", "Belum ada siswa yang terhubung ke akun Anda.")
            return
        }
        Box {
            OutlinedButton(onClick = { childMenu = true }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(15.dp)) {
                Icon(Icons.Filled.AccountBox, null, Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(listOf(child.optString("name"), child.optString("classroom")).filter(String::isNotBlank).joinToString(" · "))
            }
            DropdownMenu(childMenu, onDismissRequest = { childMenu = false }) {
                children.forEachIndexed { index, item ->
                    DropdownMenuItem(text = { Text(item.optString("name")) }, onClick = { childIndex = index; childMenu = false })
                }
            }
        }
    }

    if (!menu) {
        val lesson = schedule.firstOrNull()
        when (role) {
            "guru" -> CampusHero("Jadwal Mengajar", lesson?.optString("subject") ?: "Belum ada jadwal hari ini",
                lesson?.caption().orEmpty(), Icons.Filled.DateRange, "Mulai Presensi", !busy, onCheckIn)
            "siswa" -> CampusHero("Jadwal Hari Ini", if (schedule.isEmpty()) "Belum ada pelajaran" else schedule.size.toString() + " sesi pelajaran",
                lesson?.caption().orEmpty(), Icons.Filled.DateRange, "Lihat Jadwal", true, { open(CampusSection.Schedule) })
            "orang_tua" -> CampusHero("Kehadiran Hari Ini", attendance, child?.optString("name").orEmpty(),
                Icons.Filled.CheckCircle, "Lihat Presensi", true, { open(CampusSection.Attendance) }, mint = true)
        }
    }

    val shortcuts = when (role) {
        "guru" -> listOf(CampusSection.Attendance to attendance, CampusSection.Journal to "Catatan mengajar",
            CampusSection.Schedule to (schedule.size.toString() + " sesi hari ini"),
            CampusSection.FullPortal to "Nilai, LMS, E-Raport, Rapat")
        "siswa" -> listOf(CampusSection.Schedule to "Pelajaran hari ini", CampusSection.Cbt to "Buka ruang ujian terkunci",
            CampusSection.Library to "Katalog & E-Book PDF", CampusSection.Canteen to "Jajan & Dompet Digital",
            CampusSection.Card to "Lihat identitas", CampusSection.Attendance to attendance,
            CampusSection.FullPortal to "LMS, Tugas & Portal Penuh")
        else -> listOf(CampusSection.Attendance to attendance, CampusSection.Bills to
            if (bills.isEmpty()) "Tidak ada tunggakan" else bills.size.toString() + " tagihan",
            CampusSection.FullPortal to "e-Raport, Tagihan & Portal")
    }
    if (!menu) Text("Akses cepat", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
    shortcuts.chunked(2).forEach { row ->
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            row.forEach { (item, description) ->
                CampusTile(item, description, Modifier.weight(1f), enabled = item != CampusSection.Cbt || !busy) { open(item) }
            }
            if (row.size == 1) Spacer(Modifier.weight(1f))
        }
    }
}

@Composable
private fun CampusHeader(school: String, logo: ImageBitmap?, role: String, busy: Boolean, refresh: () -> Unit) {
    Surface(
        color = Color.White,
        shape = RoundedCornerShape(22.dp),
        border = BorderStroke(1.dp, AppPalette.Border),
        shadowElevation = 2.dp,
    ) {
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (logo == null) Initials(school, Color(0xFFE0E7FF), AppPalette.Indigo, 42)
            else Surface(shape = RoundedCornerShape(12.dp), color = AppPalette.SurfaceMuted) {
                Image(logo, "Logo sekolah", Modifier.size(42.dp).padding(4.dp))
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(school, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = AppPalette.TextPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Surface(shape = RoundedCornerShape(999.dp), color = Color(0xFFEEF2FF)) {
                    Text(
                        "PORTAL ${role.uppercase(Locale.ROOT)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = AppPalette.Indigo,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                    )
                }
            }
            FilledTonalIconButton(
                onClick = refresh,
                enabled = !busy,
                colors = IconButtonDefaults.filledTonalIconButtonColors(containerColor = AppPalette.SurfaceMuted),
            ) {
                Icon(Icons.Filled.Refresh, "Muat ulang data", tint = AppPalette.TextPrimary)
            }
        }
    }
}

@Composable
private fun CampusHero(
    label: String, title: String, description: String, glyph: ImageVector,
    action: String, enabled: Boolean, onClick: () -> Unit, mint: Boolean = false,
) {
    val palette = if (mint) listOf(Color(0xFF047857), Color(0xFF10B981)) else listOf(Color(0xFF312E81), Color(0xFF6366F1))
    Box(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(26.dp))
            .background(Brush.linearGradient(palette)),
    ) {
        Canvas(Modifier.matchParentSize()) {
            drawCircle(Color.White.copy(alpha = 0.12f), radius = size.width * 0.28f, center = Offset(size.width * 0.94f, size.height * 0.12f))
            drawCircle(Color.White.copy(alpha = 0.08f), radius = size.width * 0.22f, center = Offset(size.width * 0.8f, size.height * 1.05f))
        }
        Icon(glyph, null, Modifier.align(Alignment.TopEnd).padding(16.dp).size(72.dp), tint = Color.White.copy(alpha = 0.14f))
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Surface(shape = RoundedCornerShape(999.dp), color = Color.White.copy(alpha = 0.2f)) {
                Row(
                    Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(glyph, null, Modifier.size(14.dp), tint = Color.White)
                    Text(label, style = MaterialTheme.typography.labelSmall, color = Color.White, fontWeight = FontWeight.Bold)
                }
            }
            Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Black, color = Color.White)
            if (description.isNotBlank()) Text(description, style = MaterialTheme.typography.bodyMedium, color = Color.White.copy(alpha = 0.88f))
            Button(
                onClick = onClick,
                enabled = enabled,
                colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = palette.first()),
                shape = RoundedCornerShape(14.dp),
            ) {
                Text(action, fontWeight = FontWeight.Bold)
                Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, Modifier.size(18.dp))
            }
        }
    }
}

@Composable
private fun CampusTile(item: CampusSection, description: String, modifier: Modifier, enabled: Boolean, onClick: () -> Unit) {
    Surface(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.heightIn(min = 128.dp),
        shape = RoundedCornerShape(22.dp),
        color = Color.White,
        border = BorderStroke(1.dp, AppPalette.Border),
        shadowElevation = 2.dp,
    ) {
        Column(Modifier.fillMaxWidth().padding(15.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(
                Modifier.size(40.dp).clip(RoundedCornerShape(13.dp)).background(item.background),
                contentAlignment = Alignment.Center,
            ) {
                Icon(item.icon, null, Modifier.size(21.dp), tint = item.ink)
            }
            Text(item.title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = AppPalette.TextPrimary)
            Text(description, style = MaterialTheme.typography.bodySmall, color = AppPalette.TextMuted, maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
    }
}

@Composable
private fun StudentCard(name: String, classroom: String?, nisn: String?) {
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp))
        .background(Brush.linearGradient(listOf(Color(0xFF323D92), Color(0xFF6541A9))))
        .padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Kartu Pelajar Digital", style = MaterialTheme.typography.labelLarge, color = Color(0xFFEDE2FF))
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Initials(name, Color(0xFFECE1FF), Color(0xFF40348B))
            Column {
                Text(name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold, color = Color.White)
                classroom?.let { Text(it, color = Color(0xFFEDE2FF)) }
            }
        }
        nisn?.let { Text("NISN $it", color = Color(0xFFEDE2FF)) }
    }
}

@Composable
private fun Initials(name: String, background: Color, ink: Color, size: Int = 48) {
    val letters = name.trim().split(Regex("\\s+")).take(2).mapNotNull { it.firstOrNull() }
        .joinToString("").uppercase(Locale.ROOT)
    Box(Modifier.size(size.dp).clip(CircleShape).background(background), contentAlignment = Alignment.Center) {
        Text(letters, fontWeight = FontWeight.Black, color = ink)
    }
}

@Composable
private fun DetailCard(title: String, subtitle: String, action: @Composable ColumnScope.() -> Unit = {}) {
    OutlinedCard(Modifier.fillMaxWidth(), shape = RoundedCornerShape(20.dp), colors = CardDefaults.outlinedCardColors(containerColor = Color.White)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = Color(0xFF625A68))
            action()
        }
    }
}

private fun JSONObject.items(key: String): List<JSONObject> {
    val array = optJSONArray(key) ?: return emptyList()
    return (0 until array.length()).mapNotNull(array::optJSONObject)
}

private fun JSONObject.caption(): String = listOf(optString("time"), optString("classroom")).filter(String::isNotBlank).joinToString(" · ")
private fun rupiah(amount: Double): String = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("id-ID")).format(amount)
