import { HStack, Image, Text, VStack } from '@expo/ui/swift-ui';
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

type DaysTogetherWidgetProps = {
  title: string;
  meInitial: string;
  partnerInitial: string;
  daysCount: string;
  anniversaryLabel: string;
  anniversaryDate: string;
  cardBgUri: string;
  iconUri: string;
  heartIconUri: string;
};

const DaysTogetherWidgetLayout = (
  props: DaysTogetherWidgetProps,
  _environment: WidgetEnvironment
) => {
  'widget';
  const title = props.title || 'Days Together';
  const meInitial = props.meInitial || 'Y';
  const partnerInitial = props.partnerInitial || 'P';
  const daysCount = props.daysCount || '0';
  const anniversaryLabel = props.anniversaryLabel || 'Anniversary';
  const anniversaryDate = props.anniversaryDate || 'Set date';
  const iconUri = props.iconUri || '';
  const heartIconUri = props.heartIconUri || '';

  return (
    <HStack
      modifiers={[
        containerBackground('#2E1C28', 'widget'),
        padding({ all: 14 }),
        frame({ maxWidth: 999, maxHeight: 999 }),
      ]}
    >
      <VStack modifiers={[frame({ maxWidth: 999 }), padding({ trailing: 14 })]}>
        <HStack>
          {iconUri ? (
            <Image
              uiImage={iconUri}
              size={22}
              modifiers={[frame({ width: 22, height: 22 })]}
            />
          ) : (
            <Text
              modifiers={[
                font({ weight: 'bold', size: 13 }),
                foregroundStyle('#6B1F3A'),
                frame({ width: 22, height: 22, alignment: 'center' }),
                background('#FFB0C4'),
                clipShape('roundedRectangle', 7),
                multilineTextAlignment('center'),
              ]}
            >
              ♡
            </Text>
          )}
          <Text
            modifiers={[
              font({ weight: 'semibold', size: 15 }),
              foregroundStyle('#FFFFFF'),
              padding({ leading: 8 }),
            ]}
          >
            {title}
          </Text>
        </HStack>

        <Text
          modifiers={[
            font({ weight: 'bold', size: 44 }),
            foregroundStyle('#FFFFFF'),
            padding({ top: 2 }),
          ]}
        >
          {daysCount}
        </Text>
      </VStack>

      <Text
        modifiers={[
          frame({ width: 1, height: 68 }),
          background('#D4C0CA'),
        ]}
      >
        {' '}
      </Text>

      <VStack modifiers={[frame({ maxWidth: 999 }), padding({ leading: 16 })]}>
        <HStack>
          <Text
            modifiers={[
              font({ weight: 'bold', size: 16 }),
              foregroundStyle('#FFFFFF'),
              frame({ width: 38, height: 38, alignment: 'center' }),
              background('#4A2A3A'),
              clipShape('circle'),
              multilineTextAlignment('center'),
            ]}
          >
            {meInitial}
          </Text>
          {heartIconUri ? (
            <Image
              uiImage={heartIconUri}
              size={16}
              modifiers={[
                frame({ width: 16, height: 16 }),
                padding({ horizontal: 8 }),
              ]}
            />
          ) : (
            <Text
              modifiers={[
                font({ size: 13 }),
                foregroundStyle('#FF8FBF'),
                padding({ horizontal: 8 }),
              ]}
            >
              ♡
            </Text>
          )}
          <Text
            modifiers={[
              font({ weight: 'bold', size: 16 }),
              foregroundStyle('#FFFFFF'),
              frame({ width: 38, height: 38, alignment: 'center' }),
              background('#4A2A3A'),
              clipShape('circle'),
              multilineTextAlignment('center'),
            ]}
          >
            {partnerInitial}
          </Text>
        </HStack>

        <VStack modifiers={[padding({ top: 10 }), frame({ maxWidth: 999 })]}>
          <VStack
            modifiers={[
              frame({ maxWidth: 999 }),
              background('#3A2430'),
              clipShape('roundedRectangle', 16),
              padding({ horizontal: 14, vertical: 10 }),
            ]}
          >
            <Text
              modifiers={[
                font({ size: 12 }),
                foregroundStyle('#C9A8B8'),
                multilineTextAlignment('center'),
                frame({ maxWidth: 999 }),
              ]}
            >
              {anniversaryLabel}
            </Text>
            <Text
              modifiers={[
                font({ weight: 'bold', size: 15 }),
                foregroundStyle('#FFFFFF'),
                multilineTextAlignment('center'),
                frame({ maxWidth: 999 }),
              ]}
            >
              {anniversaryDate}
            </Text>
          </VStack>
        </VStack>
      </VStack>
    </HStack>
  );
};

export default createWidget('DaysTogetherWidget', DaysTogetherWidgetLayout, {
  title: 'Days Together',
  meInitial: 'Y',
  partnerInitial: 'P',
  daysCount: '1912',
  anniversaryLabel: 'Anniversary',
  anniversaryDate: 'Sep 1, 2027',
  cardBgUri: '',
  iconUri: '',
  heartIconUri: '',
});
