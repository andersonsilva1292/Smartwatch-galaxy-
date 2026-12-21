package com.watchstudio.gw7.dynamic

import android.content.Intent
import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.widget.ImageView
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.systemBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.wear.remote.interactions.RemoteActivityHelper
import com.google.android.gms.common.ConnectionResult
import com.google.android.gms.common.api.ApiException
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.wearable.Wearable
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors
import kotlinx.coroutines.delay

private const val TAG = "NebulaSync"
private const val PKG_GALAXY_WEARABLE = "com.samsung.android.app.watchmanager"
private const val PKG_WEAR_OS = "com.google.android.wearable.app"

private val AmoledFallbackScheme = darkColorScheme(
    primary = Color(0xFFA855F7),
    secondary = Color(0xFFFBBF24),
    tertiary = Color(0xFFEC4899),
    background = Color(0xFF000000),
    surface = Color(0xFF0B0F17),
    surfaceVariant = Color(0xFF131A29),
    onBackground = Color(0xFFF8FAFC),
    onSurface = Color(0xFFF1F5F9),
)

class MainActivity : ComponentActivity() {
    private val ioExecutor = Executors.newSingleThreadExecutor()
    private lateinit var remoteActivityHelper: RemoteActivityHelper

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        remoteActivityHelper = RemoteActivityHelper(this, ioExecutor)

        setContent {
            val context = LocalContext.current
            val colorScheme = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                dynamicDarkColorScheme(context).copy(
                    background = Color(0xFF000000),
                    surface = Color(0xFF0B0F17),
                )
            } else {
                AmoledFallbackScheme
            }

            MaterialTheme(colorScheme = colorScheme) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = Color(0xFF000000)
                ) {
                    CompanionScreen(
                        packageName = packageName,
                        onOpenWatchPlayStore = { onStatus -> openOnWatch(onStatus) },
                        onCheckNodes = { onStatus -> checkConnectedNodes(onStatus) },
                        onOpenGalaxyWearable = { onStatus -> openGalaxyWearable(onStatus) },
                        onOpenPrivacy = {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html"))
                            startActivity(intent)
                        }
                    )
                }
            }
        }
    }

    private fun isWearableApiUnavailable(err: Throwable): Boolean {
        var current: Throwable? = err
        while (current != null) {
            if (current is ApiException) {
                val code = current.statusCode
                if (code == CommonStatusCodes.API_NOT_CONNECTED ||
                    code == ConnectionResult.API_UNAVAILABLE
                ) {
                    return true
                }
            }
            val msg = current.message.orEmpty()
            if (msg.contains("API_UNAVAILABLE", ignoreCase = true) ||
                msg.contains("Wearable.API is not available", ignoreCase = true)
            ) {
                return true
            }
            current = current.cause
        }
        return false
    }

    private fun formatSyncError(err: Throwable, fallbackLabel: String): String {
        return if (isWearableApiUnavailable(err)) {
            Log.w(TAG, "Wearable.API indisponível neste dispositivo.")
            getString(R.string.status_wearable_unavailable)
        } else {
            Log.e(TAG, "Falha $fallbackLabel: ${err.message}", err)
            getString(R.string.status_sync_error, err.message ?: fallbackLabel)
        }
    }

    private fun openGalaxyWearable(onStatus: (String, Boolean) -> Unit) {
        val galaxyIntent = packageManager.getLaunchIntentForPackage(PKG_GALAXY_WEARABLE)
        val wearOsIntent = packageManager.getLaunchIntentForPackage(PKG_WEAR_OS)
        val launchIntent = galaxyIntent ?: wearOsIntent
        if (launchIntent != null) {
            val targetPkg = if (galaxyIntent != null) PKG_GALAXY_WEARABLE else PKG_WEAR_OS
            Log.i(TAG, "Abrindo app companheiro de relógio: $targetPkg")
            startActivity(launchIntent)
            return
        }
        Log.w(TAG, "Galaxy Wearable não encontrado; abrindo ficha na Play Store.")
        onStatus(getString(R.string.status_wearable_not_installed), false)
        try {
            startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$PKG_GALAXY_WEARABLE"))
            )
        } catch (_: Exception) {
            startActivity(
                Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=$PKG_GALAXY_WEARABLE"))
            )
        }
    }

    private fun checkConnectedNodes(onStatus: (String, Boolean) -> Unit) {
        try {
            Wearable.getNodeClient(this).connectedNodes
                .addOnSuccessListener { nodes ->
                    if (nodes.isEmpty()) {
                        onStatus(getString(R.string.status_watch_disconnected), false)
                    } else {
                        onStatus(getString(R.string.status_watch_connected, nodes.first().displayName), true)
                    }
                }
                .addOnFailureListener { err ->
                    onStatus(formatSyncError(err, "NodeClient"), false)
                }
        } catch (err: Exception) {
            onStatus(formatSyncError(err, "NodeClient"), false)
        }
    }

    private fun openOnWatch(onStatus: (String, Boolean) -> Unit) {
        val intent = Intent(Intent.ACTION_VIEW)
            .addCategory(Intent.CATEGORY_BROWSABLE)
            .setData(Uri.parse("market://details?id=$packageName"))

        val future = remoteActivityHelper.startRemoteActivity(intent)
        val mainExecutor = ContextCompat.getMainExecutor(this)
        future.addListener(
            {
                if (isFinishing || isDestroyed) return@addListener
                try {
                    future.get()
                    onStatus(getString(R.string.status_open_watch_ok), true)
                } catch (err: Exception) {
                    val msg = if (isWearableApiUnavailable(err)) {
                        formatSyncError(err, "RemoteActivityHelper")
                    } else {
                        getString(R.string.status_watch_disconnected)
                    }
                    onStatus(msg, false)
                }
            },
            mainExecutor
        )
    }

    override fun onDestroy() {
        super.onDestroy()
        ioExecutor.shutdown()
    }
}

@Composable
private fun AnimatedWebpPreview(
    animResId: Int,
    fallbackResId: Int,
    contentDescription: String,
    modifier: Modifier = Modifier,
) {
    AndroidView(
        modifier = modifier,
        factory = { ctx ->
            ImageView(ctx).apply {
                scaleType = ImageView.ScaleType.CENTER_CROP
                this.contentDescription = contentDescription
                tag = animResId
                loadAnimatedWebp(this, animResId, fallbackResId)
            }
        },
        update = { view ->
            view.contentDescription = contentDescription
            if (view.tag != animResId) {
                view.tag = animResId
                loadAnimatedWebp(view, animResId, fallbackResId)
            } else {
                (view.drawable as? AnimatedImageDrawable)?.let {
                    if (!it.isRunning) it.start()
                }
            }
        }
    )
}

private fun loadAnimatedWebp(imageView: ImageView, animResId: Int, fallbackResId: Int) {
    try {
        val source = ImageDecoder.createSource(imageView.resources, animResId)
        val drawable = ImageDecoder.decodeDrawable(source)
        imageView.setImageDrawable(drawable)
        if (drawable is AnimatedImageDrawable) {
            drawable.repeatCount = AnimatedImageDrawable.REPEAT_INFINITE
            drawable.start()
        }
    } catch (err: Exception) {
        Log.w(TAG, "Fallback estático para preview animado: ${err.message}")
        imageView.setImageResource(fallbackResId)
    }
}

@Composable
private fun SectionCard(title: String, content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF0F1523)),
        shape = RoundedCornerShape(18.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(
                text = title,
                color = Color(0xFFF8FAFC),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.SemiBold
            )
            content()
        }
    }
}

@Composable
private fun ChipOption(
    label: String,
    active: Boolean,
    accent: Color,
    modifier: Modifier = Modifier,
    hint: String? = null,
    onClick: () -> Unit,
) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(10.dp))
            .background(if (active) accent.copy(alpha = 0.22f) else Color(0xFF090D16))
            .border(1.dp, if (active) accent else Color(0xFF1E293B), RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 8.dp, horizontal = 6.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = label,
                color = if (active) Color.White else Color(0xFFCBD5E1),
                fontSize = 11.sp,
                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal,
                textAlign = TextAlign.Center,
                maxLines = 1
            )
            if (hint != null) {
                Text(
                    text = hint,
                    color = if (active) accent else Color(0xFF64748B),
                    fontSize = 9.sp,
                    textAlign = TextAlign.Center,
                    maxLines = 1
                )
            }
        }
    }
}

@Composable
private fun PreviewPill(
    text: String,
    accent: Color,
    isAlert: Boolean = false,
    modifier: Modifier = Modifier,
) {
    val borderColor = if (isAlert) Color(0xFFEF4444) else accent.copy(alpha = 0.45f)
    val bgColor = if (isAlert) Color(0xCC450A0A) else Color(0xB8050811)
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(bgColor)
            .border(1.dp, borderColor, RoundedCornerShape(50))
            .padding(horizontal = 10.dp, vertical = 3.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (isAlert) Color(0xFFFECACA) else Color(0xFFF8FAFC),
            fontSize = 10.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1
        )
    }
}

@Composable
private fun CompanionScreen(
    packageName: String,
    onOpenWatchPlayStore: ((String, Boolean) -> Unit) -> Unit,
    onCheckNodes: ((String, Boolean) -> Unit) -> Unit,
    onOpenGalaxyWearable: ((String, Boolean) -> Unit) -> Unit,
    onOpenPrivacy: () -> Unit,
) {
    var selectedAccent by remember { mutableIntStateOf(2) }
    var showSeconds by remember { mutableStateOf(true) }
    var showStepArc by remember { mutableStateOf(true) }
    var aodStyle by remember { mutableIntStateOf(0) }
    var aodPreview by remember { mutableStateOf(false) }
    var useLotusAod by remember { mutableStateOf(true) }

    var previewGestureIdx by remember { mutableIntStateOf(0) }
    val heartRate = 75
    val stepCount = 6420
    val stepGoal = 10000
    val batteryPercent = 78
    var tapPulseAt by remember { mutableLongStateOf(0L) }
    var liveNowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    var statusText by remember { mutableStateOf("") }
    var statusOk by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        while (true) {
            liveNowMs = System.currentTimeMillis()
            delay(1000L)
        }
    }

    val rippleAnim = remember { Animatable(0f) }
    LaunchedEffect(tapPulseAt) {
        if (tapPulseAt > 0L) {
            rippleAnim.snapTo(0f)
            rippleAnim.animateTo(1f, animationSpec = tween(durationMillis = 560, easing = LinearEasing))
        }
    }

    val accents = listOf(
        Color(0xFF38BDF8),
        Color(0xFF34D399),
        Color(0xFFFBBF24),
        Color(0xFFFB7185),
    )
    val accentNames = listOf("Azul Orbital", "Verde Vital", "Âmbar Crono", "Rubi Esporte")
    val accent = accents[selectedAccent]
    val aodMeta = listOf(
        Pair(stringResource(R.string.aod_eclipse), "~11% OPR"),
        Pair(stringResource(R.string.aod_ring), "~8% OPR"),
        Pair(stringResource(R.string.aod_pure), "~5% OPR"),
    )

    val stepPct = (stepCount.toFloat() / stepGoal.toFloat()).coerceIn(0f, 1f)

    val cal = remember(liveNowMs) { Calendar.getInstance().apply { timeInMillis = liveNowMs } }
    val displayHour = cal.get(Calendar.HOUR_OF_DAY)
    val displayMin = cal.get(Calendar.MINUTE)
    val displaySec = cal.get(Calendar.SECOND)
    val timeHmText = String.format(Locale.getDefault(), "%02d:%02d", displayHour, displayMin)
    val timeSecText = String.format(Locale.getDefault(), "%02d", displaySec)
    val dateLabel = remember(liveNowMs) {
        SimpleDateFormat("EEE, d MMM", Locale.getDefault()).format(Date(liveNowMs)).uppercase(Locale.getDefault())
    }

    val activeAvatarAnimRes = if (previewGestureIdx == 1) {
        R.drawable.avatar_lotus_meditation
    } else {
        R.drawable.avatar_awakening
    }

    val disconnectedDefault = stringResource(R.string.status_checking)
    LaunchedEffect(Unit) {
        statusText = disconnectedDefault
        onCheckNodes { msg, ok ->
            statusText = msg
            statusOk = ok
        }
    }

    val scroll = rememberScrollState()
    Column(
        modifier = Modifier
            .fillMaxSize()
            .systemBarsPadding()
            .verticalScroll(scroll)
            .padding(horizontal = 18.dp, vertical = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = stringResource(R.string.app_name),
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            textAlign = TextAlign.Center
        )
        Text(
            text = stringResource(R.string.companion_subtitle),
            style = MaterialTheme.typography.bodySmall,
            color = Color(0xFF94A3B8),
            textAlign = TextAlign.Center
        )

        // Live Circular Watch Preview — Single Cosmic Avatar
        Box(
            modifier = Modifier
                .size(274.dp)
                .clip(CircleShape)
                .border(4.dp, Color(0xFF1E293B), CircleShape)
                .background(Color.Black)
                .clickable {
                    if (aodPreview) {
                        aodPreview = false
                    } else {
                        previewGestureIdx = (previewGestureIdx + 1) % 2
                        tapPulseAt = System.currentTimeMillis()
                    }
                },
            contentAlignment = Alignment.Center
        ) {
            if (!aodPreview) {
                AnimatedWebpPreview(
                    animResId = activeAvatarAnimRes,
                    fallbackResId = R.drawable.bg_thumbnail,
                    contentDescription = stringResource(R.string.app_name),
                    modifier = Modifier.fillMaxSize()
                )

                Canvas(modifier = Modifier.fillMaxSize()) {
                    if (showStepArc) {
                        drawArc(
                            color = Color(0x28FFFFFF),
                            startAngle = -90f,
                            sweepAngle = 360f,
                            useCenter = false,
                            topLeft = Offset(8.dp.toPx(), 8.dp.toPx()),
                            size = Size(size.width - 16.dp.toPx(), size.height - 16.dp.toPx()),
                            style = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round)
                        )
                        drawArc(
                            color = accent,
                            startAngle = -90f,
                            sweepAngle = 360f * stepPct,
                            useCenter = false,
                            topLeft = Offset(8.dp.toPx(), 8.dp.toPx()),
                            size = Size(size.width - 16.dp.toPx(), size.height - 16.dp.toPx()),
                            style = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round)
                        )
                    }
                    if (rippleAnim.value > 0f && rippleAnim.value < 1f) {
                        drawCircle(
                            color = accent.copy(alpha = (1f - rippleAnim.value) * 0.55f),
                            radius = size.minDimension * 0.5f * rippleAnim.value,
                            style = Stroke(width = 2.dp.toPx())
                        )
                    }
                }

                Box(modifier = Modifier.fillMaxSize()) {
                    Row(
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .padding(top = 24.dp),
                        horizontalArrangement = Arrangement.Center
                    ) {
                        PreviewPill("${batteryPercent}%", accent)
                    }

                    Text(
                        text = "${heartRate} BPM",
                        color = Color(0xFFF8FAFC),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(start = 18.dp)
                    )
                    Text(
                        text = "$stepCount",
                        color = Color(0xFFCBD5E1),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .padding(end = 18.dp)
                    )

                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .padding(bottom = 32.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(text = dateLabel, color = Color(0xFFE9D5FF), fontSize = 10.sp, fontWeight = FontWeight.Medium)
                        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                            Text(text = timeHmText, color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                            if (showSeconds) {
                                Text(text = timeSecText, color = accent, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(bottom = 4.dp))
                            }
                        }
                    }
                }
            } else {
                // Pure #000000 AMOLED AOD (with step arc, divider, and optional analog hour/minute hands)
                if (useLotusAod) {
                    Image(
                        painter = painterResource(R.drawable.avatar_lotus_meditation),
                        contentDescription = stringResource(R.string.action_use_lotus_aod),
                        modifier = Modifier.fillMaxSize().alpha(0.35f)
                    )
                }
                Canvas(modifier = Modifier.fillMaxSize()) {
                    if (showStepArc) {
                        val arcAlpha = if (aodStyle == 2) 0.16f else 0.32f
                        drawArc(
                            color = Color.White.copy(alpha = 0.08f),
                            startAngle = -90f,
                            sweepAngle = 360f,
                            useCenter = false,
                            topLeft = Offset(8.dp.toPx(), 8.dp.toPx()),
                            size = Size(size.width - 16.dp.toPx(), size.height - 16.dp.toPx()),
                            style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
                        )
                        drawArc(
                            color = accent.copy(alpha = arcAlpha),
                            startAngle = -90f,
                            sweepAngle = 360f * stepPct,
                            useCenter = false,
                            topLeft = Offset(8.dp.toPx(), 8.dp.toPx()),
                            size = Size(size.width - 16.dp.toPx(), size.height - 16.dp.toPx()),
                            style = Stroke(width = 2.dp.toPx(), cap = StrokeCap.Round)
                        )
                    }
                    when (aodStyle) {
                        0 -> {
                            drawCircle(Color(0x3DA855F7), radius = size.minDimension * 0.41f, style = Stroke(width = 1.dp.toPx()))
                            drawCircle(accent, radius = 16.dp.toPx(), center = Offset(size.width / 2f, size.height * 0.22f), style = Stroke(width = 1.2.dp.toPx()))
                        }
                        1 -> {
                            drawCircle(accent, radius = size.minDimension * 0.40f, style = Stroke(width = 1.2.dp.toPx()))
                            drawCircle(Color(0x59C084FC), radius = size.minDimension * 0.34f, style = Stroke(width = 1.dp.toPx()))
                        }
                        else -> {
                            drawLine(
                                color = accent.copy(alpha = 0.8f),
                                start = Offset(size.width / 2f - 28.dp.toPx(), size.height * 0.31f),
                                end = Offset(size.width / 2f + 28.dp.toPx(), size.height * 0.31f),
                                strokeWidth = 2.dp.toPx(),
                                cap = StrokeCap.Round
                            )
                        }
                    }
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(text = dateLabel, color = Color(0xFF94A3B8), fontSize = 11.sp, fontWeight = FontWeight.Medium)
                    Text(text = timeHmText, color = Color.White, fontSize = 44.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Connection Status Pill
        Text(
            text = statusText,
            color = if (statusOk) Color(0xFF34D399) else Color(0xFFFBBF24),
            fontSize = 12.sp,
            textAlign = TextAlign.Center
        )

        // Apenas as 4 opções realmente editáveis no Galaxy Wearable / relógio
        SectionCard(title = stringResource(R.string.section_customization)) {
            Text(stringResource(R.string.section_accent), color = Color(0xFF94A3B8), fontSize = 11.sp)
            (0..1).forEach { row ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    (0..1).forEach { col ->
                        val idx = row * 2 + col
                        val c = accents[idx]
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (idx == selectedAccent) c.copy(alpha = 0.22f) else Color(0xFF090D16))
                                .border(1.dp, if (idx == selectedAccent) c else Color(0xFF1E293B), RoundedCornerShape(10.dp))
                                .clickable { selectedAccent = idx }
                                .padding(horizontal = 10.dp, vertical = 8.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Box(modifier = Modifier.size(12.dp).clip(CircleShape).background(c))
                                Text(accentNames[idx], color = if (idx == selectedAccent) Color.White else Color(0xFFCBD5E1), fontSize = 11.sp, maxLines = 1)
                            }
                        }
                    }
                }
            }

            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                Text(stringResource(R.string.cfg_show_seconds), color = Color.White, fontSize = 13.sp)
                Switch(checked = showSeconds, onCheckedChange = { showSeconds = it })
            }
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                Text(stringResource(R.string.cfg_show_step_arc), color = Color.White, fontSize = 13.sp)
                Switch(checked = showStepArc, onCheckedChange = { showStepArc = it })
            }

            Text("Always-on Display (AOD AMOLED)", color = Color(0xFF94A3B8), fontSize = 11.sp)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                aodMeta.forEachIndexed { idx, (label, opr) ->
                    ChipOption(label = label, active = idx == aodStyle, accent = accent, modifier = Modifier.weight(1f), hint = opr) {
                        aodStyle = idx
                        aodPreview = true
                    }
                }
            }
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                Text(stringResource(R.string.label_aod_preview), color = Color.White, fontSize = 13.sp)
                Switch(checked = aodPreview, onCheckedChange = { aodPreview = it })
            }
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                Text(stringResource(R.string.action_use_lotus_aod), color = Color.White, fontSize = 13.sp)
                Switch(checked = useLotusAod, onCheckedChange = { useLotusAod = it; if (it) aodPreview = true })
            }
            Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                Text(stringResource(R.string.action_wake_screen), color = Color.White, fontSize = 13.sp)
                Switch(checked = !aodPreview, onCheckedChange = { wake -> aodPreview = !wake })
            }
            Text(
                text = stringResource(R.string.label_wff_customize_hint),
                color = Color(0xFFFBBF24),
                fontSize = 11.sp,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(10.dp))
                    .background(Color(0x22FBBF24))
                    .border(1.dp, Color(0x44FBBF24), RoundedCornerShape(10.dp))
                    .padding(10.dp)
            )
        }

        Button(
            onClick = { onOpenGalaxyWearable { msg, ok -> statusText = msg; statusOk = ok } },
            modifier = Modifier.fillMaxWidth(),
            colors = ButtonDefaults.buttonColors(containerColor = accent, contentColor = Color.Black)
        ) {
            Text(stringResource(R.string.btn_open_galaxy_wearable), fontWeight = FontWeight.SemiBold)
        }

        OutlinedButton(
            onClick = { onOpenWatchPlayStore { msg, ok -> statusText = msg; statusOk = ok } },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(stringResource(R.string.btn_open_watch_store), color = Color.White)
        }

        OutlinedButton(onClick = onOpenPrivacy, modifier = Modifier.fillMaxWidth()) {
            Text(stringResource(R.string.btn_privacy), color = Color(0xFF94A3B8))
        }

        Text(
            text = "$packageName · v1.1.10 (10018)",
            color = Color(0xFF64748B),
            fontSize = 11.sp
        )
        Spacer(modifier = Modifier.height(10.dp))
    }
}
