import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  clipShape,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  multilineTextAlignment,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type MoodTodayWidgetProps = {
  title: string;
  moodLabel: string;
  caption: string;
  emoji: string;
  cardBgUri: string;
};

const MoodTodayWidgetLayout = (
  props: MoodTodayWidgetProps,
  _environment: WidgetEnvironment
) => {
  'widget';
  const title = props.title || "Partner's Mood";
  const moodLabel = props.moodLabel || 'Happy';
  const caption = (props.caption || '').trim();
  const emoji = props.emoji || '😊';
  const hasCaption = caption.length > 0;

  return (
    <HStack
      modifiers={[
        containerBackground('#2E1C28', 'widget'),
        padding({ all: 10 }),
        frame({ maxWidth: 999, maxHeight: 999 }),
      ]}
    >
      <Text
        modifiers={[
          font({ size: 18 }),
          foregroundStyle('#1A1014'),
          frame({ width: 40, height: 40, alignment: 'center' }),
          background('#FFB0C4'),
          clipShape('roundedRectangle', 12),
          multilineTextAlignment('center'),
        ]}
      >
        {emoji}
      </Text>

      <Text
        modifiers={[
          frame({ width: 1, height: 28 }),
          background('#D4C0CA'),
          padding({ horizontal: 10 }),
        ]}
      >
        {' '}
      </Text>

      <VStack>
        <Text modifiers={[font({ size: 12 }), foregroundStyle('#D9C4CF')]}>{title}</Text>
        <Text modifiers={[font({ weight: 'bold', size: 17 }), foregroundStyle('#FFFFFF')]}>
          {moodLabel}
        </Text>
      </VStack>

      {hasCaption ? (
        <Text
          modifiers={[
            frame({ width: 1, height: 28 }),
            background('#D4C0CA'),
            padding({ horizontal: 10 }),
          ]}
        >
          {' '}
        </Text>
      ) : null}

      {hasCaption ? (
        <HStack modifiers={[frame({ maxWidth: 999 })]}>
          <Text modifiers={[font({ size: 12 }), foregroundStyle('#FF8FBF')]}>✨ </Text>
          <Text modifiers={[font({ size: 13 }), foregroundStyle('#FFFFFF')]}>{caption}</Text>
          <Spacer />
        </HStack>
      ) : (
        <Spacer />
      )}
    </HStack>
  );
};

export default createWidget('MoodTodayWidget', MoodTodayWidgetLayout, {
  title: "Aeni's Mood",
  moodLabel: 'Happy',
  caption: 'No note yet',
  emoji: '😊',
  cardBgUri: '',
});
