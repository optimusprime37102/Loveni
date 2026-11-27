import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { widgetsDirectory } from 'expo-widgets';

export type WidgetAssetUris = {
  cardGradientUri: string;
  calendarHeartIconUri: string;
  heartIconUri: string;
  daysBgUri: string;
  moodBgUri: string;
  notesBgUri: string;
};

async function ensureImageInSharedStorage(fileName: string, assetModule: number): Promise<string> {
  if (!widgetsDirectory) return '';
  const file = new File(widgetsDirectory, fileName);
  if (!file.exists) {
    const asset = await Asset.fromModule(assetModule).downloadAsync();
    if (!asset.localUri) return '';
    await new File(asset.localUri).copy(file);
  }
  return file.uri;
}

let cached: Promise<WidgetAssetUris> | null = null;

export function prepareWidgetAssets(): Promise<WidgetAssetUris> {
  if (Platform.OS === 'web') {
    return Promise.resolve({
      cardGradientUri: '',
      calendarHeartIconUri: '',
      heartIconUri: '',
      daysBgUri: '',
      moodBgUri: '',
      notesBgUri: '',
    });
  }
  if (!cached) {
    cached = Promise.all([
      ensureImageInSharedStorage(
        // Bump shared filename when the gradient asset changes so widgets refresh.
        'widget_card_gradient_plum_v1.png',
        require('../../assets/images/widgets/widget_card_gradient.png')
      ),
      ensureImageInSharedStorage(
        // Small raster sizes — full 512px icons fail/clip in widget Image.
        'calendar_heart_icon_sm_v1.png',
        require('../../assets/images/widgets/calendar_heart_icon_sm.png')
      ),
      ensureImageInSharedStorage(
        'heart_icon_sm_v1.png',
        require('../../assets/images/widgets/heart_icon_sm.png')
      ),
      ensureImageInSharedStorage(
        'days_widget_bg.png',
        require('../../assets/images/days_widget_bg.png')
      ),
      ensureImageInSharedStorage(
        'mood_widget_bg.png',
        require('../../assets/images/mood_widget_bg.png')
      ),
      ensureImageInSharedStorage(
        'notes_widget_bg.png',
        require('../../assets/images/notes_widget_bg.png')
      ),
    ]).then(
      ([
        cardGradientUri,
        calendarHeartIconUri,
        heartIconUri,
        daysBgUri,
        moodBgUri,
        notesBgUri,
      ]) => ({
        cardGradientUri,
        calendarHeartIconUri,
        heartIconUri,
        daysBgUri,
        moodBgUri,
        notesBgUri,
      })
    );
  }
  return cached;
}
