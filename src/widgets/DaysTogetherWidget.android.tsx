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
  width,
} from '@expo/ui/jetpack-compose/modifiers';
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

type AndroidWidgetEnvironment = WidgetEnvironment & {
  widgetSize?: { width: number; height: number };
};

const DaysTogetherWidgetLayout = (
  props: DaysTogetherWidgetProps,
  environment: AndroidWidgetEnvironment
) => {
  'widget';
  const title = props.title || 'Days Together';
  const meInitial = props.meInitial || 'Y';
  const partnerInitial = props.partnerInitial || 'P';
  const daysCount = props.daysCount || '0';
  const anniversaryLabel = props.anniversaryLabel || 'Anniversary';
  const anniversaryDate = props.anniversaryDate || 'Set date';
  const cardBgUri = props.cardBgUri || '';
  const iconUri = props.iconUri || '';
  const heartIconUri = props.heartIconUri || '';

  // Glance ignores weight() — use explicit column widths from widgetSize.
  // Many launchers report 3×2 around 220–260dp, so scale from a wider 4×2 baseline.
  const designWidth = 320;
  const width3 = 200;
  const rawWidth = environment.widgetSize ? Number(environment.widgetSize.width) : NaN;
  const rawHeight = environment.widgetSize ? Number(environment.widgetSize.height) : NaN;
  const widgetW = rawWidth > 0 ? rawWidth : width3;
  const widgetH = rawHeight > 0 ? rawHeight : 120;

  let u = (widgetW - width3) / (designWidth - width3);
  if (u < 0) u = 0;
  if (u > 1) u = 1;
  // 3×2 → ~0.55, 4×2 → 1.0 so the days digit shrinks with everything else.
  const s = 0.55 + 0.45 * u;
  const isCompact = widgetW < 280;

  const outerPad = Math.round((isCompact ? 10 : 14) * s);
  const sideGap = Math.round((isCompact ? 8 : 14) * s);
  const dividerW = 1;
  const dividerH = Math.round(68 * s);

  const inner = widgetW - outerPad * 2 - dividerW;
  let colW = Math.floor(inner / 2);
  if (colW < 1) colW = 1;
  const fitW = colW - sideGap > 1 ? colW - sideGap : 1;

  const iconBox = Math.round(24 * s);
  const iconRadius = Math.round(7 * s);
  const titlePad = Math.round(8 * s);
  const heartPadX = Math.round(isCompact ? 5 : 10);
  const initialsToPillGap = Math.round(isCompact ? 6 : 10);
  const pillPadX = Math.round(isCompact ? 8 : 14);
  const pillPadY = Math.round(isCompact ? 6 : 10);
  const pillRadius = Math.round(16 * s);

  let titleSize = Math.round(15 * s);
  let iconGlyph = Math.round(13 * s);
  let initialFont = Math.round(16 * s);
  let heartFont = Math.round(13 * s);
  const heartIconSize = Math.round(16 * s);
  let labelFont = Math.round(12 * s);
  let dateFont = Math.round(15 * s);
  let circle = Math.round(38 * s);

  // Days number: shrink hard on 3×2 (was stuck near 44 because width still looked "wide").
  let daysSize = isCompact ? Math.round(28 * s / 0.55) : Math.round(44 * s);
  // Fit in column width (4 digits) and widget height.
  const maxDaysByWidth = Math.floor(fitW / 2.8);
  const maxDaysByHeight = Math.floor(widgetH * 0.26);
  if (daysSize > maxDaysByWidth) daysSize = maxDaysByWidth;
  if (daysSize > maxDaysByHeight) daysSize = maxDaysByHeight;
  if (isCompact && daysSize > 30) daysSize = 30;
  if (daysSize < 18) daysSize = 18;
  if (daysSize > 44) daysSize = 44;

  const maxTitle = Math.floor((fitW - iconBox - titlePad) / 8.2);
  if (titleSize > maxTitle) titleSize = maxTitle;
  if (titleSize < 10) titleSize = 10;

  const maxDate = Math.floor((fitW - pillPadX * 2) / 6.6);
  if (dateFont > maxDate) dateFont = maxDate;
  if (dateFont < 9) dateFont = 9;

  const maxLabel = Math.floor((fitW - pillPadX * 2) / 7.0);
  if (labelFont > maxLabel) labelFont = maxLabel;
  if (labelFont < 8) labelFont = 8;

  const maxInitial = Math.floor((fitW - heartPadX * 2 - heartFont) / 2.35);
  if (circle > maxInitial) circle = maxInitial;
  if (circle < 20) circle = 20;
  if (initialFont > Math.floor(circle * 0.42)) initialFont = Math.floor(circle * 0.42);
  if (initialFont < 10) initialFont = 10;
  if (iconGlyph < 9) iconGlyph = 9;
  if (heartFont < 9) heartFont = 9;

  return (
    <Box
      modifiers={[
        fillMaxSize(),
        background('#211725'),
        cornerRadius(22),
      ]}
    >
      {cardBgUri ? (
        <Image
          source={{ uri: cardBgUri }}
          contentScale="fillBounds"
          contentDescription={null}
          modifiers={[fillMaxSize(), cornerRadius(22)]}
        />
      ) : null}

      <Row
        verticalAlignment="center"
        horizontalArrangement="center"
        modifiers={[fillMaxSize(), paddingAll(outerPad)]}
      >
        <Column
          verticalArrangement={{ spacedBy: 2 }}
          modifiers={[width(colW), padding(0, 0, sideGap, 0)]}
        >
          <Row verticalAlignment="center">
            <Box
              contentAlignment="center"
              modifiers={[size(iconBox, iconBox)]}
            >
              {iconUri ? (
                <Image
                  source={{ uri: iconUri }}
                  contentScale="fit"
                  contentDescription={null}
                  modifiers={[size(iconBox, iconBox)]}
                />
              ) : (
                <Box
                  contentAlignment="center"
                  modifiers={[
                    size(iconBox, iconBox),
                    cornerRadius(iconRadius),
                    background('#FFB0C4'),
                  ]}
                >
                  <Text
                    color="#6B1F3A"
                    style={{
                      fontSize: iconGlyph,
                      fontWeight: 'bold',
                      textAlign: 'center',
                      lineHeight: iconGlyph + 2,
                    }}
                  >
                    ♡
                  </Text>
                </Box>
              )}
            </Box>
            <Text
              color="#FFFFFF"
              maxLines={1}
              style={{
                fontSize: titleSize,
                fontWeight: '600',
                lineHeight: titleSize + 3,
              }}
              modifiers={[padding(titlePad, 0, 0, 0)]}
            >
              {title}
            </Text>
          </Row>

          <Text
            color="#FFFFFF"
            maxLines={1}
            style={{
              fontSize: daysSize,
              fontWeight: 'bold',
              lineHeight: daysSize + 2,
            }}
          >
            {daysCount}
          </Text>
        </Column>

        <Box
          modifiers={[
            width(dividerW),
            height(dividerH),
            background('#D4C0CA'),
            cornerRadius(1),
          ]}
        />

        <Column
          horizontalAlignment="center"
          modifiers={[width(colW), padding(sideGap, 0, 0, 0)]}
        >
          <Row verticalAlignment="center" horizontalArrangement="center">
            <Box
              contentAlignment="center"
              modifiers={[
                size(circle, circle),
                cornerRadius(Math.round(circle / 2)),
                background('#4A2A3A'),
              ]}
            >
              <Text
                color="#FFFFFF"
                maxLines={1}
                style={{
                  fontSize: initialFont,
                  fontWeight: 'bold',
                  textAlign: 'center',
                  lineHeight: initialFont + 2,
                }}
              >
                {meInitial}
              </Text>
            </Box>

            <Box modifiers={[padding(heartPadX, 0, heartPadX, 0)]}>
              {heartIconUri ? (
                <Image
                  source={{ uri: heartIconUri }}
                  contentScale="fit"
                  contentDescription={null}
                  modifiers={[size(heartIconSize, heartIconSize)]}
                />
              ) : (
                <Text
                  color="#FF8FBF"
                  style={{
                    fontSize: heartFont,
                    textAlign: 'center',
                    lineHeight: heartFont + 3,
                  }}
                >
                  ♡
                </Text>
              )}
            </Box>

            <Box
              contentAlignment="center"
              modifiers={[
                size(circle, circle),
                cornerRadius(Math.round(circle / 2)),
                background('#4A2A3A'),
              ]}
            >
              <Text
                color="#FFFFFF"
                maxLines={1}
                style={{
                  fontSize: initialFont,
                  fontWeight: 'bold',
                  textAlign: 'center',
                  lineHeight: initialFont + 2,
                }}
              >
                {partnerInitial}
              </Text>
            </Box>
          </Row>

          <Column modifiers={[fillMaxWidth(), padding(0, initialsToPillGap, 0, 0)]}>
            <Column
              horizontalAlignment="center"
              verticalArrangement={{ spacedBy: 2 }}
              modifiers={[
                fillMaxWidth(),
                cornerRadius(pillRadius),
                background('#3A2430'),
                padding(pillPadX, pillPadY, pillPadX, pillPadY),
              ]}
            >
              <Text
                color="#C9A8B8"
                maxLines={1}
                style={{
                  fontSize: labelFont,
                  textAlign: 'center',
                  lineHeight: labelFont + 3,
                }}
              >
                {anniversaryLabel}
              </Text>
              <Text
                color="#FFFFFF"
                maxLines={1}
                style={{
                  fontSize: dateFont,
                  fontWeight: 'bold',
                  textAlign: 'center',
                  lineHeight: dateFont + 3,
                }}
              >
                {anniversaryDate}
              </Text>
            </Column>
          </Column>
        </Column>
      </Row>
    </Box>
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
