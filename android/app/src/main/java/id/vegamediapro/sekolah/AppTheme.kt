package id.vegamediapro.sekolah

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

internal object AppPalette {
    val Background = Color(0xFFF4F6FA)
    val Surface = Color(0xFFFFFFFF)
    val SurfaceMuted = Color(0xFFEEF2F6)
    val Border = Color(0xFFE2E8F0)
    val TextPrimary = Color(0xFF0F172A)
    val TextSecondary = Color(0xFF475569)
    val TextMuted = Color(0xFF64748B)
    val Indigo = Color(0xFF4F46E5)
    val IndigoDark = Color(0xFF312E81)
    val Emerald = Color(0xFF059669)
    val EmeraldSoft = Color(0xFFECFDF5)
    val Rose = Color(0xFFE11D48)
    val RoseSoft = Color(0xFFFFF1F2)
    val Amber = Color(0xFFD97706)
    val AmberSoft = Color(0xFFFFFBEB)
}

@Composable
internal fun StatusBanner(
    message: String,
    isError: Boolean,
    modifier: Modifier = Modifier,
) {
    val bg = if (isError) AppPalette.RoseSoft else AppPalette.EmeraldSoft
    val border = if (isError) Color(0xFFFECDD3) else Color(0xFFA7F3D0)
    val ink = if (isError) Color(0xFFBE123C) else Color(0xFF047857)
    val badge = if (isError) "!" else "✓"

    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = bg,
        border = BorderStroke(1.dp, border),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Surface(shape = RoundedCornerShape(8.dp), color = ink.copy(alpha = 0.14f)) {
                Text(
                    text = badge,
                    color = ink,
                    fontWeight = FontWeight.Black,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                )
            }
            Text(
                text = message,
                color = ink,
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold,
                modifier = Modifier.weight(1f),
            )
        }
    }
}
