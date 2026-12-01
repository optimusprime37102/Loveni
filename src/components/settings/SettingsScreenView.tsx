import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { format } from 'date-fns';
import { useState } from 'react';
import {
  Alert,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SettingsScreenBg } from '@/src/components/illustrations/SettingsScreenBg';
import { Avatar } from '@/src/components/ui/Avatar';
import { Screen } from '@/src/components/ui/Screen';
import { Text } from '@/src/components/ui/Text';
import { useAuth } from '@/src/contexts/AuthContext';
import { useCouple } from '@/src/contexts/CoupleContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { useHaptics } from '@/src/hooks/useHaptics';
import { fonts } from '@/src/theme/typography';
import { radii, spacing } from '@/src/theme/spacing';
import { parseDateOnly } from '@/src/utils/dates';

const MODES = [
  {
    id: 'system' as const,
    label: 'System',
    symbol: {
      ios: 'circle.lefthalf.filled' as const,
      android: 'brightness_auto' as const,
      web: 'brightness_auto' as const,
    },
    fallback: '◐',
  },
  {
    id: 'light' as const,
    label: 'Light',
    symbol: {
      ios: 'sun.max.fill' as const,
      android: 'light_mode' as const,
      web: 'light_mode' as const,
    },
    fallback: '☀',
  },
  {
    id: 'dark' as const,
    label: 'Dark',
    symbol: {
      ios: 'moon.fill' as const,
      android: 'dark_mode' as const,
      web: 'dark_mode' as const,
    },
    fallback: '☾',
  },
];

interface Props {
  showBack?: boolean;
}

function formatShortDate(value: string | null | undefined): string {
  const date = parseDateOnly(value);
  if (!date) return 'Not set';
  return format(date, 'MMM d, yyyy');
}

export function SettingsScreenView({ showBack = false }: Props) {
  const { profile, logOut } = useAuth();
  const { couple, isConnected } = useCouple();
  const { colors, theme, mode, setMode, isDark } = useTheme();
  const haptics = useHaptics();
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });

  const appVersion =
    Constants.expoConfig?.version ?? Constants.nativeAppVersion ?? '1.0.0';

  const onBgLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width !== bgSize.width || height !== bgSize.height) {
      setBgSize({ width, height });
    }
  };

  const onBack = () => {
    haptics.light();
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)/profile');
  };

  const onOpenProfile = () => {
    haptics.selection();
    router.push('/account');
  };

  const onEditProfile = () => {
    haptics.selection();
    router.push('/edit-profile');
  };

  const onPartnerBadge = () => {
    haptics.selection();
    router.push(isConnected ? '/partner/manage' : '/(onboarding)/connect-partner');
  };

  const onLogout = () => {
    Alert.alert('Sign out?', 'You can sign back in anytime.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logOut();
          haptics.medium();
          router.replace('/(onboarding)/welcome');
        },
      },
    ]);
  };

  const cardBg = isDark ? colors.surface : 'rgba(255, 255, 255, 0.92)';
  const iconWell = isDark ? colors.surfaceMuted : '#FFE4EF';
  const iconTint = colors.iconActive;

  const menuRows = [
    {
      key: 'profile',
      title: 'Your Profile',
      subtitle: 'Update your information',
      symbol: { ios: 'person.crop.rectangle', android: 'badge', web: 'badge' },
      fallback: '👤',
      onPress: onOpenProfile,
    },
    {
      key: 'date',
      title: 'Relationship Date',
      subtitle: 'Change your special date',
      value: formatShortDate(couple?.startDate),
      symbol: { ios: 'heart.fill', android: 'favorite', web: 'favorite' },
      fallback: '♥',
      onPress: () => {
        haptics.selection();
        router.push('/relationship/edit');
      },
    },
    {
      key: 'about',
      title: 'About Loveni',
      subtitle: 'Love • Share • Stay Connected',
      symbol: { ios: 'doc.text', android: 'description', web: 'description' },
      fallback: '📄',
      onPress: () => {
        haptics.selection();
        Alert.alert(
          'About Loveni',
          'Love + Aeni. Your Little World Together — days together, private love notes, and mood sharing with real-time sync.'
        );
      },
    },
    {
      key: 'help',
      title: 'Help & Support',
      subtitle: 'Get help or contact us',
      symbol: { ios: 'questionmark.circle', android: 'help', web: 'help' },
      fallback: '?',
      onPress: () => {
        haptics.selection();
        Alert.alert(
          'Help & Support',
          'Need a hand? Reach us at support@loveni.app and we will get back to you soon.'
        );
      },
    },
  ] as const;

  if (!profile) return null;

  return (
    <Screen padded={false} edges={['top', 'left', 'right']}>
      <View
        style={[styles.fill, { backgroundColor: isDark ? colors.background : '#FDE4EE' }]}
        onLayout={onBgLayout}
      >
        <View pointerEvents="none" style={styles.bg}>
          {isDark ? (
            <LinearGradient
              colors={colors.gradientHero}
              start={{ x: 0.15, y: 0 }}
              end={{ x: 0.85, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          ) : bgSize.width > 0 && bgSize.height > 0 ? (
            <SettingsScreenBg width={bgSize.width} height={bgSize.height} />
          ) : null}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            {showBack ? (
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                hitSlop={8}
                style={({ pressed }) => [styles.backRow, { opacity: pressed ? 0.7 : 1 }]}
              >
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  size={18}
                  tintColor={colors.text}
                  weight="semibold"
                  fallback={<Text style={[styles.backFallback, { color: colors.text }]}>‹</Text>}
                />
                <Text color={colors.text} style={styles.backLabel}>
                  Back
                </Text>
              </Pressable>
            ) : (
              <View style={styles.headerSpacer} />
            )}
            <Text color={colors.textHeading} style={styles.headerTitle}>
              Settings
            </Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={[styles.profileCard, theme.shadows.card, { backgroundColor: cardBg }]}>
            <View style={styles.profileRow}>
              <Pressable
                onPress={onEditProfile}
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                style={styles.avatarWrap}
              >
                <Avatar avatarId={profile.avatarId} size={72} ring />
                <View
                  style={[
                    styles.editBadge,
                    {
                      backgroundColor: '#FFFFFF',
                      borderColor: colors.border,
                    },
                    theme.shadows.soft,
                  ]}
                >
                  <SymbolView
                    name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                    size={12}
                    tintColor={colors.brand}
                    weight="semibold"
                    fallback={<Text style={{ color: colors.brand, fontSize: 11 }}>✎</Text>}
                  />
                </View>
              </Pressable>

              <View style={styles.profileCopy}>
                <Text color={colors.textHeading} style={styles.displayName} numberOfLines={1}>
                  {profile.displayName}
                </Text>
                <Text color={colors.textMuted} style={styles.email} numberOfLines={1}>
                  {profile.email}
                </Text>
                <Pressable
                  onPress={onPartnerBadge}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.partnerBadge,
                    {
                      backgroundColor: isDark ? colors.surfaceMuted : '#FFE0EC',
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <SymbolView
                    name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
                    size={11}
                    tintColor={colors.brand}
                    weight="bold"
                    fallback={<Text style={{ color: colors.brand, fontSize: 10 }}>♥</Text>}
                  />
                  <Text color={colors.brand} style={styles.partnerBadgeText}>
                    {isConnected ? 'Connected Partner' : 'Connect Partner'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={[styles.appearanceCard, theme.shadows.card, { backgroundColor: cardBg }]}>
            <View style={styles.appearanceHeader}>
              <View style={[styles.appearanceIcon, { backgroundColor: iconWell }]}>
                <SymbolView
                  name={{ ios: 'paintpalette.fill', android: 'palette', web: 'palette' }}
                  size={18}
                  tintColor={iconTint}
                  weight="medium"
                  fallback={<Text style={{ color: iconTint, fontSize: 16 }}>🎨</Text>}
                />
              </View>
              <View style={styles.appearanceCopy}>
                <Text color={colors.textHeading} style={styles.appearanceTitle}>
                  Appearance
                </Text>
                <Text color={colors.textMuted} style={styles.appearanceSubtitle}>
                  Customize your app look
                </Text>
              </View>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={16}
                tintColor={colors.textHeading}
                weight="semibold"
                fallback={<Text color={colors.textHeading}>›</Text>}
              />
            </View>

            <View style={styles.themeRow}>
              {MODES.map((item) => {
                const active = mode === item.id;
                const accent = active ? colors.primary : colors.textSecondary;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      haptics.selection();
                      setMode(item.id);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.themeCard,
                      active ? theme.shadows.soft : theme.shadows.card,
                      {
                        backgroundColor: isDark
                          ? active
                            ? colors.surfaceMuted
                            : colors.surfaceCard
                          : active
                            ? '#FFF7FA'
                            : '#FFFFFF',
                        borderColor: active ? colors.primary : 'transparent',
                        opacity: pressed ? 0.92 : 1,
                      },
                    ]}
                  >
                    {active ? (
                      <View style={[styles.check, { backgroundColor: colors.primary }]}>
                        <SymbolView
                          name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                          size={10}
                          tintColor="#FFFFFF"
                          weight="bold"
                          fallback={<Text style={styles.checkFallback}>✓</Text>}
                        />
                      </View>
                    ) : null}
                    <SymbolView
                      name={item.symbol}
                      size={26}
                      tintColor={accent}
                      weight="medium"
                      fallback={
                        <Text style={{ color: accent, fontSize: 22 }}>{item.fallback}</Text>
                      }
                    />
                    <Text color={accent} style={styles.themeLabel}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.menu}>
            {menuRows.map((row) => (
              <Pressable
                key={row.key}
                onPress={row.onPress}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.menuRow,
                  theme.shadows.card,
                  {
                    backgroundColor: cardBg,
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
              >
                <View style={[styles.menuIcon, { backgroundColor: iconWell }]}>
                  <SymbolView
                    name={row.symbol}
                    size={18}
                    tintColor={iconTint}
                    weight="medium"
                    fallback={
                      <Text style={{ color: iconTint, fontSize: 15 }}>{row.fallback}</Text>
                    }
                  />
                </View>
                <View style={styles.menuCopy}>
                  <Text color={colors.textHeading} style={styles.menuTitle}>
                    {row.title}
                  </Text>
                  <Text color={colors.textMuted} style={styles.menuSubtitle}>
                    {row.subtitle}
                  </Text>
                </View>
                {'value' in row && row.value ? (
                  <Text color={colors.brand} style={styles.menuValue}>
                    {row.value}
                  </Text>
                ) : null}
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={16}
                  tintColor={colors.textMuted}
                  weight="semibold"
                  fallback={<Text color={colors.textMuted}>›</Text>}
                />
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={onLogout}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            style={({ pressed }) => [
              styles.signOutShadow,
              theme.shadows.glow,
              { opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.signOutBtn}
            >
              <SymbolView
                name={{
                  ios: 'rectangle.portrait.and.arrow.right',
                  android: 'logout',
                  web: 'logout',
                }}
                size={18}
                tintColor="#FFFFFF"
                weight="semibold"
                fallback={<Text style={styles.signOutFallback}>⎋</Text>}
              />
              <Text color="#FFFFFF" style={styles.signOutLabel}>
                Sign Out
              </Text>
            </LinearGradient>
          </Pressable>

          <Text color={colors.textMuted} style={styles.version} center>
            Version {appVersion}
          </Text>
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bg: {
    ...StyleSheet.absoluteFill,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl + 28,
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    minHeight: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minWidth: 72,
  },
  backLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 20,
  },
  backFallback: {
    fontSize: 26,
    lineHeight: 28,
    marginTop: -2,
  },
  headerTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  headerSpacer: {
    minWidth: 72,
  },
  profileCard: {
    borderRadius: radii.hero,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarWrap: {
    position: 'relative',
  },
  editBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCopy: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  displayName: {
    fontFamily: fonts.displayBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  email: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  partnerBadge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  partnerBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    lineHeight: 14,
  },
  appearanceCard: {
    borderRadius: radii.hero,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  appearanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  appearanceIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appearanceCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  appearanceTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  appearanceSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  themeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  themeCard: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    position: 'relative',
    minHeight: 96,
    borderWidth: 2,
  },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  checkFallback: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  themeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    lineHeight: 16,
  },
  menu: {
    gap: spacing.sm,
  },
  menuRow: {
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  menuTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
  },
  menuSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  menuValue: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    marginRight: 2,
  },
  signOutShadow: {
    marginTop: spacing.xl,
    borderRadius: radii.pill,
  },
  signOutBtn: {
    minHeight: 56,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
  },
  signOutLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 20,
  },
  signOutFallback: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  version: {
    marginTop: spacing.md,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
});
