import { Box, Column, Image, Row, Text } from '@expo/ui/jetpack-compose';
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

type LoveNoteWidgetProps = {
  title: string;
  line: string;
  cardBgUri: string;
};

const LoveNoteWidgetLayout = (props: LoveNoteWidgetProps) => {
  'widget';
  const title = props.title || "Today's Note";
  const line = props.line || "Can't wait to see you ♡";
  const cardBgUri = props.cardBgUri || '';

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
          modifiers={[
            size(40, 40),
            cornerRadius(12),
            background('#FFB0C4'),
            paddingAll(8),
          ]}
        >
          <Text color="#1A1014" style={{ fontSize: 16, textAlign: 'center' }}>
            ✉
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

        <Column modifiers={[weight(1), fillMaxWidth(), padding(0, 0, 6, 0)]}>
          <Text color="#D9C4CF" style={{ fontSize: 12 }}>
            {title}
          </Text>
          <Text
            color="#FFFFFF"
            style={{ fontSize: 16, fontWeight: 'bold' }}
            maxLines={2}
            overflow="ellipsis"
          >
            {line}
          </Text>
        </Column>

        <Text color="#FF8FBF" style={{ fontSize: 22 }}>
          ♡
        </Text>
      </Row>
    </Box>
  );
};

export default createWidget('LoveNoteWidget', LoveNoteWidgetLayout, {
  title: "Today's Note",
  line: "Can't wait to see you ♡",
  cardBgUri: '',
});
