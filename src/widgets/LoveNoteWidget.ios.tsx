import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  clipShape,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type LoveNoteWidgetProps = {
  title: string;
  line: string;
  cardBgUri: string;
};

const LoveNoteWidgetLayout = (
  props: LoveNoteWidgetProps,
  _environment: WidgetEnvironment
) => {
  'widget';
  const title = props.title || "Today's Note";
  const line = props.line || "Can't wait to see you ♡";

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
          font({ size: 16 }),
          foregroundStyle('#1A1014'),
          frame({ width: 40, height: 40 }),
          background('#FFB0C4'),
          clipShape('roundedRectangle', 12),
          padding({ all: 8 }),
        ]}
      >
        ✉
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

      <VStack modifiers={[frame({ maxWidth: 999 })]}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle('#D9C4CF')]}>{title}</Text>
        <Text modifiers={[font({ weight: 'bold', size: 16 }), foregroundStyle('#FFFFFF')]}>
          {line}
        </Text>
      </VStack>

      <Spacer />
      <Text modifiers={[font({ size: 22 }), foregroundStyle('#FF8FBF')]}>♡</Text>
    </HStack>
  );
};

export default createWidget('LoveNoteWidget', LoveNoteWidgetLayout, {
  title: "Today's Note",
  line: "Can't wait to see you ♡",
  cardBgUri: '',
});
