import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { format, isValid } from 'date-fns';
import { useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { HeartOutlineIcon } from '@/src/components/illustrations/OutlineIcons';
import { SettingsScreenBg } from '@/src/components/illustrations/SettingsScreenBg';
import { Avatar } from '@/src/components/ui/Avatar';
import { Screen } from '@/src/components/ui/Screen';
import { Text } from '@/src/components/ui/Text';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { useHaptics } from '@/src/hooks/useHaptics';
import { fonts } from '@/src/theme/typography';
import { radii, spacing } from '@/src/theme/spacing';

function formatMemberSince(createdAt: number | null | undefined): string {
  if (!createdAt) return '—';
  const date = new Date(createdAt);
  if (!isValid(date)) return '—';
  return format(date, 'MMMM d, yyyy');
}

export default function YourProfileScreen() {
  const { profile } = useAuth();
  const { colors, theme, isDark } = useTheme();
  const haptics = useHaptics();
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });

  const cardBg = isDark ? colors.surface : 'rgba(255, 255, 255, 0.95)';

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

  const onEdit = () => {
    haptics.selection();
    router.push('/edit-profile');
  };

  if (!profile) return null;

  const rows = [
    {
      key: 'name',
      label: 'Display Name',
      value: profile.displayName,
      symbol: { ios: 'person' as const, android: 'person' as const, web: 'person' as const },
      fallback: '👤',
      editable: true,
    },
    {
      key: 'email',
      label: 'Email',
      value: profile.email,
      symbol: { ios: 'envelope' as const, android: 'mail' as const, web: 'mail' as const },
      fallback: '✉',
      editable: true,
    },
    {
      key: 'since',
      label: 'Member Since',
      value: formatMemberSince(profile.createdAt),
      symbol: { ios: 'calendar' as const, android: 'calendar_today' as const, web: 'calendar_today' as const },
      fallback: '📅',
      editable: false,
    },
  ] as const;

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
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={8}
              style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.7 : 1 }]}
            >
              <SymbolView
                name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                size={22}
                tintColor={colors.textHeading}
                weight="semibold"
                fallback={
                  <Text style={[styles.backFallback, { color: colors.textHeading }]}>‹</Text>
                }
              />
            </Pressable>
            <Text color={colors.textHeading} style={styles.headerTitle} numberOfLines={1}>
              Your Profile
            </Text>
            <View style={styles.headerHearts}>
              <HeartOutlineIcon size={18} color={colors.primary} style={{ opacity: 0.7 }} />
              <HeartOutlineIcon
                size={22}
                color={colors.brand}
                style={{ marginLeft: -8, marginTop: 4 }}
              />
            </View>
          </View>

          <View style={styles.hero}>
            <Pressable
              onPress={onEdit}
              accessibilityRole="button"
              accessibilityLabel="Edit profile photo"
              style={styles.avatarWrap}
            >
              <View style={[styles.avatarOuter, { borderColor: colors.primary }, theme.shadows.soft]}>
                <View style={styles.avatarInner}>
                  <Avatar avatarId={profile.avatarId} size={112} />
                </View>
              </View>
              <View
                style={[
                  styles.editBadge,
                  { backgroundColor: colors.brand },
                  theme.shadows.glow,
                ]}
              >
                <SymbolView
                  name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                  size={14}
                  tintColor="#FFFFFF"
                  weight="semibold"
                  fallback={<Text style={styles.editFallback}>✎</Text>}
                />
              </View>
            </Pressable>

            <Text color={colors.textHeading} style={styles.name} numberOfLines={1}>
              {profile.displayName}
            </Text>
            <Text color={colors.textMuted} style={styles.email} numberOfLines={1}>
              {profile.email}
            </Text>
          </View>

          <View
            style={[
              styles.infoCard,
              theme.shadows.card,
              {
                backgroundColor: cardBg,
                borderColor: isDark ? colors.border : 'rgba(242, 95, 130, 0.1)',
              },
            ]}
          >
            {rows.map((row, index) => (
              <View key={row.key}>
                {index > 0 ? (
                  <View style={[styles.divider, { backgroundColor: colors.border }]} />
                ) : null}
                <Pressable
                  onPress={row.editable ? onEdit : undefined}
                  disabled={!row.editable}
                  accessibilityRole={row.editable ? 'button' : undefined}
                  style={({ pressed }) => [
                    styles.infoRow,
                    { opacity: row.editable && pressed ? 0.85 : 1 },
                  ]}
                >
                  <View style={styles.infoIcon}>
                    <SymbolView
                      name={row.symbol}
                      size={20}
                      tintColor={colors.primary}
                      weight="regular"
                      fallback={
                        <Text style={{ color: colors.primary, fontSize: 16 }}>{row.fallback}</Text>
                      }
                    />
                  </View>
                  <View style={styles.infoCopy}>
                    <Text color={colors.textHeading} style={styles.infoLabel}>
                      {row.label}
                    </Text>
                    <Text color={colors.textSecondary} style={styles.infoValue} numberOfLines={2}>
                      {row.value}
                    </Text>
                  </View>
                  {row.editable ? (
                    <SymbolView
                      name={{
                        ios: 'chevron.right',
                        android: 'chevron_right',
                        web: 'chevron_right',
                      }}
                      size={16}
                      tintColor={colors.textMuted}
                      weight="semibold"
                      fallback={<Text color={colors.textMuted}>›</Text>}
                    />
                  ) : (
                    <View style={styles.chevronSpacer} />
                  )}
                </Pressable>
              </View>
            ))}
          </View>

          <Pressable
            onPress={onEdit}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [
              styles.editShadow,
              theme.shadows.glow,
              { opacity: pressed ? 0.9 : 1 },
            ]}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.editBtn}
            >
              <SymbolView
                name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                size={16}
                tintColor="#FFFFFF"
                weight="semibold"
                fallback={<Text style={styles.editFallback}>✎</Text>}
              />
              <Text color="#FFFFFF" style={styles.editLabel}>
                Edit Profile
              </Text>
            </LinearGradient>
          </Pressable>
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
    marginBottom: spacing.xl,
    minHeight: 44,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backFallback: {
    fontSize: 30,
    lineHeight: 32,
    marginTop: -2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.displayBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    paddingHorizontal: 8,
  },
  headerHearts: {
    width: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatarOuter: {
    borderWidth: 3,
    borderRadius: 999,
    padding: 4,
  },
  avatarInner: {
    borderRadius: 999,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    overflow: 'hidden',
  },
  editBadge: {
    position: 'absolute',
    right: 4,
    bottom: 6,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  editFallback: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  name: {
    fontFamily: fonts.displayBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  email: {
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  infoCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xl,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
  },
  infoIcon: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  infoLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
  infoValue: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 42,
  },
  chevronSpacer: {
    width: 16,
  },
  editShadow: {
    borderRadius: radii.pill,
  },
  editBtn: {
    minHeight: 56,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
  },
  editLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 20,
  },
});
