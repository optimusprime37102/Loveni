import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  SvgProps,
} from 'react-native-svg';

/** From assets/images/heart-icon.svg */
export function HeartOutlineIcon({
  size = 26,
  color = '#F25F82',
  ...props
}: SvgProps & { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 6.00019C10.2006 3.90317 7.19377 3.2551 4.93923 5.17534C2.68468 7.09558 2.36727 10.3061 4.13778 12.5772C5.60984 14.4654 10.0648 18.4479 11.5249 19.7369C11.6882 19.8811 11.7699 19.9532 11.8652 19.9815C11.9483 20.0062 12.0393 20.0062 12.1225 19.9815C12.2178 19.9532 12.2994 19.8811 12.4628 19.7369C13.9229 18.4479 18.3778 14.4654 19.8499 12.5772C21.6204 10.3061 21.3417 7.07538 19.0484 5.17534C16.7551 3.2753 13.7994 3.90317 12 6.00019Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** From assets/images/heart_filled_icon.svg */
export function HeartFilledIcon({
  size = 24,
  color = '#CE2457',
  ...props
}: SvgProps & { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M2 9.1371C2 14 6.01943 16.5914 8.96173 18.9109C10 19.7294 11 20.5 12 20.5C13 20.5 14 19.7294 15.0383 18.9109C17.9806 16.5914 22 14 22 9.1371C22 4.27416 16.4998 0.825464 12 5.50063C7.50016 0.825464 2 4.27416 2 9.1371Z"
        fill={color}
      />
    </Svg>
  );
}

/** From assets/images/letter_icon.svg */
export function EnvelopeOutlineIcon({
  size = 26,
  color = '#F25F82',
  ...props
}: SvgProps & { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" {...props}>
      <Path d="M0 0h48v48H0z" fill="none" />
      <G>
        <Path
          d="M8,40h32c2.2,0,4-1.8,4-4V12c0-2.2-1.8-4-4-4H8c-2.2,0-4,1.8-4,4v24C4,38.2,5.8,40,8,40z M39.172,12L24,27.172L8.828,12 H39.172z M8,16.828l16,16l16-16V36H8V16.828z"
          fill={color}
        />
      </G>
    </Svg>
  );
}

/** From assets/images/heart_calendar_icon.svg — no background circle */
export function HeartCalendarIcon({
  size = 64,
  ...props
}: SvgProps & { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="6 18 116 116"
      fill="none"
      accessibilityLabel="Heart calendar"
      {...props}
    >
      <Defs>
        <LinearGradient
          id="hcalPink"
          x1="22"
          y1="25"
          x2="101"
          y2="102"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FF4C93" />
          <Stop offset={0.56} stopColor="#FF167C" />
          <Stop offset={1} stopColor="#F10067" />
        </LinearGradient>
        <LinearGradient
          id="hcalHeart"
          x1="53"
          y1="65"
          x2="75"
          y2="84"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FF4C98" />
          <Stop offset={1} stopColor="#F40070" />
        </LinearGradient>
      </Defs>
      <G
        stroke="url(#hcalPink)"
        strokeWidth={6.2}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <Rect x="34" y="37" width="60" height="58" rx="10" />
        <Path d="M51 29V47M77 29V47" />
        <Path d="M36 55H92" />
        <Path d="M21 61L11 54M19 77H7M22 93L12 100" />
        <Path d="M107 61L117 54M109 77H121M106 93L116 100" />
      </G>
      <Path
        d="M64 69.7C60.2 63.7 51.8 64 49.1 70.1C45.7 77.8 53.4 83.5 64 91.0C74.6 83.5 82.3 77.8 78.9 70.1C76.2 64 67.8 63.7 64 69.7Z"
        fill="url(#hcalHeart)"
      />
    </Svg>
  );
}
