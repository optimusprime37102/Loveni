import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { format } from 'date-fns';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  HeartFilledIcon,
  HeartOutlineIcon,
} from '@/src/components/illustrations/OutlineIcons';
import { SettingsScreenBg } from '@/src/components/illustrations/SettingsScreenBg';
import { Avatar } from '@/src/components/ui/Avatar';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Input } from '@/src/components/ui/Input';
import { Screen } from '@/src/components/ui/Screen';
import { Text } from '@/src/components/ui/Text';
import { useAuth } from '@/src/contexts/AuthContext';
import { useCouple } from '@/src/contexts/CoupleContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { useDaysTogether } from '@/src/hooks/useDaysTogether';
import { useHaptics } from '@/src/hooks/useHaptics';
import {
  acceptInviteCode,
  createInviteCode,
  disconnectFromPartner,
} from '@/src/services/pairingService';
import { fonts } from '@/src/theme/typography';
import { radii, spacing } from '@/src/theme/spacing';

export default function ManagePartnerScreen() {
  const { user, profile } = useAuth();
  const { partner, couple, isConnected } = useCouple();
  const { colors, theme, isDark } = useTheme();
  const haptics = useHaptics();
  const daysTogether = useDaysTogether(couple?.startDate);
  const [inviteCode, setInviteCode] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });

  const cardBg = isDark ? colors.surface : 'rgba(255, 255, 255, 0.94)';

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

  const onCreateInvite = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const result = await createInviteCode(user.uid);
      setInviteCode(result.code);
      haptics.success();
    } catch (e: unknown) {
      Alert.alert('Could not create invite', (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onJoin = async () => {
    if (!user) return;
    try {
      setLoading(true);
      await acceptInviteCode(user.uid, joinCode);
      haptics.success();
      router.replace('/(tabs)');
    } catch (e: unknown) {
      Alert.alert('Could not connect', (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onDisconnect = () => {
    Alert.alert(
      'Disconnect partner?',
      'Disconnecting will remove the connection between you and your partner.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            try {
              setLoading(true);
              await disconnectFromPartner(user.uid);
              haptics.medium();
              router.replace('/(onboarding)/connect-partner');
            } catch (e: unknown) {
              Alert.alert('Could not disconnect', (e as Error).message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const anniversaryLabel = (() => {
    if (!daysTogether.anniversary) return 'Not set';
    const date = format(daysTogether.anniversary.date, 'MMM d, yyyy');
    const days = daysTogether.anniversary.daysUntil;
    if (days === 0) return `${date} (today)`;
    return `${date} (in ${days.toLocaleString()} days)`;
  })();

  const infoRows = [
    {
      key: 'email',
      label: 'Email',
      value: partner?.email ?? '—',
      symbol: { ios: 'envelope' as const, android: 'mail' as const, web: 'mail' as const },
      fallback: '✉',
    },
    {
      key: 'since',
      label: 'Together since',
      value: daysTogether.startLabel,
      symbol: { ios: 'calendar' as const, android: 'calendar_today' as const, web: 'calendar_today' as const },
      fallback: '📅',
    },
    {
      key: 'days',
      label: 'Days together',
      value:
        daysTogether.days != null ? `${daysTogether.days.toLocaleString()} days` : 'Not set',
      symbol: { ios: 'clock' as const, android: 'schedule' as const, web: 'schedule' as const },
      fallback: '⏱',
    },
    {
      key: 'anniversary',
      label: 'Anniversary',
      value: anniversaryLabel,
      symbol: { ios: 'gift' as const, android: 'card_giftcard' as const, web: 'card_giftcard' as const },
      fallback: '🎁',
    },
  ];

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
                fallback={<Text style={[styles.backFallback, { color: colors.textHeading }]}>‹</Text>}
              />
            </Pressable>
            <Text color={colors.textHeading} style={styles.headerTitle} numberOfLines={1}>
              {isConnected ? 'Connected Partner' : 'Partner'}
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

          {isConnected && partner && profile ? (
            <View style={[styles.mainCard, theme.shadows.card, { backgroundColor: cardBg }]}>
              <View style={styles.coupleBlock}>
                <View style={styles.avatarsRow}>
                  <View style={styles.personCol}>
                    <View style={[styles.avatarGlow, theme.shadows.soft]}>
                      <View style={[styles.avatarRing, { borderColor: '#FFFFFF' }]}>
                        <Avatar avatarId={profile.avatarId} size={86} />
                      </View>
                    </View>
                    <Text color={colors.textHeading} style={styles.personLabel}>
                      You
                    </Text>
                    <Text color={colors.textMuted} style={styles.personName} numberOfLines={1}>
                      {profile.displayName}
                    </Text>
                  </View>

                  <View style={styles.heartBridgeWrap}>
                    <HeartFilledIcon size={28} color="#E53935" />
                  </View>

                  <View style={styles.personCol}>
                    <View style={[styles.avatarGlow, theme.shadows.soft]}>
                      <View style={[styles.avatarRing, { borderColor: '#FFFFFF' }]}>
                        <Avatar avatarId={partner.avatarId} size={86} />
                      </View>
                    </View>
                    <Text color={colors.textHeading} style={styles.personLabel}>
                      Partner
                    </Text>
                    <Text color={colors.textMuted} style={styles.personName} numberOfLines={1}>
                      {partner.displayName}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.connectedBadge,
                    {
                      borderColor: colors.primary,
                      backgroundColor: isDark ? colors.surfaceMuted : '#FFF5F8',
                    },
                  ]}
                >
                  <HeartFilledIcon size={12} color={colors.primary} />
                  <Text color={colors.brand} style={styles.connectedBadgeText}>
                    Connected
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.infoCard,
                  theme.shadows.card,
                  {
                    backgroundColor: isDark ? colors.surfaceCard : '#FFF9FB',
                    borderColor: isDark ? colors.border : 'rgba(242, 95, 130, 0.12)',
                  },
                ]}
              >
                {infoRows.map((row, index) => (
                  <View key={row.key}>
                    {index > 0 ? (
                      <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    ) : null}
                    <View style={styles.infoRow}>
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
                    </View>
                  </View>
                ))}
              </View>

              <Pressable
                onPress={onDisconnect}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Disconnect partner"
                style={({ pressed }) => [
                  styles.disconnectBtn,
                  {
                    borderColor: colors.primary,
                    opacity: loading ? 0.55 : pressed ? 0.88 : 1,
                  },
                ]}
              >
                {loading ? (
                  <ActivityIndicator color={colors.brand} />
                ) : (
                  <>
                    <SymbolView
                      name={{
                        ios: 'rectangle.portrait.and.arrow.right',
                        android: 'logout',
                        web: 'logout',
                      }}
                      size={18}
                      tintColor={colors.brand}
                      weight="semibold"
                      fallback={<Text style={{ color: colors.brand, fontSize: 16 }}>⎋</Text>}
                    />
                    <Text color={colors.brand} style={styles.disconnectLabel}>
                      Disconnect Partner
                    </Text>
                  </>
                )}
              </Pressable>

              <Text color={colors.textMuted} style={styles.footerHint} center>
                Disconnecting will remove the connection between you and your partner.
              </Text>
            </View>
          ) : (
            <View style={{ gap: spacing.md }}>
              <Card>
                <Text variant="heading">Create invite</Text>
                <Text muted style={styles.copy}>
                  Share a one-time code with your partner.
                </Text>
                {inviteCode ? (
                  <Pressable
                    onPress={async () => {
                      await Clipboard.setStringAsync(inviteCode);
                      Alert.alert('Copied', inviteCode);
                    }}
                    style={[styles.code, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Text variant="display" color={colors.primary} center>
                      {inviteCode}
                    </Text>
                  </Pressable>
                ) : null}
                <Button title="Generate code" onPress={onCreateInvite} loading={loading} />
              </Card>

              <Card>
                <Text variant="heading">Join with code</Text>
                <Input
                  label="Invite code"
                  value={joinCode}
                  onChangeText={setJoinCode}
                  autoCapitalize="characters"
                  placeholder="AB12CD"
                  style={{ marginTop: spacing.md }}
                />
                <Button
                  title="Connect"
                  onPress={onJoin}
                  loading={loading}
                  style={{ marginTop: spacing.md }}
                />
              </Card>

              {profile?.coupleId ? null : (
                <Text muted center>
                  Connect a partner to unlock shared notes, moods, and days together.
                </Text>
              )}
            </View>
          )}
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
  mainCard: {
    borderRadius: 28,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  coupleBlock: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  personCol: {
    width: 118,
    alignItems: 'center',
  },
  avatarGlow: {
    borderRadius: 999,
  },
  avatarRing: {
    borderWidth: 4,
    borderRadius: 999,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  heartBridgeWrap: {
    width: 32,
    height: 94,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 2,
  },
  personLabel: {
    marginTop: spacing.sm,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
  },
  personName: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  connectedBadge: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1.5,
  },
  connectedBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
  },
  infoCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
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
    width: '100%',
  },
  disconnectBtn: {
    minHeight: 54,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
    backgroundColor: 'transparent',
  },
  disconnectLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
  },
  footerHint: {
    marginTop: spacing.md,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: spacing.sm,
  },
  copy: { marginVertical: spacing.md },
  code: {
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    marginBottom: spacing.md,
  },
});
