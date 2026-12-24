import JSZip from 'jszip';
import { EffectInstance, StoryPreset, StudioSettings } from '../studio/types';

export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown' | 'properties';
  description: string;
  content: string;
}

function escapeKotlinString(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ');
}

function toKotlinColorHex(hex: string): string {
  const clean = hex.replace('#', '').toUpperCase();
  return clean.length === 6 ? `0xFF${clean}` : '0xFF00E5FF';
}

function mapCategoryEnum(cat: EffectInstance['category']): string {
  switch (cat) {
    case 'neon':
      return 'EffectCategory.NEON';
    case 'espacial':
      return 'EffectCategory.ESPACIAL';
    case 'impacto':
      return 'EffectCategory.IMPACTO';
    case 'ruptura':
      return 'EffectCategory.RUPTURA';
  }
}

function mapRampEnum(ramp: StudioSettings['globalTimeControl']['ramp']): string {
  switch (ramp) {
    case 'slow_en_pico':
      return 'TimeRampMode.SLOW_EN_PICO';
    case 'aceleracion':
      return 'TimeRampMode.ACELERACION';
    case 'bullet_time':
      return 'TimeRampMode.BULLET_TIME';
    case 'ida_y_vuelta':
      return 'TimeRampMode.IDA_Y_VUELTA';
    case 'constante':
    default:
      return 'TimeRampMode.CONSTANTE';
  }
}

/**
 * Genera todos los archivos fuente de un proyecto Android Studio (1 módulo, 1 Activity)
 * en Kotlin, Jetpack Compose, Material 3 y AndroidX Media3 (1.11.2), API 26 a Android 17 (API 37).
 */
export function generateAndroidProjectFiles(
  story: StoryPreset,
  globalEffects: EffectInstance[],
  settings: StudioSettings,
): AndroidProjectFile[] {
  const effectsInitBlock =
    globalEffects.length > 0
      ? globalEffects
          .map(
            (fx, idx) => `        EffectLayer(
            id = "${escapeKotlinString(fx.id || `fx_${idx}`)}",
            type = "${escapeKotlinString(fx.type)}",
            name = "${escapeKotlinString(fx.name)}",
            category = ${mapCategoryEnum(fx.category)},
            enabled = ${fx.enabled},
            intensity = ${fx.params.intensity.toFixed(2)}f,
            speed = ${fx.params.speed.toFixed(2)}f,
            thickness = ${fx.params.thickness.toFixed(2)}f,
            primaryColorHex = ${toKotlinColorHex(fx.params.primaryColor)},
            secondaryColorHex = ${toKotlinColorHex(fx.params.secondaryColor)},
            beatSync = ${fx.params.beatSync},
            impactText = "${escapeKotlinString(fx.params.text)}",
            showBubble = ${fx.params.showBubble}
        )`,
          )
          .join(',\n')
      : `        EffectLayer(
            id = "fx_neon_default",
            type = "neon_trazo",
            name = "Trazo neón eléctrico",
            category = EffectCategory.NEON,
            enabled = true,
            intensity = 0.82f,
            speed = 1.3f,
            thickness = 1.1f,
            primaryColorHex = 0xFF00E5FF,
            secondaryColorHex = 0xFFFF007F,
            beatSync = true
        )`;

  const exportResEnum = settings.exportResolution === '2k' ? 'ExportResolution.RES_2K' : 'ExportResolution.RES_1080P';
  const exportFpsInt = settings.exportFps === 60 ? 60 : 30;
  const speedFloat = settings.globalTimeControl.speed.toFixed(2);

  return [
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Configuración raíz del proyecto de un solo módulo (:app)',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "EstudioCortos"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      description: 'Plugins de nivel raíz (Android Gradle Plugin, Kotlin y Compose Compiler)',
      content: `plugins {
    id("com.android.application") version "8.9.1" apply false
    id("org.jetbrains.kotlin.android") version "2.1.20" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.20" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      description: 'Propiedades de memoria y AndroidX',
      content: `org.gradle.jvmargs=-Xmx3072m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      description: 'Módulo único :app · API 26 a Android 17 (API 37) · Compose BOM 2026.01.01 · Media3 1.11.2',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.estudiocortos.app"
    compileSdk = 37

    defaultConfig {
        applicationId = "com.estudiocortos.app"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"

        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2026.01.01")
    implementation(composeBom)
    androidTestImplementation(composeBom)

    // Core AndroidX y ciclo de vida
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.10.1")

    // Jetpack Compose + Material 3 (sin XML)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    debugImplementation("androidx.compose.ui:ui-tooling")

    // Corrutinas
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-guava:1.9.0")

    // AndroidX Media3 (ExoPlayer + MediaSessionService + Compose UI)
    val media3Version = "1.11.2"
    implementation("androidx.media3:media3-exoplayer:$media3Version")
    implementation("androidx.media3:media3-session:$media3Version")
    implementation("androidx.media3:media3-ui:$media3Version")
    implementation("androidx.media3:media3-ui-compose:$media3Version")
}
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Permisos de almacenamiento adaptativos (API 26–37), MainActivity única y MediaSessionService',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Permisos de medios Android 13+ (API 33 hasta Android 17 / API 37) -->
    <uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

    <!-- Compatibilidad con Android 8.0–12 (API 26–32) -->
    <uses-permission
        android:name="android.permission.READ_EXTERNAL_STORAGE"
        android:maxSdkVersion="32" />

    <!-- Reproducción en segundo plano con MediaSessionService -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="true"
        android:label="Estudio Cortos"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Núcleo de reproducción persistente en segundo plano -->
        <service
            android:name=".media.PlaybackService"
            android:exported="true"
            android:foregroundServiceType="mediaPlayback">
            <intent-filter>
                <action android:name="androidx.media3.session.MediaSessionService" />
            </intent-filter>
        </service>
    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/model/StudioModels.kt',
      language: 'kotlin',
      description: 'Modelos de datos de efectos apilables, control temporal y configuración de exportación',
      content: `package com.estudiocortos.app.model

enum class StudioTab(val label: String) {
    ESTUDIO("Estudio"),
    EFECTOS("Efectos"),
    TIEMPO("Tiempo"),
    EXPORTAR("Exportar")
}

enum class EffectCategory(val label: String) {
    NEON("Neón"),
    ESPACIAL("Espacial 3D"),
    IMPACTO("Impacto"),
    RUPTURA("Ruptura")
}

enum class TimeRampMode(val label: String) {
    CONSTANTE("Constante"),
    SLOW_EN_PICO("Rampa lenta al centro"),
    ACELERACION("Aceleración progresiva"),
    BULLET_TIME("Bullet time (impacto)"),
    IDA_Y_VUELTA("Ida y vuelta (bucle)")
}

enum class ExportResolution(val label: String, val width: Int, val height: Int) {
    RES_1080P("1080p Full HD", 1080, 1920),
    RES_2K("2K Ultra", 1440, 2560)
}

data class EffectLayer(
    val id: String,
    val type: String,
    val name: String,
    val category: EffectCategory,
    val enabled: Boolean = true,
    val intensity: Float = 0.8f,
    val speed: Float = 1.2f,
    val thickness: Float = 1.0f,
    val primaryColorHex: Long = 0xFF00E5FF,
    val secondaryColorHex: Long = 0xFFFF007F,
    val beatSync: Boolean = true,
    val impactText: String = "",
    val showBubble: Boolean = false
)

data class TimeControlState(
    val speed: Float = ${speedFloat}f,
    val reverse: Boolean = ${settings.globalTimeControl.reverse},
    val ramp: TimeRampMode = ${mapRampEnum(settings.globalTimeControl.ramp)}
)

data class MediaItemUi(
    val uriString: String,
    val title: String,
    val isVideo: Boolean
)

data class StudioUiState(
    val projectTitle: String = "${escapeKotlinString(story.title)}",
    val hookText: String = "${escapeKotlinString(story.hookText)}",
    val bpm: Int = ${story.bpm},
    val activeTab: StudioTab = StudioTab.ESTUDIO,
    val hasMediaPermissions: Boolean = false,
    val isPlaying: Boolean = false,
    val currentPositionMs: Long = 0L,
    val durationMs: Long = ${Math.round(story.totalDuration * 1000)}L,
    val currentMedia: MediaItemUi? = null,
    val mediaQueue: List<MediaItemUi> = emptyList(),
    val effects: List<EffectLayer> = defaultEffects(),
    val timeControl: TimeControlState = TimeControlState(),
    val exportResolution: ExportResolution = ${exportResEnum},
    val exportFps: Int = ${exportFpsInt},
    val includeAudio: Boolean = ${settings.audioEnabled},
    val statusMessage: String? = null,
    val errorMessage: String? = null
)

fun defaultEffects(): List<EffectLayer> = listOf(
${effectsInitBlock}
)

fun effectCatalog(): List<EffectLayer> = listOf(
    EffectLayer("cat_neon", "neon_trazo", "Trazo neón eléctrico", EffectCategory.NEON, true, 0.82f, 1.3f, 1.1f),
    EffectLayer("cat_portal", "portal_energia", "Portal de grieta neón", EffectCategory.NEON, true, 0.78f, 1.0f, 1.2f, 0xFFFF007F, 0xFF00E5FF),
    EffectLayer("cat_collage", "collage_2x2", "Collage 2×2 dinámico", EffectCategory.ESPACIAL, true, 0.9f, 1.0f, 0.9f, impactText = "MIRA ESTO"),
    EffectLayer("cat_tiras", "tiras_horizontales", "Corte en 3 tiras", EffectCategory.ESPACIAL, true, 0.85f, 1.2f, 1.0f),
    EffectLayer("cat_tarjetas", "tarjetas_3d", "Tarjetas Polaroid 3D", EffectCategory.ESPACIAL, true, 0.88f, 1.1f, 1.0f, 0xFFFFFFFF, 0xFF00E5FF),
    EffectLayer("cat_tunel", "tunel_3d", "Túnel galería infinita", EffectCategory.ESPACIAL, true, 0.95f, 1.0f, 1.0f, impactText = "DESCÚBRELO"),
    EffectLayer("cat_glitch", "glitch_rgb", "Glitch RGB y scanlines", EffectCategory.IMPACTO, true, 0.72f, 1.5f, 1.0f),
    EffectLayer("cat_shake", "shake_ritmo", "Zoom y shake al beat", EffectCategory.IMPACTO, true, 0.75f, 1.2f, 1.0f),
    EffectLayer("cat_laser", "rayos_laser", "Rayos láser y bokeh", EffectCategory.IMPACTO, true, 0.78f, 1.15f, 1.0f),
    EffectLayer("cat_cristal", "cristal_roto", "Cristal roto", EffectCategory.RUPTURA, true, 0.8f, 1.0f, 1.0f, 0xFFD6F7FF, 0xFF00E5FF),
    EffectLayer("cat_desint", "desintegracion", "Desintegración energética", EffectCategory.RUPTURA, true, 0.82f, 1.2f, 1.1f),
    EffectLayer("cat_zoom", "zoom_blur", "Zoom-blur e impacto", EffectCategory.RUPTURA, true, 0.78f, 1.1f, 1.0f, 0xFFFFFFFF, 0xFFFF007F, true, "SIN LÍMITES", true)
)
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/ui/theme/StudioTheme.kt',
      language: 'kotlin',
      description: 'Sistema visual oscuro profundo (#0B0B0E / #14141A / #00E5FF / #FF007F)',
      content: `package com.estudiocortos.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val ObsidianBackground = Color(0xFF0B0B0E)
val CharcoalSurface = Color(0xFF14141A)
val RaisedSurface = Color(0xFF1B1B23)
val SubtleBorder = Color(0xFF262632)
val NeonCyan = Color(0xFF00E5FF)
val NeonMagenta = Color(0xFFFF007F)
val TextPrimary = Color(0xFFF2F4F8)
val TextSecondary = Color(0xFF9CA3AF)

private val StudioColorScheme = darkColorScheme(
    primary = NeonCyan,
    onPrimary = ObsidianBackground,
    secondary = NeonMagenta,
    onSecondary = Color.White,
    background = ObsidianBackground,
    onBackground = TextPrimary,
    surface = CharcoalSurface,
    onSurface = TextPrimary,
    surfaceVariant = RaisedSurface,
    onSurfaceVariant = TextSecondary,
    outline = SubtleBorder
)

private val StudioTypography = Typography(
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 20.sp,
        color = TextPrimary
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        color = TextPrimary
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        color = TextPrimary
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.Monospace,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        fontFeatureSettings = "tnum"
    )
)

@Composable
fun EstudioCortosTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = StudioColorScheme,
        typography = StudioTypography,
        content = content
    )
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/media/PlaybackService.kt',
      language: 'kotlin',
      description: 'Servicio AndroidX Media3 (ExoPlayer + MediaSessionService) para reproducción en segundo plano',
      content: `package com.estudiocortos.app.media

import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

/**
 * Núcleo de reproducción en segundo plano con AndroidX Media3.
 * Mantiene foco de audio, controles en notificación y PlaybackParameters para Slow Motion / Speed.
 */
class PlaybackService : MediaSessionService() {

    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()

        val audioAttributes = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MOVIE)
            .build()

        val player = ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .build()
            .apply {
                repeatMode = Player.REPEAT_MODE_ONE
            }

        mediaSession = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }

    override fun onDestroy() {
        mediaSession?.run {
            player.release()
            release()
            mediaSession = null
        }
        super.onDestroy()
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/ui/StudioViewModel.kt',
      language: 'kotlin',
      description: 'ViewModel con StateFlow conectado a MediaController (ExoPlayer) y controles de efectos/tiempo',
      content: `package com.estudiocortos.app.ui

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import com.estudiocortos.app.model.EffectLayer
import com.estudiocortos.app.model.ExportResolution
import com.estudiocortos.app.model.MediaItemUi
import com.estudiocortos.app.model.StudioTab
import com.estudiocortos.app.model.StudioUiState
import com.estudiocortos.app.model.TimeControlState
import com.estudiocortos.app.model.TimeRampMode
import com.estudiocortos.app.model.effectCatalog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.UUID

class StudioViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(StudioUiState())
    val uiState: StateFlow<StudioUiState> = _uiState.asStateFlow()

    private var controller: MediaController? = null

    private val playerListener = object : Player.Listener {
        override fun onIsPlayingChanged(isPlaying: Boolean) {
            _uiState.update { it.copy(isPlaying = isPlaying) }
        }

        override fun onPlayerError(error: PlaybackException) {
            _uiState.update {
                it.copy(errorMessage = "Error de reproducción Media3: \${error.message ?: "formato no compatible"}")
            }
        }
    }

    fun attachController(mediaController: MediaController) {
        controller?.removeListener(playerListener)
        controller = mediaController
        mediaController.addListener(playerListener)
        applySpeedToPlayer(_uiState.value.timeControl.speed)
        _uiState.update { it.copy(isPlaying = mediaController.isPlaying) }
    }

    fun detachController() {
        controller?.removeListener(playerListener)
        controller = null
    }

    fun setPermissionsGranted(granted: Boolean) {
        _uiState.update {
            it.copy(
                hasMediaPermissions = granted,
                errorMessage = if (granted) null else "Permiso de medios denegado. Actívalo para cargar tus archivos locales."
            )
        }
    }

    fun selectTab(tab: StudioTab) {
        _uiState.update { it.copy(activeTab = tab) }
    }

    fun updateHookText(text: String) {
        _uiState.update { it.copy(hookText = text) }
    }

    fun addLocalMedia(uri: Uri, title: String, isVideo: Boolean) {
        val item = MediaItemUi(uri.toString(), title, isVideo)
        _uiState.update {
            it.copy(
                currentMedia = item,
                mediaQueue = (it.mediaQueue + item).takeLast(8),
                statusMessage = "Cargado: $title",
                errorMessage = null
            )
        }
        controller?.run {
            setMediaItem(MediaItem.fromUri(uri))
            prepare()
            play()
        }
    }

    fun togglePlayPause() {
        val player = controller
        if (player == null) {
            _uiState.update { it.copy(isPlaying = !it.isPlaying) }
            return
        }
        if (player.isPlaying) {
            player.pause()
        } else {
            player.play()
        }
    }

    fun setTimeSpeed(speed: Float) {
        val clamped = speed.coerceIn(0.25f, 4f)
        _uiState.update {
            it.copy(timeControl = it.timeControl.copy(speed = clamped))
        }
        applySpeedToPlayer(clamped)
    }

    fun toggleReverse() {
        _uiState.update {
            it.copy(timeControl = it.timeControl.copy(reverse = !it.timeControl.reverse))
        }
    }

    fun setRampMode(ramp: TimeRampMode) {
        _uiState.update {
            it.copy(timeControl = it.timeControl.copy(ramp = ramp))
        }
    }

    fun resetTimeControl() {
        _uiState.update { it.copy(timeControl = TimeControlState(speed = 1f, reverse = false, ramp = TimeRampMode.CONSTANTE)) }
        applySpeedToPlayer(1f)
    }

    private fun applySpeedToPlayer(speed: Float) {
        controller?.playbackParameters = PlaybackParameters(speed.coerceIn(0.25f, 4f), 1.0f)
    }

    fun addEffectFromCatalog(templateType: String) {
        val template = effectCatalog().firstOrNull { it.type == templateType } ?: return
        val instance = template.copy(id = "fx_\${UUID.randomUUID().toString().take(8)}")
        _uiState.update { it.copy(effects = it.effects + instance) }
    }

    fun toggleEffect(id: String) {
        _uiState.update { state ->
            state.copy(effects = state.effects.map { if (it.id == id) it.copy(enabled = !it.enabled) else it })
        }
    }

    fun updateEffectIntensity(id: String, intensity: Float) {
        _uiState.update { state ->
            state.copy(effects = state.effects.map { if (it.id == id) it.copy(intensity = intensity) else it })
        }
    }

    fun moveEffect(id: String, delta: Int) {
        _uiState.update { state ->
            val list = state.effects.toMutableList()
            val index = list.indexOfFirst { it.id == id }
            val target = index + delta
            if (index !in list.indices || target !in list.indices) return@update state
            val moved = list.removeAt(index)
            list.add(target, moved)
            state.copy(effects = list)
        }
    }

    fun removeEffect(id: String) {
        _uiState.update { state ->
            state.copy(effects = state.effects.filterNot { it.id == id })
        }
    }

    fun setExportResolution(resolution: ExportResolution) {
        _uiState.update { it.copy(exportResolution = resolution) }
    }

    fun setExportFps(fps: Int) {
        _uiState.update { it.copy(exportFps = if (fps >= 60) 60 else 30) }
    }

    fun toggleIncludeAudio(include: Boolean) {
        _uiState.update { it.copy(includeAudio = include) }
    }

    fun triggerExport() {
        val state = _uiState.value
        _uiState.update {
            it.copy(
                statusMessage = "Preparando exportación \${state.exportResolution.label} (\${state.exportResolution.width}×\${state.exportResolution.height}) a \${state.exportFps} fps."
            )
        }
    }

    fun dismissMessages() {
        _uiState.update { it.copy(statusMessage = null, errorMessage = null) }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/ui/components/AudioVisualizerCanvas.kt',
      language: 'kotlin',
      description: 'Visualizador de espectro de audio fluido a 60 fps en Jetpack Compose Canvas',
      content: `package com.estudiocortos.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.estudiocortos.app.ui.theme.NeonCyan
import com.estudiocortos.app.ui.theme.NeonMagenta
import kotlin.math.abs
import kotlin.math.sin

@Composable
fun AudioVisualizerCanvas(
    isPlaying: Boolean,
    bpm: Int,
    speed: Float,
    modifier: Modifier = Modifier,
    height: Dp = 36.dp,
    bars: Int = 28
) {
    var timeSec by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(isPlaying, speed) {
        val startNanos = withFrameNanos { it }
        while (true) {
            val now = withFrameNanos { it }
            timeSec = ((now - startNanos) / 1_000_000_000f) * speed
            if (!isPlaying) break
        }
    }

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(height)
    ) {
        val gap = 6f
        val barWidth = ((size.width - gap * (bars - 1)) / bars).coerceAtLeast(3f)
        val brush = Brush.horizontalGradient(listOf(NeonCyan, NeonMagenta))
        val beatFreq = (bpm / 60f) * 3.14159f

        for (i in 0 until bars) {
            val wave = if (isPlaying) {
                0.2f + 0.75f * abs(sin(timeSec * beatFreq + i * 0.42f))
            } else {
                0.12f
            }
            val barH = (wave * (size.height - 4f)).coerceAtLeast(4f)
            val x = i * (barWidth + gap)
            val y = (size.height - barH) / 2f
            drawRoundRect(
                brush = brush,
                topLeft = Offset(x, y),
                size = Size(barWidth, barH),
                cornerRadius = CornerRadius(4f, 4f)
            )
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/ui/components/EffectsOverlayCanvas.kt',
      language: 'kotlin',
      description: 'Renderizador Compose Canvas a 60 fps para neón eléctrico, portal, láser, glitch, cristal y partículas',
      content: `package com.estudiocortos.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import com.estudiocortos.app.model.EffectLayer
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun EffectsOverlayCanvas(
    effects: List<EffectLayer>,
    isPlaying: Boolean,
    timeSpeed: Float,
    modifier: Modifier = Modifier
) {
    var elapsed by remember { mutableFloatStateOf(0f) }

    LaunchedEffect(isPlaying, timeSpeed) {
        val start = withFrameNanos { it }
        while (true) {
            val now = withFrameNanos { it }
            elapsed = ((now - start) / 1_000_000_000f) * timeSpeed
            if (!isPlaying) break
        }
    }

    val active = effects.filter { it.enabled }

    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height

        for (fx in active) {
            val primary = Color(fx.primaryColorHex)
            val secondary = Color(fx.secondaryColorHex)
            val t = elapsed * fx.speed

            when (fx.type) {
                "neon_trazo" -> {
                    val pad = w * 0.04f
                    drawRoundRect(
                        color = primary.copy(alpha = 0.72f * fx.intensity),
                        topLeft = Offset(pad, pad),
                        size = Size(w - pad * 2, h - pad * 2),
                        cornerRadius = CornerRadius(28f, 28f),
                        style = Stroke(width = 4f * fx.thickness)
                    )
                    for (i in 0..5) {
                        val yBase = h * (0.15f + i * 0.13f)
                        val xStart = if (i % 2 == 0) pad else w - pad
                        val xEnd = if (i % 2 == 0) w * 0.28f else w * 0.72f
                        drawLine(
                            color = if (i % 2 == 0) primary else secondary,
                            start = Offset(xStart, yBase),
                            end = Offset(xEnd, yBase + sin(t * 3f + i) * 24f),
                            strokeWidth = 3f * fx.thickness,
                            alpha = 0.8f * fx.intensity
                        )
                    }
                }

                "portal_energia" -> {
                    val path = Path()
                    val cx = w / 2f
                    val cy = h * 0.45f
                    val rx = w * 0.34f
                    val ry = h * 0.24f
                    val segments = 24
                    for (i in 0..segments) {
                        val a = (i.toFloat() / segments) * 6.28318f
                        val jitter = sin(a * 7f + t * 4f) * 14f * fx.intensity
                        val px = cx + cos(a) * (rx + jitter)
                        val py = cy + sin(a) * (ry + jitter)
                        if (i == 0) path.moveTo(px, py) else path.lineTo(px, py)
                    }
                    path.close()
                    drawPath(path, color = primary.copy(alpha = 0.8f * fx.intensity), style = Stroke(width = 7f * fx.thickness))
                    drawPath(path, color = Color.White.copy(alpha = 0.85f * fx.intensity), style = Stroke(width = 2f))
                }

                "rayos_laser" -> {
                    for (i in 0..4) {
                        val y0 = h * (0.12f + i * 0.18f)
                        val sweep = sin(t * 2f + i) * h * 0.25f
                        drawLine(
                            color = (if (i % 2 == 0) primary else secondary).copy(alpha = 0.55f * fx.intensity),
                            start = Offset(0f, y0),
                            end = Offset(w, y0 + sweep),
                            strokeWidth = 3.5f * fx.thickness
                        )
                    }
                }

                "glitch_rgb" -> {
                    for (y in 0 until h.toInt() step 10) {
                        drawRect(
                            color = Color.Black.copy(alpha = 0.2f * fx.intensity),
                            topLeft = Offset(0f, y.toFloat()),
                            size = Size(w, 2f)
                        )
                    }
                    val bandY = ((sin(t * 6f) * 0.5f + 0.5f) * h)
                    drawRect(
                        color = primary.copy(alpha = 0.28f * fx.intensity),
                        topLeft = Offset(0f, bandY),
                        size = Size(w, 12f * fx.thickness)
                    )
                }

                "cristal_roto" -> {
                    val cx = w * 0.72f
                    val cy = h * 0.3f
                    for (i in 0..10) {
                        val a = (i / 11f) * 6.28318f
                        drawLine(
                            color = primary.copy(alpha = 0.75f * fx.intensity),
                            start = Offset(cx, cy),
                            end = Offset(cx + cos(a) * w * 0.65f, cy + sin(a) * w * 0.65f),
                            strokeWidth = 2f * fx.thickness
                        )
                    }
                }

                "desintegracion" -> {
                    for (i in 0..32) {
                        val prog = ((t * 0.55f) + i / 33f) % 1f
                        val angle = i * 2.3999f
                        val dist = prog * w * 0.55f * fx.intensity
                        val px = w / 2f + cos(angle) * dist
                        val py = h * 0.48f + sin(angle) * dist
                        val s = (1f - prog) * 10f * fx.thickness
                        drawRect(
                            color = (if (i % 2 == 0) primary else secondary).copy(alpha = (1f - prog) * fx.intensity),
                            topLeft = Offset(px - s / 2f, py - s / 2f),
                            size = Size(s, s)
                        )
                    }
                }
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/ui/StudioApp.kt',
      language: 'kotlin',
      description: 'Interfaz UI/UX móvil en Jetpack Compose con monitor 9:16 fijo y barra inferior de 4 pestañas',
      content: `package com.estudiocortos.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.VideoLibrary
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.estudiocortos.app.model.ExportResolution
import com.estudiocortos.app.model.StudioTab
import com.estudiocortos.app.model.StudioUiState
import com.estudiocortos.app.model.TimeRampMode
import com.estudiocortos.app.model.effectCatalog
import com.estudiocortos.app.ui.components.AudioVisualizerCanvas
import com.estudiocortos.app.ui.components.EffectsOverlayCanvas
import com.estudiocortos.app.ui.theme.CharcoalSurface
import com.estudiocortos.app.ui.theme.NeonCyan
import com.estudiocortos.app.ui.theme.NeonMagenta
import com.estudiocortos.app.ui.theme.ObsidianBackground
import com.estudiocortos.app.ui.theme.RaisedSurface
import com.estudiocortos.app.ui.theme.SubtleBorder
import com.estudiocortos.app.ui.theme.TextPrimary
import com.estudiocortos.app.ui.theme.TextSecondary

@Composable
fun StudioApp(
    state: StudioUiState,
    viewModel: StudioViewModel,
    onRequestPermissions: () -> Unit,
    onPickMedia: () -> Unit
) {
    Scaffold(
        containerColor = ObsidianBackground,
        bottomBar = {
            NavigationBar(
                containerColor = CharcoalSurface,
                tonalElevation = 0.dp
            ) {
                val tabs = listOf(
                    Triple(StudioTab.ESTUDIO, "Estudio", Icons.Default.VideoLibrary),
                    Triple(StudioTab.EFECTOS, "Efectos", Icons.Default.AutoAwesome),
                    Triple(StudioTab.TIEMPO, "Tiempo", Icons.Default.Schedule),
                    Triple(StudioTab.EXPORTAR, "Exportar", Icons.Default.Download)
                )
                tabs.forEach { (tab, label, icon) ->
                    val selected = state.activeTab == tab
                    NavigationBarItem(
                        selected = selected,
                        onClick = { viewModel.selectTab(tab) },
                        icon = { Icon(icon, contentDescription = label) },
                        label = { Text(label, maxLines = 1, fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = ObsidianBackground,
                            selectedTextColor = NeonCyan,
                            indicatorColor = NeonCyan,
                            unselectedIconColor = TextSecondary,
                            unselectedTextColor = TextSecondary
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(ObsidianBackground)
        ) {
            // Barra superior compacta
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Estudio Cortos",
                    style = MaterialTheme.typography.titleLarge,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "\${if (state.exportResolution == ExportResolution.RES_2K) "2K" else "1080p"} · \${state.exportFps}fps",
                    style = MaterialTheme.typography.labelMedium,
                    color = NeonCyan
                )
            }

            // Monitor vertical 9:16 fijo con efectos Compose y visualizador 60 fps
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(280.dp)
                    .padding(horizontal = 16.dp, vertical = 6.dp),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .aspectRatio(9f / 16f)
                        .clip(RoundedCornerShape(18.dp))
                        .background(
                            Brush.verticalGradient(
                                listOf(Color(0xFF0A0D1C), Color(0xFF1A102B), ObsidianBackground)
                            )
                        )
                        .border(1.dp, SubtleBorder, RoundedCornerShape(18.dp))
                ) {
                    EffectsOverlayCanvas(
                        effects = state.effects,
                        isPlaying = state.isPlaying,
                        timeSpeed = state.timeControl.speed,
                        modifier = Modifier.fillMaxSize()
                    )

                    if (state.hookText.isNotBlank()) {
                        Surface(
                            color = ObsidianBackground.copy(alpha = 0.85f),
                            border = BorderStroke(1.dp, NeonMagenta),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .align(Alignment.TopCenter)
                                .padding(top = 14.dp, start = 10.dp, end = 10.dp)
                        ) {
                            Text(
                                text = state.hookText.uppercase(),
                                color = Color.White,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.ExtraBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            )
                        }
                    }

                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .padding(10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        AudioVisualizerCanvas(
                            isPlaying = state.isPlaying,
                            bpm = state.bpm,
                            speed = state.timeControl.speed,
                            height = 24.dp,
                            bars = 18
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        IconButton(
                            onClick = { viewModel.togglePlayPause() },
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(NeonCyan)
                        ) {
                            Icon(
                                imageVector = if (state.isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                contentDescription = if (state.isPlaying) "Pausar" else "Reproducir",
                                tint = ObsidianBackground
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = SubtleBorder, thickness = 1.dp)

            // Contenido contextual desplazable según pestaña activa
            when (state.activeTab) {
                StudioTab.ESTUDIO -> EstudioTabContent(state, viewModel, onRequestPermissions, onPickMedia)
                StudioTab.EFECTOS -> EfectosTabContent(state, viewModel)
                StudioTab.TIEMPO -> TiempoTabContent(state, viewModel)
                StudioTab.EXPORTAR -> ExportarTabContent(state, viewModel)
            }
        }
    }
}

@Composable
private fun EstudioTabContent(
    state: StudioUiState,
    viewModel: StudioViewModel,
    onRequestPermissions: () -> Unit,
    onPickMedia: () -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            if (!state.hasMediaPermissions) {
                Surface(
                    color = CharcoalSurface,
                    border = BorderStroke(1.dp, NeonMagenta.copy(alpha = 0.6f)),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Permiso de medios necesario", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "Concede acceso a audio, fotos y videos para cargar tus clips locales en ExoPlayer.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TextSecondary
                        )
                        Button(
                            onClick = onRequestPermissions,
                            colors = ButtonDefaults.buttonColors(containerColor = NeonMagenta)
                        ) {
                            Text("Conceder permisos")
                        }
                    }
                }
            }
        }

        item {
            Button(
                onClick = onPickMedia,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = ObsidianBackground)
            ) {
                Text("Cargar video o audio local", fontWeight = FontWeight.Bold)
            }
        }

        item {
            OutlinedTextField(
                value = state.hookText,
                onValueChange = { viewModel.updateHookText(it) },
                label = { Text("Gancho inicial en pantalla") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            Surface(
                color = CharcoalSurface,
                border = BorderStroke(1.dp, SubtleBorder),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Motor activo: AndroidX Media3", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "ExoPlayer 1.11.2 + MediaSessionService para reproducción continua en segundo plano.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TextSecondary
                    )
                    state.currentMedia?.let {
                        Text("Archivo actual: \${it.title}", style = MaterialTheme.typography.labelMedium, color = NeonCyan)
                    }
                }
            }
        }

        state.errorMessage?.let { msg ->
            item {
                Text(msg, color = NeonMagenta, style = MaterialTheme.typography.bodyMedium)
            }
        }

        state.statusMessage?.let { msg ->
            item {
                Text(msg, color = NeonCyan, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
private fun EfectosTabContent(state: StudioUiState, viewModel: StudioViewModel) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Text("Pila activa (\${state.effects.size})", style = MaterialTheme.typography.titleMedium)
        }

        itemsIndexed(state.effects, key = { _, item -> item.id }) { _, fx ->
            Surface(
                color = CharcoalSurface,
                border = BorderStroke(1.dp, if (fx.enabled) NeonCyan.copy(alpha = 0.45f) else SubtleBorder),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(fx.name, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                        Switch(
                            checked = fx.enabled,
                            onCheckedChange = { viewModel.toggleEffect(fx.id) },
                            colors = SwitchDefaults.colors(checkedTrackColor = NeonCyan)
                        )
                        IconButton(onClick = { viewModel.removeEffect(fx.id) }) {
                            Icon(Icons.Default.Delete, contentDescription = "Eliminar efecto", tint = NeonMagenta)
                        }
                    }
                    Text(
                        "Intensidad: \${(fx.intensity * 100).toInt()}%",
                        style = MaterialTheme.typography.labelMedium,
                        color = TextSecondary
                    )
                    Slider(
                        value = fx.intensity,
                        onValueChange = { viewModel.updateEffectIntensity(fx.id, it) },
                        valueRange = 0.1f..1f,
                        colors = SliderDefaults.colors(thumbColor = NeonCyan, activeTrackColor = NeonCyan)
                    )
                }
            }
        }

        item {
            Spacer(modifier = Modifier.height(6.dp))
            Text("Catálogo viral", style = MaterialTheme.typography.titleMedium)
        }

        items(effectCatalog(), key = { it.id }) { entry ->
            Surface(
                color = RaisedSurface,
                border = BorderStroke(1.dp, SubtleBorder),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(entry.name, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                        Text(entry.category.label, style = MaterialTheme.typography.labelMedium, color = TextSecondary)
                    }
                    OutlinedButton(onClick = { viewModel.addEffectFromCatalog(entry.type) }) {
                        Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Añadir")
                    }
                }
            }
        }
    }
}

@Composable
private fun TiempoTabContent(state: StudioUiState, viewModel: StudioViewModel) {
    val speeds = listOf(0.25f, 0.5f, 1f, 2f, 4f)
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Velocidad (Slow Motion / Speed)", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                speeds.forEach { spd ->
                    val selected = kotlin.math.abs(state.timeControl.speed - spd) < 0.01f
                    Button(
                        onClick = { viewModel.setTimeSpeed(spd) },
                        modifier = Modifier.weight(1f).height(44.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (selected) NeonCyan else CharcoalSurface,
                            contentColor = if (selected) ObsidianBackground else TextPrimary
                        )
                    ) {
                        Text("\${spd}×", fontSize = 11.sp, maxLines = 1)
                    }
                }
            }
        }

        item {
            Surface(
                color = CharcoalSurface,
                border = BorderStroke(1.dp, if (state.timeControl.reverse) NeonMagenta else SubtleBorder),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("Modo reversa (−1×)", style = MaterialTheme.typography.titleMedium)
                        Text("Invierte la curva temporal del plano o video.", style = MaterialTheme.typography.bodyMedium, color = TextSecondary)
                    }
                    Switch(
                        checked = state.timeControl.reverse,
                        onCheckedChange = { viewModel.toggleReverse() },
                        colors = SwitchDefaults.colors(checkedTrackColor = NeonMagenta)
                    )
                }
            }
        }

        item {
            Text("Curva de rampa", style = MaterialTheme.typography.titleMedium)
        }

        items(TimeRampMode.entries) { ramp ->
            val selected = state.timeControl.ramp == ramp
            OutlinedButton(
                onClick = { viewModel.setRampMode(ramp) },
                modifier = Modifier.fillMaxWidth().height(48.dp),
                border = BorderStroke(1.dp, if (selected) NeonCyan else SubtleBorder)
            ) {
                Text(ramp.label, color = if (selected) NeonCyan else TextPrimary)
            }
        }

        item {
            OutlinedButton(onClick = { viewModel.resetTimeControl() }, modifier = Modifier.fillMaxWidth()) {
                Text("Restablecer velocidad normal (1×)")
            }
        }
    }
}

@Composable
private fun ExportarTabContent(state: StudioUiState, viewModel: StudioViewModel) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Resolución vertical 9:16", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ExportResolution.entries.forEach { res ->
                    val selected = state.exportResolution == res
                    Button(
                        onClick = { viewModel.setExportResolution(res) },
                        modifier = Modifier.weight(1f).height(52.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (selected) NeonCyan else CharcoalSurface,
                            contentColor = if (selected) ObsidianBackground else TextPrimary
                        )
                    ) {
                        Text(res.label, fontSize = 12.sp)
                    }
                }
            }
        }

        item {
            Text("Tasa de fotogramas", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(30, 60).forEach { fps ->
                    val selected = state.exportFps == fps
                    Button(
                        onClick = { viewModel.setExportFps(fps) },
                        modifier = Modifier.weight(1f).height(48.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (selected) NeonMagenta else CharcoalSurface,
                            contentColor = if (selected) Color.White else TextPrimary
                        )
                    ) {
                        Text("\$fps fps")
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Incluir pista de audio Media3")
                Switch(
                    checked = state.includeAudio,
                    onCheckedChange = { viewModel.toggleIncludeAudio(it) },
                    colors = SwitchDefaults.colors(checkedTrackColor = NeonCyan)
                )
            }
        }

        item {
            Button(
                onClick = { viewModel.triggerExport() },
                modifier = Modifier.fillMaxWidth().height(52.dp),
                colors = ButtonDefaults.buttonColors(containerColor = NeonCyan, contentColor = ObsidianBackground)
            ) {
                Text("Exportar video vertical", fontWeight = FontWeight.Bold)
            }
        }

        state.statusMessage?.let { msg ->
            item {
                Text(msg, color = NeonCyan, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/estudiocortos/app/MainActivity.kt',
      language: 'kotlin',
      description: 'Única Activity (Jetpack Compose) con permisos adaptativos Android 8–17 y enlace a MediaSessionService',
      content: `package com.estudiocortos.app

import android.Manifest
import android.content.ComponentName
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.core.content.ContextCompat
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.estudiocortos.app.media.PlaybackService
import com.estudiocortos.app.ui.StudioApp
import com.estudiocortos.app.ui.StudioViewModel
import com.estudiocortos.app.ui.theme.EstudioCortosTheme
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.MoreExecutors

class MainActivity : ComponentActivity() {

    private val viewModel: StudioViewModel by viewModels()
    private var controllerFuture: ListenableFuture<MediaController>? = null

    override fun onStart() {
        super.onStart()
        val sessionToken = SessionToken(this, ComponentName(this, PlaybackService::class.java))
        controllerFuture = MediaController.Builder(this, sessionToken).buildAsync()
        controllerFuture?.addListener(
            {
                controllerFuture?.get()?.let { controller ->
                    viewModel.attachController(controller)
                }
            },
            MoreExecutors.directExecutor()
        )
    }

    override fun onStop() {
        viewModel.detachController()
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controllerFuture = null
        super.onStop()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            EstudioCortosTheme {
                val state by viewModel.uiState.collectAsState()

                val permissions = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    arrayOf(
                        Manifest.permission.READ_MEDIA_AUDIO,
                        Manifest.permission.READ_MEDIA_VIDEO,
                        Manifest.permission.READ_MEDIA_IMAGES,
                        Manifest.permission.POST_NOTIFICATIONS
                    )
                } else {
                    arrayOf(Manifest.permission.READ_EXTERNAL_STORAGE)
                }

                val permissionLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.RequestMultiplePermissions()
                ) { results ->
                    val mediaGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        results[Manifest.permission.READ_MEDIA_AUDIO] == true ||
                            results[Manifest.permission.READ_MEDIA_VIDEO] == true ||
                            results[Manifest.permission.READ_MEDIA_IMAGES] == true
                    } else {
                        results[Manifest.permission.READ_EXTERNAL_STORAGE] == true
                    }
                    viewModel.setPermissionsGranted(mediaGranted)
                }

                val mediaPickerLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.GetContent()
                ) { uri ->
                    uri?.let {
                        val mime = contentResolver.getType(it).orEmpty()
                        val isVideo = mime.startsWith("video/")
                        viewModel.addLocalMedia(it, it.lastPathSegment ?: "Archivo local", isVideo)
                    }
                }

                LaunchedEffect(Unit) {
                    val alreadyGranted = permissions.any {
                        ContextCompat.checkSelfPermission(this@MainActivity, it) == PackageManager.PERMISSION_GRANTED
                    }
                    if (alreadyGranted) {
                        viewModel.setPermissionsGranted(true)
                    }
                }

                StudioApp(
                    state = state,
                    viewModel = viewModel,
                    onRequestPermissions = { permissionLauncher.launch(permissions) },
                    onPickMedia = { mediaPickerLauncher.launch("*/*") }
                )
            }
        }
    }
}
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      description: 'Guía rápida para abrir en Android Studio y compilar el APK',
      content: `# Estudio Cortos — Proyecto Android (Kotlin + Jetpack Compose + Media3)

Proyecto generado automáticamente desde el estudio web con tu configuración actual de efectos, tiempo y exportación.

## Características técnicas
- **Un solo módulo (\`:app\`) y una sola Activity (\`MainActivity\`)**
- **100 % Jetpack Compose + Material 3** (cero layouts XML, cero Java, cero NDK/C++)
- **Android 8.0 (API 26) hasta Android 17 (API 37)**
- **Compose BOM \`2026.01.01\`**
- **AndroidX Media3 \`1.11.2\`** (\`ExoPlayer\` + \`MediaSessionService\` en segundo plano)
- **Permisos adaptativos**: \`READ_MEDIA_AUDIO\`, \`READ_MEDIA_VIDEO\`, \`READ_MEDIA_IMAGES\` (Android 13+) y \`READ_EXTERNAL_STORAGE\` (Android 8–12)
- **Sistema visual oscuro inmutable**: fondo \`#0B0B0E\`, tarjetas \`#14141A\`, acentos \`#00E5FF\` y \`#FF007F\`

## Cómo generar el APK en Android Studio
1. Descomprime este archivo \`.zip\` en tu equipo.
2. Abre Android Studio y selecciona **Open** sobre la carpeta descomprimida.
3. Espera a que Gradle sincronice las dependencias (Compose BOM y Media3).
4. Ve a **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
5. El APK quedará listo en \`app/build/outputs/apk/debug/app-debug.apk\`.
`,
    },
  ];
}

export async function downloadAndroidProjectZip(
  story: StoryPreset,
  globalEffects: EffectInstance[],
  settings: StudioSettings,
): Promise<void> {
  const files = generateAndroidProjectFiles(story, globalEffects, settings);
  const zip = new JSZip();
  const rootFolder = zip.folder('EstudioCortos-Android')!;

  for (const file of files) {
    rootFolder.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EstudioCortos_Android_API26-37.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
