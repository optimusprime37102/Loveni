const { withBaseMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const PREVIEWS = [
  {
    infoFile: 'days_together_widget_info.xml',
    previewName: 'days_together_widget_preview',
    source: 'assets/images/widgets/days_together_widget_preview.png',
  },
  {
    infoFile: 'mood_today_widget_info.xml',
    previewName: 'mood_today_widget_preview',
    source: 'assets/images/widgets/mood_today_widget_preview.png',
  },
  {
    infoFile: 'love_note_widget_info.xml',
    previewName: 'love_note_widget_preview',
    source: 'assets/images/widgets/love_note_widget_preview.png',
  },
];

function resolvePreviewSource(projectRoot, preferredSource) {
  const preferred = path.join(projectRoot, preferredSource);
  if (fs.existsSync(preferred)) return preferred;

  const withoutExt = preferred.replace(/\.(png|jpg|jpeg|webp)$/i, '');
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const candidate = `${withoutExt}${ext}`;
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function patchWidgetInfoXml(xml, previewName) {
  let next = xml;

  // Complex previewLayout RemoteViews fail on many OEM pickers ("Can't load widget").
  // Static previewImage is the reliable path for the widget gallery.
  next = next.replace(/\s*android:previewLayout="[^"]*"/g, '');

  if (next.includes('android:previewImage=')) {
    next = next.replace(
      /android:previewImage="[^"]*"/,
      `android:previewImage="@drawable/${previewName}"`
    );
  } else {
    next = next.replace(
      'android:widgetCategory="home_screen"',
      `android:previewImage="@drawable/${previewName}"\n  android:widgetCategory="home_screen"`
    );
  }

  return next;
}

function applyWidgetPreviews({ projectRoot, androidRoot }) {
  const drawableDir = path.join(androidRoot, 'app/src/main/res/drawable');
  const nodpiDir = path.join(androidRoot, 'app/src/main/res/drawable-nodpi');
  const layoutDir = path.join(androidRoot, 'app/src/main/res/layout');
  const xmlDir = path.join(androidRoot, 'app/src/main/res/xml');

  fs.mkdirSync(drawableDir, { recursive: true });
  fs.mkdirSync(nodpiDir, { recursive: true });

  for (const preview of PREVIEWS) {
    const sourcePath = resolvePreviewSource(projectRoot, preview.source);

    // Clear old bitmap + layout leftovers so AAPT never picks a broken preview path.
    for (const dir of [drawableDir, nodpiDir]) {
      for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
        const stale = path.join(dir, `${preview.previewName}${ext}`);
        if (fs.existsSync(stale)) fs.unlinkSync(stale);
      }
    }
    const staleLayout = path.join(layoutDir, `${preview.previewName}.xml`);
    if (fs.existsSync(staleLayout)) fs.unlinkSync(staleLayout);

    if (sourcePath) {
      const ext = path.extname(sourcePath).toLowerCase() || '.png';
      const fileName = `${preview.previewName}${ext}`;
      fs.copyFileSync(sourcePath, path.join(drawableDir, fileName));
      fs.copyFileSync(sourcePath, path.join(nodpiDir, fileName));
    } else {
      console.warn(`[withLoveniWidgetPreviews] Missing preview asset: ${preview.source}`);
    }

    const infoPath = path.join(xmlDir, preview.infoFile);
    if (!fs.existsSync(infoPath)) {
      console.warn(`[withLoveniWidgetPreviews] Missing widget info XML: ${preview.infoFile}`);
      continue;
    }

    const xml = fs.readFileSync(infoPath, 'utf8');
    fs.writeFileSync(infoPath, patchWidgetInfoXml(xml, preview.previewName));
  }
}

/**
 * Adds Android widget picker previews via android:previewImage only.
 * Runs after the rest of the android dangerous-mod chain so expo-widgets
 * can create the info XMLs first.
 */
function withLoveniWidgetPreviews(config) {
  return withBaseMod(config, {
    platform: 'android',
    mod: 'dangerous',
    async action(cfg) {
      const { nextMod, ...modRequest } = cfg.modRequest;
      const result = await nextMod({
        ...cfg,
        modRequest,
      });

      applyWidgetPreviews({
        projectRoot: result.modRequest.projectRoot,
        androidRoot: result.modRequest.platformProjectRoot,
      });

      return result;
    },
  });
}

withLoveniWidgetPreviews.applyWidgetPreviews = applyWidgetPreviews;

module.exports = withLoveniWidgetPreviews;
