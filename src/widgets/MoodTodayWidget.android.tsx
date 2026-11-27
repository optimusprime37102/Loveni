import { Box, Column, Image, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  fillMaxWidth,
  height,
  padding,
  paddingAll,
  size,
  weight,
  width,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

type MoodTodayWidgetProps = {
  title: string;
  moodLabel: string;
  caption: string;
  emoji: string;
  cardBgUri: string;
};

const MoodTodayWidgetLayout = (props: MoodTodayWidgetProps) => {
  'widget';
  const title = props.title || "Partner's Mood";
  const moodLabel = props.moodLabel || 'Happy';
  const caption = (props.caption || '').trim();
  const emoji = props.emoji || '😊';
  const cardBgUri = props.cardBgUri || '';
  const hasCaption = caption.length > 0;

  return (
    <Box
      modifiers={[
        fillMaxSize(),
        background('#211725'),
        cornerRadius(20),
      ]}
    >
      {cardBgUri ? (
        <Image
          source={{ uri: cardBgUri }}
          contentScale="fillBounds"
          contentDescription={null}
          modifiers={[fillMaxSize(), cornerRadius(20)]}
        />
      ) : null}

      <Row
        verticalAlignment="center"
        modifiers={[fillMaxSize(), paddingAll(10)]}
      >
        <Box
          contentAlignment="center"
          modifiers={[
            size(40, 40),
            cornerRadius(12),
            background('#FFB0C4'),
          ]}
        >
          <Text
            color="#1A1014"
            style={{ fontSize: 18, textAlign: 'center', lineHeight: 22 }}
          >
            {emoji}
          </Text>
        </Box>

        <Box modifiers={[width(10), height(1)]} />
        <Box
          modifiers={[
            width(1),
            height(28),
            background('#D4C0CA'),
            cornerRadius(1),
          ]}
        />
        <Box modifiers={[width(10), height(1)]} />

        <Column modifiers={[padding(0, 0, 4, 0)]}>
          <Text color="#D9C4CF" style={{ fontSize: 12 }}>
            {title}
          </Text>
          <Text color="#FFFFFF" style={{ fontSize: 17, fontWeight: 'bold' }}>
            {moodLabel}
          </Text>
        </Column>

        {hasCaption ? (
          <Box modifiers={[width(10), height(1)]} />
        ) : null}
        {hasCaption ? (
          <Box
            modifiers={[
              width(1),
              height(28),
              background('#D4C0CA'),
              cornerRadius(1),
            ]}
          />
        ) : null}
        {hasCaption ? (
          <Box modifiers={[width(10), height(1)]} />
        ) : null}

        {hasCaption ? (
          <Row verticalAlignment="center" modifiers={[weight(1), fillMaxWidth()]}>
            <Text color="#FF8FBF" style={{ fontSize: 12 }}>
              ✨{' '}
            </Text>
            <Text
              color="#FFFFFF"
              style={{ fontSize: 13 }}
              maxLines={2}
              overflow="ellipsis"
            >
              {caption}
            </Text>
            <Spacer modifiers={[weight(1)]} />
          </Row>
        ) : (
          <Spacer modifiers={[weight(1)]} />
        )}
      </Row>
    </Box>
  );
};

export default createWidget('MoodTodayWidget', MoodTodayWidgetLayout, {
  title: "Aeni's Mood",
  moodLabel: 'Happy',
  caption: 'No note yet',
  emoji: '😊',
  cardBgUri: '',
});
