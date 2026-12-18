package com.watchstudio.gw7.dynamic.phone

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.widget.ImageView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.wear.remote.interactions.RemoteActivityHelper
import com.google.android.gms.wearable.Wearable
import com.google.android.material.button.MaterialButton
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private var lastWatchName: String? = null
    private lateinit var txtWatchStatus: TextView
    private lateinit var txtInstallFeedback: TextView
    private val executor = Executors.newSingleThreadExecutor()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val rootScroll = findViewById<View>(R.id.rootScrollView)
        ViewCompat.setOnApplyWindowInsetsListener(rootScroll) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        txtWatchStatus = findViewById(R.id.txtWatchStatus)
        txtInstallFeedback = findViewById(R.id.txtInstallFeedback)

        val imgPreview = findViewById<ImageView>(R.id.imgPreviewFace)
        val txtFaceDesc = findViewById<TextView>(R.id.txtFaceDesc)

        findViewById<MaterialButton>(R.id.btnFaceWeather).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_weather)
            txtFaceDesc.setText(R.string.face_weather_desc)
        }
        findViewById<MaterialButton>(R.id.btnFaceSorceress).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_sorceress)
            txtFaceDesc.setText(R.string.face_sorceress_desc)
        }
        findViewById<MaterialButton>(R.id.btnFaceArcane).setOnClickListener {
            imgPreview.setImageResource(R.drawable.preview_arcane)
            txtFaceDesc.setText(R.string.face_arcane_desc)
        }

        findViewById<MaterialButton>(R.id.btnInstallWatch).setOnClickListener {
            openWatchPlayStore()
        }

        findViewById<MaterialButton>(R.id.btnPrivacy).setOnClickListener {
            openUrl("https://andersonsilva1292.github.io/Smartwatch-galaxy-/privacy.html")
        }

        findViewById<MaterialButton>(R.id.btnRate).setOnClickListener {
            openUrl("https://play.google.com/store/apps/details?id=com.watchstudio.gw7.dynamic")
        }

        findViewById<MaterialButton>(R.id.btnSupport).setOnClickListener {
            val watchLabel = lastWatchName ?: "Not connected"
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:andersonsantosilva1292@gmail.com")
                putExtra(
                    Intent.EXTRA_SUBJECT,
                    "Nebula Pulse Support (v1.1.1 | Watch: $watchLabel)"
                )
            }
            runCatching { startActivity(intent) }
        }

        val daysLocal = computeLocalDaysSinceFirstOpen()
        findViewById<TextView>(R.id.txtReleaseInfo).text =
            getString(R.string.release_info, daysLocal)
    }

    override fun onResume() {
        super.onResume()
        refreshConnectedWatch()
    }

    private fun refreshConnectedWatch() {
        txtWatchStatus.setText(R.string.watch_status_checking)
        Wearable.getNodeClient(this).connectedNodes
            .addOnSuccessListener { nodes ->
                val watch = nodes.firstOrNull()
                if (watch != null) {
                    lastWatchName = watch.displayName
                    txtWatchStatus.text = getString(R.string.watch_status_connected, watch.displayName)
                } else {
                    lastWatchName = null
                    txtWatchStatus.setText(R.string.watch_status_none)
                }
            }
            .addOnFailureListener {
                lastWatchName = null
                txtWatchStatus.setText(R.string.watch_status_none)
            }
    }

    private fun openWatchPlayStore() {
        val helper = RemoteActivityHelper(this, executor)
        val intent = Intent(Intent.ACTION_VIEW)
            .addCategory(Intent.CATEGORY_BROWSABLE)
            .setData(Uri.parse("market://details?id=com.watchstudio.gw7.dynamic"))

        txtInstallFeedback.visibility = View.VISIBLE
        txtInstallFeedback.setText(R.string.msg_watch_opened)

        runCatching {
            val future = helper.startRemoteActivity(intent)
            future.addListener({
                if (isFinishing || isDestroyed) return@addListener
                try {
                    future.get()
                } catch (_: Exception) {
                    txtInstallFeedback.setText(R.string.msg_watch_fallback)
                }
            }, ContextCompat.getMainExecutor(this))
        }.onFailure {
            if (!isFinishing && !isDestroyed) {
                txtInstallFeedback.setText(R.string.msg_watch_fallback)
            }
        }
    }

    private fun computeLocalDaysSinceFirstOpen(): Long {
        val prefs = getSharedPreferences("nebula_local_prefs", Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()
        val firstOpen = prefs.getLong("first_open_ms", 0L)
        if (firstOpen == 0L) {
            prefs.edit().putLong("first_open_ms", now).apply()
            return 1L
        }
        return ((now - firstOpen) / 86_400_000L).coerceAtLeast(0L) + 1L
    }

    private fun openUrl(url: String) {
        runCatching {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        }
    }

    override fun onDestroy() {
        executor.shutdown()
        super.onDestroy()
    }
}
