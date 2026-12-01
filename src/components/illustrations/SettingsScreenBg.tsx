import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  SvgProps,
} from 'react-native-svg';

const OUTLINE_HEART =
  'M22 39.3C19.4 37 2.5 23.2 2.5 12.8C2.5 6.5 6.9 2.6 12.8 2.6C17.1 2.6 20.2 5 22 8.5C23.8 5 27.2 2.6 31.3 2.6C37.2 2.6 41.6 6.5 41.6 12.8C41.6 23.2 24.6 37 22 39.3Z';

function OutlineHeart({
  stroke,
  strokeWidth = 2.8,
}: {
  stroke: string;
  strokeWidth?: number;
}) {
  return (
    <Path
      d={OUTLINE_HEART}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  );
}

/** From assets/images/settings_screen_bg.svg — full-screen settings backdrop */
export function SettingsScreenBg({
  width,
  height,
  ...props
}: SvgProps & { width: number; height: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 863 1822"
      preserveAspectRatio="none"
      fill="none"
      accessibilityLabel="Loveni soft blush settings background"
      {...props}
    >
      <Defs>
        <LinearGradient id="ssbBase" x1="0" y1="0" x2="863" y2="1822" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#FDE4EE" />
          <Stop offset={0.19} stopColor="#FFEAF3" />
          <Stop offset={0.55} stopColor="#FEEEF7" />
          <Stop offset={1} stopColor="#FCEAF3" />
        </LinearGradient>
        <RadialGradient
          id="ssbBlushTop"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="translate(300 157) rotate(90) scale(365 645)"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#F8C7DF" stopOpacity={0.67} />
          <Stop offset={0.45} stopColor="#F9D6E5" stopOpacity={0.46} />
          <Stop offset={1} stopColor="#FFF1F7" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id="ssbBlushRight"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="translate(852 247) rotate(90) scale(480 360)"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FFAFD1" stopOpacity={0.48} />
          <Stop offset={1} stopColor="#FFDAE9" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient
          id="ssbBlushBottom"
          cx="0"
          cy="0"
          r="1"
          gradientTransform="translate(795 1679) rotate(90) scale(340 430)"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FFC9DE" stopOpacity={0.36} />
          <Stop offset={1} stopColor="#FFE8F2" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="ssbTopBlob" x1="477" y1="-31" x2="912" y2="241" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#FAD3E4" />
          <Stop offset={0.47} stopColor="#FFA4CC" />
          <Stop offset={1} stopColor="#FFD8E8" />
        </LinearGradient>
        <LinearGradient id="ssbTopInner" x1="738" y1="45" x2="834" y2="195" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#FFD4E6" />
          <Stop offset={1} stopColor="#FFB5D4" stopOpacity={0.65} />
        </LinearGradient>
        <LinearGradient
          id="ssbTopHorizon"
          x1="109"
          y1="161"
          x2="795"
          y2="294"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FCD5E8" stopOpacity={0.7} />
          <Stop offset={0.6} stopColor="#FAD4E7" stopOpacity={0.27} />
          <Stop offset={1} stopColor="#FCD7E6" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient
          id="ssbBottomFront"
          x1="0"
          y1="1672"
          x2="837"
          y2="1860"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#F9E1EE" />
          <Stop offset={0.5} stopColor="#FBD6E8" />
          <Stop offset={1} stopColor="#FE8BBD" />
        </LinearGradient>
        <LinearGradient
          id="ssbBottomBack"
          x1="0"
          y1="1599"
          x2="863"
          y2="1822"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stopColor="#FEE8F2" />
          <Stop offset={0.44} stopColor="#FBDDEB" />
          <Stop offset={0.8} stopColor="#FAC7E0" />
          <Stop offset={1} stopColor="#FFBAD8" />
        </LinearGradient>
        <LinearGradient id="ssbHeart" x1="0" y1="0" x2="45" y2="40" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#FF8DBB" />
          <Stop offset={0.48} stopColor="#F65AA1" />
          <Stop offset={1} stopColor="#D8186B" />
        </LinearGradient>
      </Defs>

      <Rect width="863" height="1822" fill="url(#ssbBase)" />
      <Rect width="863" height="620" fill="url(#ssbBlushTop)" />
      <Rect x="470" width="393" height="720" fill="url(#ssbBlushRight)" />
      <Rect x="345" y="1440" width="518" height="382" fill="url(#ssbBlushBottom)" />

      <Path
        d="M643 0H863V73C793 76 746 106 695 139C621 186 548 195 457 186C554 164 614 95 643 0Z"
        fill="url(#ssbTopBlob)"
      />
      <Path
        d="M863 73C805 75 757 101 708 132C641 175 575 190 503 194C596 205 679 164 755 124C802 99 832 95 863 104V73Z"
        fill="url(#ssbTopInner)"
        opacity={0.79}
      />
      <Path
        d="M0 224C88 191 160 172 257 175C355 180 428 198 492 191C568 181 636 148 711 116C646 172 558 229 440 255C329 279 181 254 0 298V224Z"
        fill="url(#ssbTopHorizon)"
        opacity={0.78}
      />
      <Path
        d="M0 224C82 190 169 173 253 175C363 174 430 197 498 190C567 182 646 152 716 118"
        stroke="#FFF4F9"
        strokeWidth={2.5}
        opacity={0.5}
        fill="none"
      />

      <G transform="translate(682 150) rotate(-8 22 21)" opacity={0.68}>
        <OutlineHeart stroke="#F69CBC" />
      </G>
      <G transform="translate(739 145) rotate(7 22 21)" opacity={0.98}>
        <OutlineHeart stroke="url(#ssbHeart)" />
      </G>
      <Circle cx="736" cy="187" r="2.2" fill="#EE83AE" opacity={0.8} />

      <Path
        d="M0 1635C144 1657 256 1739 395 1736C528 1733 638 1661 743 1610C794 1586 833 1578 863 1587V1822H0V1635Z"
        fill="url(#ssbBottomBack)"
        opacity={0.82}
      />
      <Path
        d="M0 1631C155 1667 271 1736 404 1738C538 1740 638 1666 745 1614C798 1589 838 1584 863 1587"
        stroke="#FFF5F8"
        strokeWidth={3.7}
        opacity={0.62}
        fill="none"
      />
      <Path
        d="M0 1693C144 1745 235 1797 385 1810C494 1819 580 1795 652 1753C745 1697 802 1664 863 1662V1822H0V1693Z"
        fill="url(#ssbBottomFront)"
        opacity={0.98}
      />
      <Path
        d="M0 1692C158 1748 238 1798 387 1810C483 1818 578 1796 655 1751C749 1696 803 1665 863 1662"
        stroke="#FFEAF3"
        strokeWidth={2}
        opacity={0.6}
        fill="none"
      />

      <G transform="translate(35 1647) rotate(-7 22 21)">
        <OutlineHeart stroke="url(#ssbHeart)" />
      </G>
      <G transform="translate(78 1668) rotate(7 22 21) scale(0.83)">
        <OutlineHeart stroke="url(#ssbHeart)" />
      </G>
      <Circle cx="76" cy="1680" r="2" fill="#F786B5" opacity={0.7} />
    </Svg>
  );
}
