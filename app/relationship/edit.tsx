import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  HeartCalendarIcon,
  HeartOutlineIcon,
} from '@/src/components/illustrations/OutlineIcons';
import { SettingsScreenBg } from '@/src/components/illustrations/SettingsScreenBg';
import { Screen } from '@/src/components/ui/Screen';
import { Text } from '@/src/components/ui/Text';
import { useCouple } from '@/src/contexts/CoupleContext';
import { useTheme } from '@/src/contexts/ThemeContext';
import { useDaysTogether } from '@/src/hooks/useDaysTogether';
import { useHaptics } from '@/src/hooks/useHaptics';
import { updateRelationshipStartDate } from '@/src/services/coupleService';
import { fonts } from '@/src/theme/typography';
import { radii, spacing } from '@/src/theme/spacing';
import { formatFriendlyDate, parseDateOnly, toDateOnlyString } from '@/src/utils/dates';

export default function EditRelationshipScreen() {
  const { couple } = useCouple();
  const { colors, theme, isDark } = useTheme();
  const haptics = useHaptics();
  const initial = useMemo(
    () => parseDateOnly(couple?.startDate) || new Date(),
    [couple?.startDate]
  );
  const [date, setDate] = useState(initial);
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');
  const [loading, setLoading] = useState(false);
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });
  const preview = useDaysTogether(toDateOnlyString(date));

  const cardBg = isDark ? colors.surface : 'rgba(255, 255, 255, 0.96)';
  const nestedBg = isDark ? colors.surfaceCard : '#FFFFFF';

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

  const onOpenPicker = () => {
    haptics.selection();
    setShowPicker(true);
  };

  const onSave = async () => {
    if (!couple) {
      Alert.alert('Connect a partner first', 'A shared start date needs an active couple.');
      return;
    }
    try {
      setLoading(true);
      await updateRelationshipStartDate(couple.id, toDateOnlyString(date));
      haptics.success();
      Alert.alert('Saved', 'Your days together are synced for both of you.');
      router.back();
    } catch (e: unknown) {
      haptics.error();
      Alert.alert('Could not save', (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const daysLabel =
    preview.days != null ? `${preview.days.toLocaleString()} days` : '—';
  const anniversaryLabel =
    preview.anniversary != null
      ? `${preview.anniversary.daysUntil.toLocaleString()} days`
      : '—';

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
              Relationship Date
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

          <View style={[styles.mainCard, theme.shadows.card, { backgroundColor: cardBg }]}>
            <View style={styles.hero}>
              <HeartCalendarIcon size={90} />
              <Text color={colors.textHeading} style={styles.heroTitle}>
                Your Special Date
              </Text>
              <Text color={colors.textSecondary} style={styles.heroSubtitle}>
                Set or update the date you and your partner started your relationship.
              </Text>
            </View>

            <View
              style={[
                styles.dateCard,
                theme.shadows.soft,
                {
                  backgroundColor: nestedBg,
                  borderColor: isDark ? colors.border : 'rgba(242, 95, 130, 0.12)',
                },
              ]}
            >
              <View style={styles.dateHeader}>
                <SymbolView
                  name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
                  size={18}
                  tintColor={colors.primary}
                  weight="medium"
                  fallback={<Text style={{ color: colors.primary, fontSize: 15 }}>📅</Text>}
                />
                <Text color={colors.textHeading} style={styles.dateHeaderLabel}>
                  Relationship Start Date
                </Text>
              </View>

              <Pressable
                onPress={onOpenPicker}
                accessibilityRole="button"
                accessibilityLabel="Pick relationship start date"
                style={({ pressed }) => [
                  styles.dateField,
                  {
                    borderColor: colors.primary,
                    backgroundColor: isDark ? colors.surfaceMuted : '#FFF7FA',
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text color={colors.textHeading} style={styles.dateValue} numberOfLines={1}>
                  {formatFriendlyDate(toDateOnlyString(date))}
                </Text>
                <SymbolView
                  name={{ ios: 'calendar', android: 'event', web: 'event' }}
                  size={18}
                  tintColor={colors.primary}
                  weight="medium"
                  fallback={<Text style={{ color: colors.primary, fontSize: 15 }}>📅</Text>}
                />
              </Pressable>

              {showPicker ? (
                <View style={styles.pickerWrap}>
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    maximumDate={new Date()}
                    themeVariant={isDark ? 'dark' : 'light'}
                    onChange={(_, selected) => {
                      if (Platform.OS === 'android') setShowPicker(false);
                      if (selected) {
                        setDate(selected);
                        haptics.selection();
                      }
                    }}
                  />
                </View>
              ) : null}
            </View>

            <View
              style={[
                styles.statsCard,
                theme.shadows.soft,
                {
                  backgroundColor: nestedBg,
                  borderColor: isDark ? colors.border : 'rgba(242, 95, 130, 0.12)',
                },
              ]}
            >
              <View style={styles.statCol}>
                <HeartOutlineIcon size={22} color={colors.primary} />
                <Text color={colors.textHeading} style={styles.statValue}>
                  {daysLabel}
                </Text>
                <Text color={colors.textMuted} style={styles.statHint}>
                  together
                </Text>
              </View>

              <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

              <View style={styles.statCol}>
                <SymbolView
                  name={{ ios: 'birthday.cake', android: 'cake', web: 'cake' }}
                  size={22}
                  tintColor={colors.primary}
                  weight="medium"
                  fallback={<Text style={{ color: colors.primary, fontSize: 20 }}>🎂</Text>}
                />
                <Text color={colors.textHeading} style={styles.statValue}>
                  {anniversaryLabel}
                </Text>
                <Text color={colors.textMuted} style={styles.statHint}>
                  until anniversary
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onSave}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Save date"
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
                      Save Date
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>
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
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
  },
  heroTitle: {
    marginTop: -8,
    fontFamily: fonts.displayBold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.35,
    textAlign: 'center',
  },
  heroSubtitle: {
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 300,
  },
  dateCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  dateHeaderLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    lineHeight: 20,
  },
  dateField: {
    minHeight: 52,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  dateValue: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 20,
  },
  pickerWrap: {
    marginTop: spacing.md,
    alignItems: 'center',
  },
  statsCard: {
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    marginVertical: 4,
  },
  statValue: {
    fontFamily: fonts.displayBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  statHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  saveShadow: {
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
