package com.watchstudio.gw7.dynamic.phone

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.wear.remote.interactions.RemoteActivityHelper
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import kotlinx.coroutines.delay
import java.util.concurrent.Executors
import kotlin.math.cos
import kotlin.math.sin

private const val LOG_TAG = "NebulaSync"
private const val DATA_LAYER_PATH = "/watchface/config"

private val AmoledFallbackScheme = darkColorScheme(
    primary = Color(0xFF38BDF8),
    secondary = Color(0xFFFB7185),
    tertiary = Color(0xFFFBBF24),
    background = Color(0xFF000000),
    surface = Color(0xFF0B0F17),
    onPrimary = Color(0xFF020617),
    onBackground = Color(0xFFF8FAFC),
    onSurface = Color(0xFFF8FAFC),
)

private val AccentOptions = listOf(
    "Orbital" to Color(0xFF38BDF8),
    "Vital" to Color(0xFF34D399),
    "Amber" to Color(0xFFFBBF24),
    "Ruby" to Color(0xFFFB7185),
)

class MainActivity : ComponentActivity() {

    private val executor = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val prefs = getSharedPreferences("nebula_local_prefs", Context.MODE_PRIVATE)
        val daysLocal = computeLocalDaysSinceFirstOpen(prefs)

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
                    color = MaterialTheme.colorScheme.background,
                ) {
                    CompanionScreen(
                        initialModel = prefs.getInt("watch_model", 0).coerceIn(0, 2),
                        initialAccent = prefs.getInt("accent_color", 0).coerceIn(0, 3),
                        initialSweepHz = prefs.getInt("sweep_hz", 15).let { if (it == 1) 1 else 15 },
                        daysLocal = daysLocal,
                        onSaveLocal = { model, accent, sweepHz ->
                            prefs.edit()
                                .putInt("watch_model", model)
                                .putInt("accent_color", accent)
                                .putInt("sweep_hz", sweepHz)
                                .apply()
                        },
                        onCheckNode = { onResult -> queryConnectedWatch(onResult) },
                        onSyncDataLayer = { model, accent, sweepHz, onResult ->
                            syncConfigViaDataClient(model, accent, sweepHz, onResult)
                        },
                        onInstallWatch = { onFeedback -> openWatchPlayStore(onFeedback) },
                        onOpenUrl = { url -> openUrl(url) },
                        onOpenSupport = { watchName -> openSupportEmail(watchName) },
                    )
                }
            }
        }
    }

    private fun queryConnectedWatch(onResult: (String?) -> Unit) {
        Wearable.getNodeClient(this).connectedNodes
            .addOnSuccessListener { nodes ->
                val watch = nodes.firstOrNull()
                if (watch != null) {
                    Log.i(LOG_TAG, "NodeClient connected: id=${watch.id} name=${watch.displayName} nearby=${watch.isNearby}")
                    onResult(watch.displayName)
                } else {
                    Log.w(LOG_TAG, "NodeClient returned 0 connected Wear OS nodes.")
                    onResult(null)
                }
            }
            .addOnFailureListener { err ->
                Log.e(LOG_TAG, "NodeClient failure: ${err.message}", err)
                onResult(null)
            }
    }

    private fun syncConfigViaDataClient(
        watchModel: Int,
        accentColor: Int,
        sweepFrequency: Int,
        onResult: (Boolean, String) -> Unit,
    ) {
        Wearable.getNodeClient(this).connectedNodes
            .addOnSuccessListener { nodes ->
                val watch = nodes.firstOrNull()
                if (watch == null) {
                    Log.w(LOG_TAG, "DataClient aborted: no active Galaxy Watch / Wear OS node.")
                    onResult(false, "No active watch connected in Galaxy Wearable. Pair and reconnect first.")
                    return@addOnSuccessListener
                }

                val timestamp = System.currentTimeMillis()
                val req = PutDataMapRequest.create(DATA_LAYER_PATH).apply {
                    dataMap.putInt("watch_model", watchModel)
                    dataMap.putInt("accent_color", accentColor)
                    dataMap.putInt("sweep_frequency", sweepFrequency)
                    dataMap.putLong("timestamp", timestamp)
                }.asPutDataRequest().setUrgent()

                Wearable.getDataClient(this).putDataItem(req)
                    .addOnSuccessListener { item ->
                        Log.i(
                            LOG_TAG,
                            "DataClient setUrgent() ok uri=${item.uri} node=${watch.displayName} model=$watchModel accent=$accentColor sweep=$sweepFrequency ts=$timestamp"
                        )
                        onResult(
                            true,
                            "Sent urgently to ${watch.displayName} (DataLayer). Note: WFF v2 watch faces apply colors natively inside One UI Watch > Customize."
                        )
                    }
                    .addOnFailureListener { err ->
                        Log.e(LOG_TAG, "DataClient putDataItem failed: ${err.message}", err)
                        onResult(false, "DataClient error: ${err.message ?: "unknown"} (check adb logcat -s NebulaSync)")
                    }
            }
            .addOnFailureListener { err ->
                Log.e(LOG_TAG, "NodeClient check before DataClient failed: ${err.message}", err)
                onResult(false, "Connection check failed: ${err.message ?: "unknown"}")
            }
    }

    private fun openWatchPlayStore(onFeedback: (String) -> Unit) {
        val helper = RemoteActivityHelper(this, executor)
        val intent = Intent(Intent.ACTION_VIEW)
            .addCategory(Intent.CATEGORY_BROWSABLE)
            .setData(Uri.parse("market://details?id=com.watchstudio.gw7.dynamic"))

        runCatching {
            val future = helper.startRemoteActivity(intent)
            future.addListener({
                if (isFinishing || isDestroyed) return@addListener
                try {
                    future.get()
                    Log.i(LOG_TAG, "RemoteActivityHelper opened Play Store on watch.")
                    onFeedback(getString(R.string.msg_watch_opened))
                } catch (err: Exception) {
                    Log.e(LOG_TAG, "RemoteActivityHelper failed: ${err.message}", err)
                    onFeedback(getString(R.string.msg_watch_fallback))
                }
            }, ContextCompat.getMainExecutor(this))
        }.onFailure { err ->
            Log.e(LOG_TAG, "RemoteActivityHelper threw: ${err.message}", err)
            if (!isFinishing && !isDestroyed) {
                onFeedback(getString(R.string.msg_watch_fallback))
            }
        }
    }

    private fun computeLocalDaysSinceFirstOpen(prefs: android.content.SharedPreferences): Long {
        val now = System.currentTimeMillis()
        val firstOpen = prefs.getLong("first_open_ms", 0L)
        if (firstOpen == 0L) {
            prefs.edit().putLong("first_open_ms", now).apply()
            return 1L
        }
        return ((now - firstOpen) / 86_400_000L).coerceAtLeast(0L) + 1L
    }

    private fun openUrl(url: String) {
        runCatching { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
            .onFailure { Log.e(LOG_TAG, "openUrl failed for $url: ${it.message}") }
    }

    private fun openSupportEmail(watchName: String?) {
        val watchLabel = watchName ?: "Not connected"
        val intent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:andersonsantosilva1292@gmail.com")
            putExtra(
                Intent.EXTRA_SUBJECT,
                "Nebula Pulse Support (v1.1.1 | Watch: $watchLabel)"
            )
        }
        runCatching { startActivity(intent) }
            .onFailure { Log.e(LOG_TAG, "openSupportEmail failed: ${it.message}") }
    }

    override fun onDestroy() {
        executor.shutdown()
        super.onDestroy()
    }
}

@Composable
private fun CompanionScreen(
    initialModel: Int,
    initialAccent: Int,
    initialSweepHz: Int,
    daysLocal: Long,
    onSaveLocal: (Int, Int, Int) -> Unit,
    onCheckNode: ((String?) -> Unit) -> Unit,
    onSyncDataLayer: (Int, Int, Int, (Boolean, String) -> Unit) -> Unit,
    onInstallWatch: ((String) -> Unit) -> Unit,
    onOpenUrl: (String) -> Unit,
    onOpenSupport: (String?) -> Unit,
) {
    var selectedModel by remember { mutableIntStateOf(initialModel) }
    var selectedAccent by remember { mutableIntStateOf(initialAccent) }
    var sweepHz by remember { mutableIntStateOf(initialSweepHz) }
    var watchName by remember { mutableStateOf<String?>(null) }
    var statusChecked by remember { mutableStateOf(false) }
    var syncMessage by remember { mutableStateOf<String?>(null) }
    var installFeedback by remember { mutableStateOf<String?>(null) }
    var tickMs by remember { mutableLongStateOf(System.currentTimeMillis()) }

    val accentColor = AccentOptions[selectedAccent].second
    val modelRes = when (selectedModel) {
        1 -> R.drawable.preview_sorceress
        2 -> R.drawable.preview_arcane
        else -> R.drawable.preview_weather
    }
    val modelDescRes = when (selectedModel) {
        1 -> R.string.face_sorceress_desc
        2 -> R.string.face_arcane_desc
        else -> R.string.face_weather_desc
    }

    LaunchedEffect(Unit) {
        onCheckNode { name ->
            watchName = name
            statusChecked = true
        }
    }

    LaunchedEffect(sweepHz) {
        val frameMs = if (sweepHz >= 15) 66L else 1000L
        while (true) {
            tickMs = System.currentTimeMillis()
            delay(frameMs)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .systemBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Text(
            text = stringResource(R.string.app_name),
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = Color(0xFFF8FAFC),
        )
        Text(
            text = stringResource(R.string.hero_subtitle),
            style = MaterialTheme.typography.bodySmall,
            color = Color(0xFF94A3B8),
        )

        // Connection Status + 1-Tap Watch Install
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF111827)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = when {
                        !statusChecked -> stringResource(R.string.watch_status_checking)
                        watchName != null -> stringResource(R.string.watch_status_connected, watchName!!)
                        else -> stringResource(R.string.watch_status_none)
                    },
                    color = if (watchName != null) Color(0xFF34D399) else Color(0xFFFBBF24),
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp,
                )
                Button(
                    onClick = { onInstallWatch { msg -> installFeedback = msg } },
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = accentColor),
                ) {
                    Text(
                        text = stringResource(R.string.btn_install_watch),
                        color = Color(0xFF020617),
                        fontWeight = FontWeight.Bold,
                    )
                }
                if (installFeedback != null) {
                    Text(
                        text = installFeedback!!,
                        fontSize = 12.sp,
                        color = Color(0xFFCBD5E1),
                    )
                }
            }
        }

        // Live Circular Watch Preview (with sweeping second hand)
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF111827)),
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Text(
                    text = stringResource(R.string.section_preview),
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFF8FAFC),
                    modifier = Modifier.fillMaxWidth(),
                )
                Box(
                    modifier = Modifier
                        .size(220.dp)
                        .clip(CircleShape)
                        .border(3.dp, accentColor, CircleShape)
                        .background(Color.Black),
                    contentAlignment = Alignment.Center,
                ) {
                    Image(
                        painter = painterResource(modelRes),
                        contentDescription = stringResource(R.string.section_preview),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize().clip(CircleShape),
                    )
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val cx = size.width / 2f
                        val cy = size.height / 2f
                        val radius = size.minDimension / 2f
                        drawCircle(
                            color = accentColor.copy(alpha = 0.7f),
                            radius = radius - 6f,
                            style = Stroke(width = 4f),
                        )
                        val secFloat = (tickMs % 60_000L) / 1000f
                        val effectiveSec = if (sweepHz >= 15) secFloat else secFloat.toInt().toFloat()
                        val angleRad = Math.toRadians((effectiveSec * 6f - 90f).toDouble())
                        val endX = cx + cos(angleRad).toFloat() * (radius - 18f)
                        val endY = cy + sin(angleRad).toFloat() * (radius - 18f)
                        drawLine(
                            color = accentColor,
                            start = Offset(cx, cy),
                            end = Offset(endX, endY),
                            strokeWidth = 4f,
                            cap = StrokeCap.Round,
                        )
                        drawCircle(color = accentColor, radius = 6f, center = Offset(cx, cy))
                    }
                }
                Text(
                    text = stringResource(modelDescRes),
                    fontSize = 12.sp,
                    color = Color(0xFF94A3B8),
                    textAlign = TextAlign.Center,
                )
            }
        }

        // Dynamic Customization Controls + DataClient Sync
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF111827)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "Style & Data Layer Sync",
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFF8FAFC),
                )
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    FilterChip(
                        selected = selectedModel == 0,
                        onClick = {
                            selectedModel = 0
                            onSaveLocal(0, selectedAccent, sweepHz)
                        },
                        label = { Text(stringResource(R.string.face_weather), fontSize = 12.sp) },
                    )
                    FilterChip(
                        selected = selectedModel == 1,
                        onClick = {
                            selectedModel = 1
                            onSaveLocal(1, selectedAccent, sweepHz)
                        },
                        label = { Text(stringResource(R.string.face_sorceress), fontSize = 12.sp) },
                    )
                    FilterChip(
                        selected = selectedModel == 2,
                        onClick = {
                            selectedModel = 2
                            onSaveLocal(2, selectedAccent, sweepHz)
                        },
                        label = { Text(stringResource(R.string.face_arcane), fontSize = 12.sp) },
                    )
                }

                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    AccentOptions.forEachIndexed { idx, (_, color) ->
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(CircleShape)
                                .background(color)
                                .border(
                                    width = if (selectedAccent == idx) 3.dp else 1.dp,
                                    color = if (selectedAccent == idx) Color.White else Color(0xFF334155),
                                    shape = CircleShape,
                                )
                                .clickable {
                                    selectedAccent = idx
                                    onSaveLocal(selectedModel, idx, sweepHz)
                                },
                        )
                    }
                    Spacer(Modifier.width(4.dp))
                    FilterChip(
                        selected = sweepHz == 15,
                        onClick = {
                            sweepHz = if (sweepHz == 15) 1 else 15
                            onSaveLocal(selectedModel, selectedAccent, sweepHz)
                        },
                        label = { Text(if (sweepHz == 15) "15 Hz Sweep" else "1 Hz Tick", fontSize = 11.sp) },
                    )
                }

                Button(
                    onClick = {
                        onSaveLocal(selectedModel, selectedAccent, sweepHz)
                        onSyncDataLayer(selectedModel, selectedAccent, sweepHz) { _, msg ->
                            syncMessage = msg
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(46.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF1E293B)),
                ) {
                    Text("Sync to Watch (DataClient setUrgent)", color = Color(0xFFF8FAFC))
                }
                if (syncMessage != null) {
                    Text(
                        text = syncMessage!!,
                        fontSize = 11.sp,
                        color = Color(0xFFCBD5E1),
                    )
                }
            }
        }

        // Native WFF v2 Customize Guide + Version / FAQ
        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFF111827)),
        ) {
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text(
                    text = stringResource(R.string.section_customize),
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFFF8FAFC),
                )
                Text(
                    text = stringResource(R.string.customize_body),
                    fontSize = 12.sp,
                    color = Color(0xFF94A3B8),
                )
                HorizontalDivider(color = Color(0xFF1E293B))
                Text(
                    text = stringResource(R.string.release_info, daysLocal),
                    fontFamily = FontFamily.Monospace,
                    fontSize = 12.sp,
                    color = Color(0xFFCBD5E1),
                )
                Text(
                    text = stringResource(R.string.faq_body),
                    fontSize = 12.sp,
                    color = Color(0xFF94A3B8),
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            OutlinedButton(
                onClick = { onOpenUrl("https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html") },
                modifier = Modifier.weight(1f),
            ) {
                Text(stringResource(R.string.btn_privacy), fontSize = 11.sp)
            }
            OutlinedButton(
                onClick = { onOpenSupport(watchName) },
                modifier = Modifier.weight(1f),
            ) {
                Text(stringResource(R.string.btn_support), fontSize = 11.sp)
            }
        }

        TextButton(
            onClick = { onOpenUrl("https://play.google.com/store/apps/details?id=com.watchstudio.gw7.dynamic") },
            modifier = Modifier.fillMaxWidth(),
        ) {
            Text(stringResource(R.string.btn_rate), color = accentColor)
        }

        Text(
            text = stringResource(R.string.footer_dev),
            fontSize = 11.sp,
            color = Color(0xFF64748B),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
        )
    }
}
