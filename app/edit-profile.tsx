import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { HeartOutlineIcon } from '@/src/components/illustrations/OutlineIcons';
import { SettingsScreenBg } from '@/src/components/illustrations/SettingsScreenBg';
import { Avatar } from '@/src/components/ui/Avatar';
import { Screen } from '@/src/components/ui/Screen';
import { Text } from '@/src/components/ui/Text';
import { AVATARS } from '@/src/constants/avatars';
import { useAuth } from '@/src/contexts/AuthContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { useHaptics } from '@/src/hooks/useHaptics';
import { saveProfileEdits } from '@/src/services/userService';
import { fonts } from '@/src/theme/typography';
import { radii, spacing } from '@/src/theme/spacing';
import { AvatarId } from '@/src/types/models';
import { validateName } from '@/src/utils/validation';

export default function EditProfileScreen() {
  const { user, profile } = useAuth();
  const { colors, theme, isDark } = useTheme();
  const haptics = useHaptics();

  const [name, setName] = useState(profile?.displayName || '');
  const [avatarId, setAvatarId] = useState<AvatarId>(profile?.avatarId || 'rose');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!profile) return;
    setName(profile.displayName || '');
    setAvatarId(profile.avatarId || 'rose');
  }, [profile]);

  const cardBg = isDark ? colors.surface : 'rgba(255, 255, 255, 0.96)';
  const nestedBg = isDark ? colors.surfaceMuted : '#FFF5F8';
  const iconWell = isDark ? colors.surfaceMuted : '#FFE4EF';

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
    router.replace('/account');
  };

  const onSelectAvatar = (id: AvatarId) => {
    haptics.selection();
    setAvatarId(id);
  };

  const onSave = async () => {
    const nameError = validateName(name);
    if (nameError) {
      setError(nameError);
      haptics.error();
      return;
    }
    if (!user) return;

    try {
      setLoading(true);
      await saveProfileEdits({
        uid: user.uid,
        displayName: name,
        avatarId,
      });
      haptics.success();
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/account');
      }
    } catch (e: unknown) {
      haptics.error();
      Alert.alert('Could not save profile', (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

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
                tintColor={colors.primary}
                weight="semibold"
                fallback={<Text style={{ color: colors.primary, fontSize: 22 }}>‹</Text>}
              />
              <Text color={colors.primary} style={styles.backLabel}>
                Back
              </Text>
            </Pressable>
            <Text color={colors.textHeading} style={styles.headerTitle} numberOfLines={1}>
              Edit Profile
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
            <View style={[styles.avatarOuter, { borderColor: '#FFFFFF' }, theme.shadows.soft]}>
              <Avatar avatarId={avatarId} size={120} />
            </View>
            <Text color={colors.textHeading} style={styles.heroTitle} numberOfLines={1}>
              {name.trim() || profile.displayName || 'Your name'}
            </Text>
            <Text color={colors.textMuted} style={styles.heroSubtitle}>
              Choose how your partner will see you
            </Text>
          </View>

          <View style={[styles.card, theme.shadows.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: iconWell }]}>
                <SymbolView
                  name={{ ios: 'person', android: 'person', web: 'person' }}
                  size={18}
                  tintColor={colors.primary}
                  weight="medium"
                  fallback={<Text style={{ color: colors.primary, fontSize: 15 }}>👤</Text>}
                />
              </View>
              <View style={styles.cardCopy}>
                <Text color={colors.textHeading} style={styles.cardTitle}>
                  Display Name
                </Text>
                <Text color={colors.textMuted} style={styles.cardSubtitle}>
                  This is how your partner will see you.
                </Text>
              </View>
            </View>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                setError(undefined);
              }}
              placeholder="Your name"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="words"
              maxLength={40}
              style={[
                styles.nameInput,
                {
                  color: colors.text,
                  backgroundColor: nestedBg,
                  borderColor: error ? colors.danger : colors.primary,
                },
              ]}
            />
            {error ? (
              <Text color={colors.danger} style={styles.error}>
                {error}
              </Text>
            ) : null}
          </View>

          <View style={[styles.card, theme.shadows.card, { backgroundColor: cardBg }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, { backgroundColor: iconWell }]}>
                <SymbolView
                  name={{ ios: 'paintpalette', android: 'palette', web: 'palette' }}
                  size={18}
                  tintColor={colors.primary}
                  weight="medium"
                  fallback={<Text style={{ color: colors.primary, fontSize: 15 }}>🎨</Text>}
                />
              </View>
              <View style={styles.cardCopy}>
                <Text color={colors.textHeading} style={styles.cardTitle}>
                  Choose an Avatar
                </Text>
                <Text color={colors.textMuted} style={styles.cardSubtitle}>
                  Pick a look that feels like you.
                </Text>
              </View>
            </View>

            <View style={styles.grid}>
              {AVATARS.map((avatar) => {
                const selected = avatarId === avatar.id;
                return (
                  <Pressable
                    key={avatar.id}
                    onPress={() => onSelectAvatar(avatar.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.avatarTile,
                      theme.shadows.soft,
                      {
                        backgroundColor: isDark ? colors.surfaceCard : '#FFFFFF',
                        borderColor: selected ? colors.primary : 'transparent',
                        opacity: pressed ? 0.9 : 1,
                      },
                    ]}
                  >
                    {selected ? (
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
                    <LinearGradient
                      colors={avatar.gradient}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.avatarCircle}
                    >
                      <Text style={styles.avatarEmoji}>{avatar.emoji}</Text>
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={onSave}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Save changes"
            style={({ pressed }) => [
              styles.saveShadow,
              theme.shadows.glow,
              { opacity: loading ? 0.55 : pressed ? 0.9 : 1 },
            ]}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.saveBtn}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <SymbolView
                    name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                    size={18}
                    tintColor="#FFFFFF"
                    weight="bold"
                    fallback={<Text style={styles.saveFallback}>✓</Text>}
                  />
                  <Text color="#FFFFFF" style={styles.saveLabel}>
                    Save Changes
                  </Text>
                </>
              )}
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
    marginBottom: spacing.lg,
    minHeight: 44,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minWidth: 64,
  },
  backLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    lineHeight: 20,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.displayBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  headerHearts: {
    width: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  avatarOuter: {
    borderWidth: 4,
    borderRadius: 999,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.7)',
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
    textAlign: 'center',
    maxWidth: '90%',
  },
  heroSubtitle: {
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  card: {
    borderRadius: 22,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  cardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 22,
  },
  cardSubtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 16,
  },
  nameInput: {
    minHeight: 52,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
  },
  error: {
    marginTop: spacing.sm,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarTile: {
    width: '22%',
    minWidth: 72,
    flexGrow: 1,
    aspectRatio: 1,
    borderRadius: 18,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    overflow: 'visible',
    position: 'relative',
  },
  check: {
    position: 'absolute',
    top: 4,
    right: 4,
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
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarEmoji: {
    fontSize: 22,
    lineHeight: 26,
    textAlign: 'center',
  },
  saveShadow: {
    marginTop: spacing.md,
    borderRadius: radii.pill,
  },
  saveBtn: {
    minHeight: 56,
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 24,
  },
  saveLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 20,
  },
  saveFallback: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
