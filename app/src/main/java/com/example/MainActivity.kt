package com.example

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.ui.theme.MidnightNavy
import com.example.ui.theme.MyApplicationTheme
import java.io.ByteArrayInputStream
import java.io.IOException
import java.io.InputStream

private const val VIRTUAL_HOST = "appassets.androidplatform.net"
private const val ENTRY_URL = "https://$VIRTUAL_HOST/index.html"
private const val ASSET_ROOT = "garden"

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.BLACK),
            navigationBarStyle = SystemBarStyle.dark(Color.BLACK),
        )
        setContent {
            MyApplicationTheme {
                GardenHostScreen(onExit = { finish() })
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun GardenHostScreen(onExit: () -> Unit) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val density = LocalDensity.current
    val layoutDirection = LocalLayoutDirection.current
    val safeDrawing = WindowInsets.safeDrawing

    val topDp = with(density) { safeDrawing.getTop(density).toDp().value }
    val rightDp = with(density) { safeDrawing.getRight(density, layoutDirection).toDp().value }
    val bottomDp = with(density) { safeDrawing.getBottom(density).toDp().value }
    val leftDp = with(density) { safeDrawing.getLeft(density, layoutDirection).toDp().value }

    val webView = remember(context) {
        WebView(context).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
            )
            setBackgroundColor(Color.BLACK)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = false
                allowFileAccess = false
                allowContentAccess = false
                cacheMode = WebSettings.LOAD_DEFAULT
                mediaPlaybackRequiresUserGesture = true
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                useWideViewPort = true
                loadWithOverviewMode = true
                textZoom = 100
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            }

            webViewClient = LocalGardenWebViewClient(
                context = context.applicationContext,
                onPageReady = { view ->
                    pushSafeInsets(view, topDp, rightDp, bottomDp, leftDp)
                },
            )

            loadUrl(ENTRY_URL)
        }
    }

    LaunchedEffect(topDp, rightDp, bottomDp, leftDp) {
        pushSafeInsets(webView, topDp, rightDp, bottomDp, leftDp)
    }

    DisposableEffect(lifecycleOwner, webView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> {
                    webView.evaluateJavascript("window.GardenApp && window.GardenApp.onHostPause && window.GardenApp.onHostPause();", null)
                    webView.onPause()
                }
                Lifecycle.Event.ON_RESUME -> {
                    webView.onResume()
                    webView.evaluateJavascript("window.GardenApp && window.GardenApp.onHostResume && window.GardenApp.onHostResume();", null)
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            webView.stopLoading()
            webView.destroy()
        }
    }

    BackHandler {
        webView.evaluateJavascript(
            "(function(){ return window.GardenApp && window.GardenApp.handleBack ? window.GardenApp.handleBack() : false; })()",
        ) { result ->
            if (result != "true") {
                onExit()
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(androidx.compose.ui.graphics.Color.Black),
    ) {
        AndroidView(
            factory = { webView },
            modifier = Modifier
                .fillMaxSize()
                .testTag("garden_webview"),
        )
    }
}

private fun pushSafeInsets(
    webView: WebView,
    topDp: Float,
    rightDp: Float,
    bottomDp: Float,
    leftDp: Float,
) {
    val script =
        "window.GardenApp && window.GardenApp.setInsets && window.GardenApp.setInsets($topDp, $rightDp, $bottomDp, $leftDp);"
    webView.post {
        webView.evaluateJavascript(script, null)
    }
}

private class LocalGardenWebViewClient(
    private val context: Context,
    private val onPageReady: (WebView) -> Unit,
) : WebViewClient() {

    private val audioCache = HashMap<String, ByteArray>()
    private var crashRecovered = false

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        return request.url.host != VIRTUAL_HOST
    }

    override fun onPageFinished(view: WebView, url: String?) {
        super.onPageFinished(view, url)
        onPageReady(view)
    }

    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
        if (!detail.didCrash()) return true
        if (!crashRecovered) {
            crashRecovered = true
            view.post { view.loadUrl(ENTRY_URL) }
        }
        return true
    }

    override fun shouldInterceptRequest(
        view: WebView,
        request: WebResourceRequest,
    ): WebResourceResponse? {
        val uri = request.url ?: return null
        if (uri.host != VIRTUAL_HOST) {
            return WebResourceResponse(
                "text/plain",
                "UTF-8",
                403,
                "Forbidden",
                emptyMap(),
                ByteArrayInputStream(ByteArray(0)),
            )
        }

        val safePath = sanitizeAssetPath(uri) ?: return notFound()
        val fullAssetPath = "$ASSET_ROOT/$safePath"
        val mimeType = mimeTypeFor(safePath)

        return try {
            val rangeHeader = request.requestHeaders["Range"] ?: request.requestHeaders["range"]
            if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
                serveRangeAsset(fullAssetPath, mimeType, rangeHeader)
            } else {
                val stream = context.assets.open(fullAssetPath)
                val headers = buildMap {
                    put("Accept-Ranges", "bytes")
                    put("Cache-Control", if (mimeType == "text/html") "no-cache" else "private, max-age=3600")
                    if (mimeType.startsWith("font/") || mimeType == "text/javascript") {
                        put("Access-Control-Allow-Origin", "https://$VIRTUAL_HOST")
                    }
                }
                WebResourceResponse(
                    mimeType,
                    if (isTextMime(mimeType)) "UTF-8" else null,
                    200,
                    "OK",
                    headers,
                    stream,
                )
            }
        } catch (_: IOException) {
            notFound()
        }
    }

    private fun loadAssetBytesCached(assetPath: String, mimeType: String): ByteArray {
        if (!mimeType.startsWith("audio/")) {
            return context.assets.open(assetPath).use(InputStream::readBytes)
        }
        synchronized(audioCache) {
            audioCache[assetPath]?.let { return it }
            val loaded = context.assets.open(assetPath).use(InputStream::readBytes)
            audioCache[assetPath] = loaded
            return loaded
        }
    }

    private fun serveRangeAsset(
        assetPath: String,
        mimeType: String,
        rangeHeader: String,
    ): WebResourceResponse {
        val bytes = loadAssetBytesCached(assetPath, mimeType)
        val total = bytes.size
        if (total == 0) {
            return WebResourceResponse(
                mimeType,
                null,
                416,
                "Range Not Satisfiable",
                mapOf("Content-Range" to "bytes */0"),
                ByteArrayInputStream(ByteArray(0)),
            )
        }

        val spec = rangeHeader.removePrefix("bytes=").substringBefore(",").trim()
        val parts = spec.split("-", limit = 2)
        val startPart = parts.getOrNull(0).orEmpty()
        val endPart = parts.getOrNull(1).orEmpty()

        val (start, end) = if (startPart.isEmpty() && endPart.isNotEmpty()) {
            // Suffix byte range: bytes=-N
            val suffixLen = endPart.toIntOrNull()?.coerceAtLeast(0) ?: 0
            val s = (total - suffixLen).coerceAtLeast(0)
            s to (total - 1)
        } else {
            val s = startPart.toIntOrNull() ?: 0
            val e = if (endPart.isEmpty()) total - 1 else (endPart.toIntOrNull() ?: (total - 1))
            s to e.coerceAtMost(total - 1)
        }

        if (start < 0 || start >= total || end < start) {
            return WebResourceResponse(
                mimeType,
                null,
                416,
                "Range Not Satisfiable",
                mapOf("Content-Range" to "bytes */$total"),
                ByteArrayInputStream(ByteArray(0)),
            )
        }

        val sliceLen = end - start + 1
        val headers = mapOf(
            "Accept-Ranges" to "bytes",
            "Content-Range" to "bytes $start-$end/$total",
            "Content-Length" to sliceLen.toString(),
            "Cache-Control" to "private, max-age=3600",
        )
        return WebResourceResponse(
            mimeType,
            null,
            206,
            "Partial Content",
            headers,
            ByteArrayInputStream(bytes, start, sliceLen),
        )
    }

    private fun sanitizeAssetPath(uri: Uri): String? {
        val raw = uri.path.orEmpty().trimStart('/').ifEmpty { "index.html" }
        val segments = raw.split("/")
        if (segments.any { it.isEmpty() || it == "." || it == ".." || it.contains("\\") }) {
            return null
        }
        return segments.joinToString("/")
    }

    private fun mimeTypeFor(path: String): String {
        val ext = path.substringAfterLast('.', "").lowercase()
        return when (ext) {
            "html", "htm" -> "text/html"
            "css" -> "text/css"
            "js", "mjs" -> "text/javascript"
            "json" -> "application/json"
            "jpg", "jpeg" -> "image/jpeg"
            "png" -> "image/png"
            "webp" -> "image/webp"
            "svg" -> "image/svg+xml"
            "ttf" -> "font/ttf"
            "woff2" -> "font/woff2"
            "wav" -> "audio/wav"
            "mp3" -> "audio/mpeg"
            "ogg" -> "audio/ogg"
            else -> "application/octet-stream"
        }
    }

    private fun isTextMime(mime: String): Boolean =
        mime.startsWith("text/") || mime == "application/json" || mime == "image/svg+xml"

    private fun notFound(): WebResourceResponse =
        WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
}
