/**
 * Patches expo-widgets Android sources so Glance SizeMode.Exact resizes
 * pass `environment.widgetSize` into the JS layout (upstream main already has this;
 * SDK 58.0.29 does not).
 */
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PEEK_WIDGET_REL =
  'node_modules/expo-widgets/android/src/main/java/expo/modules/widgets/ExpoWidgetsPeekWidget.kt';
const UTILS_REL =
  'node_modules/expo-widgets/android/src/main/java/expo/modules/widgets/WidgetsUtils.kt';

const UTILS_SOURCE = `package expo.modules.widgets

import android.content.Context
import android.content.res.Configuration
import androidx.compose.ui.unit.DpSize
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReadableMap
import expo.modules.ui.colors.getMaterialColorTokens

internal fun getCommonEnvironment(context: Context): Map<String, Any?> {
  return mapOf(
    "colorScheme" to context.colorScheme(),
    "configuration" to emptyMap<String, Any?>(),
    // TODO(@jakex7): accessing a materialColors through environment is
    //  a hack to fulfill expo-ui module stub with data
    "materialColors" to mapOf(
      "light" to getMaterialColorTokens(context, isDark = false),
      "dark" to getMaterialColorTokens(context, isDark = true)
    )
  )
}

internal fun getWidgetEnvironment(context: Context, size: DpSize? = null): Map<String, Any?> {
  val environment = getCommonEnvironment(context).toMutableMap()
  environment["timestamp"] = System.currentTimeMillis()
  if (size != null && size.width.value > 0f && size.height.value > 0f) {
    environment["widgetSize"] = mapOf(
      "width" to size.width.value,
      "height" to size.height.value
    )
  }
  return environment
}

internal fun evaluateLayout(
  context: Context,
  layout: String,
  props: Map<String, Any?>?,
  environment: Map<String, Any?>
): ReadableMap {
  return runCatching {
    WidgetsJSRuntime.render(context, layout, props, environment)
  }.getOrElse { error ->
    createErrorNode(error.message ?: "Expo widget layout evaluation failed.")
  }
}

internal fun evaluateWidgetButtonPress(
  context: Context,
  layout: String,
  props: Map<String, Any?>?,
  environment: Map<String, Any?>
): Map<String, Any?>? {
  return runCatching {
    WidgetsJSRuntime.handlePress(context, layout, props, environment)
  }.getOrNull()
}

internal fun createErrorNode(message: String): ReadableMap {
  return Arguments.makeNativeMap(
    mapOf(
      "type" to "TextView",
      "props" to mapOf("text" to message)
    )
  )
}

private fun Context.colorScheme(): String {
  val nightMode = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
  return if (nightMode == Configuration.UI_MODE_NIGHT_YES) {
    "dark"
  } else {
    "light"
  }
}
`;

function patchPeekWidget(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[withLoveniWidgetSizeEnv] Missing ${filePath}`);
    return false;
  }
  let src = fs.readFileSync(filePath, 'utf8');
  if (src.includes('getWidgetEnvironment(appContext, size)')) {
    return false;
  }
  if (!src.includes('getWidgetEnvironment(appContext)')) {
    console.warn('[withLoveniWidgetSizeEnv] Unexpected ExpoWidgetsPeekWidget.kt contents');
    return false;
  }
  src = src.replace(
    'val environment = getWidgetEnvironment(appContext)',
    'val environment = getWidgetEnvironment(appContext, size)'
  );
  fs.writeFileSync(filePath, src);
  return true;
}

function patchUtils(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[withLoveniWidgetSizeEnv] Missing ${filePath}`);
    return false;
  }
  const current = fs.readFileSync(filePath, 'utf8');
  if (current.includes('widgetSize') && current.includes('DpSize')) {
    return false;
  }
  fs.writeFileSync(filePath, UTILS_SOURCE);
  return true;
}

function applyWidgetSizeEnvPatch(projectRoot) {
  const peekPath = path.join(projectRoot, PEEK_WIDGET_REL);
  const utilsPath = path.join(projectRoot, UTILS_REL);
  const patchedPeek = patchPeekWidget(peekPath);
  const patchedUtils = patchUtils(utilsPath);
  if (patchedPeek || patchedUtils) {
    console.log('[withLoveniWidgetSizeEnv] Patched expo-widgets for environment.widgetSize');
  }
}

function withLoveniWidgetSizeEnv(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      applyWidgetSizeEnvPatch(cfg.modRequest.projectRoot);
      return cfg;
    },
  ]);
}

withLoveniWidgetSizeEnv.applyWidgetSizeEnvPatch = applyWidgetSizeEnvPatch;

module.exports = withLoveniWidgetSizeEnv;
