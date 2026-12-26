import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  Share,
  StyleSheet,
  Modal,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { getRecipeBySlug } from '../data/recipes';
import { RADIUS } from '../theme';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function RecipeGuideScreen({ route, navigation }) {
  const { slug } = route.params;
  const recipe = getRecipeBySlug(slug);
  const {
    colors,
    isSaved,
    toggleSave,
    addRecipeIngredientsToGrocery,
    addMealSlot,
    showToast,
  } = useApp();

  const saved = isSaved(recipe.slug);
  const [checkedIngs, setCheckedIngs] = useState({});
  const [activeStep, setActiveStep] = useState(0);
  const [cookMode, setCookMode] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);

  // Built-in mobile cooking timer
  const defaultSeconds = Math.max(60, (recipe.mins || 15) * 60);
  const [secondsLeft, setSecondsLeft] = useState(defaultSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setSecondsLeft(Math.max(60, (recipe.mins || 15) * 60));
    setTimerRunning(false);
    setCheckedIngs({});
    setActiveStep(0);
  }, [recipe.slug, recipe.mins]);

  useEffect(() => {
    if (cookMode) {
      activateKeepAwakeAsync('crave-cook-mode').catch(() => {});
    } else {
      deactivateKeepAwake('crave-cook-mode');
    }
    return () => {
      deactivateKeepAwake('crave-cook-mode');
    };
  }, [cookMode]);

  useEffect(() => {
    if (!timerRunning) {
      clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setTimerRunning(false);
          Vibration.vibrate([0, 400, 200, 400]);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          showToast('Timer finished!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerRunning, showToast]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await Share.share({
        title: recipe.title,
        message: `${recipe.title} (${recipe.mins} min)\n\n${recipe.desc}\n\nIngredients:\n${(recipe.ingredients || []).map((i) => `• ${i}`).join('\n')}\n\nShared from Crave`,
      });
    } catch {}
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.heroWrap}>
          <Image source={recipe.image} style={styles.hero} resizeMode="cover" />
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.heroBtn, styles.backBtn, { backgroundColor: colors.badgeBg }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.badgeText} />
          </Pressable>
          <View style={styles.heroRight}>
            <Pressable
              onPress={handleShare}
              style={[styles.heroBtn, { backgroundColor: colors.badgeBg }]}
            >
              <Ionicons name="share-outline" size={20} color={colors.badgeText} />
            </Pressable>
            <Pressable
              onPress={() => toggleSave(recipe.slug, recipe.title)}
              style={[styles.heroBtn, { backgroundColor: colors.badgeBg }]}
            >
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={saved ? colors.primary : colors.badgeText}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={[styles.subtitle, { color: colors.primary }]}>{recipe.subtitle}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{recipe.title}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>{recipe.meta}</Text>
          <Text style={[styles.desc, { color: colors.text }]}>{recipe.desc}</Text>

          {/* Mobile Quick Actions */}
          <View style={styles.actionGrid}>
            <Pressable
              onPress={() => addRecipeIngredientsToGrocery(recipe.ingredients, recipe.title)}
              style={[styles.actionCard, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="cart-outline" size={18} color={colors.onPrimary} />
              <Text style={[styles.actionText, { color: colors.onPrimary }]}>Add to List</Text>
            </Pressable>
            <Pressable
              onPress={() => setPlanOpen(true)}
              style={[styles.actionCard, { backgroundColor: colors.secondary }]}
            >
              <Ionicons name="calendar-outline" size={18} color="#FFF5EE" />
              <Text style={[styles.actionText, { color: '#FFF5EE' }]}>Plan Meal</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                setCookMode((v) => {
                  showToast(!v ? 'Screen will stay awake while cooking' : 'Cook mode off');
                  return !v;
                });
              }}
              style={[
                styles.actionCard,
                {
                  backgroundColor: cookMode ? colors.secondaryContainer : colors.card,
                  borderWidth: 1,
                  borderColor: cookMode ? colors.secondary : colors.border,
                },
              ]}
            >
              <Ionicons
                name={cookMode ? 'sunny' : 'sunny-outline'}
                size={18}
                color={cookMode ? colors.onSecondaryContainer : colors.text}
              />
              <Text
                style={[
                  styles.actionText,
                  { color: cookMode ? colors.onSecondaryContainer : colors.text },
                ]}
              >
                {cookMode ? 'Awake On' : 'Keep Awake'}
              </Text>
            </Pressable>
          </View>

          {/* Built-in Kitchen Timer */}
          <View style={[styles.timerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.timerLabel, { color: colors.textMuted }]}>Kitchen Timer</Text>
              <Text style={[styles.timerDigits, { color: colors.text }]}>{formatTime(secondsLeft)}</Text>
            </View>
            <View style={styles.timerBtns}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setSecondsLeft((s) => s + 60);
                }}
                style={[styles.smallBtn, { backgroundColor: colors.surfaceContainer }]}
              >
                <Text style={[styles.smallBtnText, { color: colors.text }]}>+1m</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setTimerRunning(false);
                  setSecondsLeft(defaultSeconds);
                }}
                style={[styles.smallBtn, { backgroundColor: colors.surfaceContainer }]}
              >
                <Ionicons name="refresh" size={16} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                  if (secondsLeft === 0) setSecondsLeft(defaultSeconds);
                  setTimerRunning((r) => !r);
                }}
                style={[styles.playBtn, { backgroundColor: timerRunning ? colors.primary : colors.secondary }]}
              >
                <Ionicons name={timerRunning ? 'pause' : 'play'} size={18} color="#FFF5EE" />
                <Text style={styles.playText}>{timerRunning ? 'Pause' : 'Start'}</Text>
              </Pressable>
            </View>
          </View>

          {/* Chef Tip */}
          {recipe.tip ? (
            <View style={[styles.tipBox, { backgroundColor: colors.surfaceLow, borderColor: colors.border }]}>
              <Ionicons name="bulb-outline" size={18} color={colors.primary} style={{ marginTop: 2 }} />
              <Text style={[styles.tipText, { color: colors.text }]}>{recipe.tip}</Text>
            </View>
          ) : null}

          {/* Ingredients Checklist */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ingredients</Text>
          <View style={[styles.cardBlock, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {(recipe.ingredients || []).map((ing, idx) => {
              const checked = !!checkedIngs[idx];
              return (
                <Pressable
                  key={idx}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setCheckedIngs((prev) => ({ ...prev, [idx]: !prev[idx] }));
                  }}
                  style={[
                    styles.ingRow,
                    idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                  ]}
                >
                  <Ionicons
                    name={checked ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={checked ? colors.secondary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.ingText,
                      {
                        color: checked ? colors.textMuted : colors.text,
                        textDecorationLine: checked ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {ing}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Steps */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Method</Text>
          {(recipe.steps || []).map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <Pressable
                key={idx}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setActiveStep(idx);
                }}
                style={[
                  styles.stepCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isActive ? colors.primary : colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNum,
                    { backgroundColor: isActive ? colors.primary : colors.surfaceContainer },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepNumText,
                      { color: isActive ? colors.onPrimary : colors.text },
                    ]}
                  >
                    {idx + 1}
                  </Text>
                </View>
                <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Plan Meal Modal */}
      <Modal visible={planOpen} transparent animationType="fade" onRequestClose={() => setPlanOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setPlanOpen(false)}>
          <Pressable style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add to Meal Plan</Text>
            <Text style={[styles.modalSub, { color: colors.textMuted }]}>Choose a day for {recipe.title}</Text>
            {DAYS.map((day) => (
              <Pressable
                key={day}
                onPress={() => {
                  addMealSlot(day, `${recipe.mins} min · ${recipe.category}`, recipe.slug, recipe.title);
                  setPlanOpen(false);
                }}
                style={[styles.dayRow, { borderColor: colors.border }]}
              >
                <Text style={[styles.dayText, { color: colors.text }]}>{day}</Text>
                <Ionicons name="add-circle-outline" size={20} color={colors.secondary} />
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { paddingBottom: 40 },
  heroWrap: { width: '100%', height: 290, position: 'relative' },
  hero: { width: '100%', height: '100%' },
  heroBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: { position: 'absolute', top: 48, left: 16 },
  heroRight: { position: 'absolute', top: 48, right: 16, flexDirection: 'row', gap: 8 },
  body: { paddingHorizontal: 16, paddingTop: 18 },
  subtitle: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  meta: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  desc: { fontSize: 14, lineHeight: 21, marginTop: 10 },
  actionGrid: { flexDirection: 'row', gap: 8, marginTop: 16 },
  actionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: RADIUS.md,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 14,
  },
  timerLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  timerDigits: { fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  timerBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  smallBtn: { paddingHorizontal: 10, height: 36, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  smallBtnText: { fontSize: 12, fontWeight: '700' },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: RADIUS.pill,
  },
  playText: { color: '#FFF5EE', fontSize: 13, fontWeight: '700' },
  tipBox: {
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 12,
    marginTop: 14,
  },
  tipText: { flex: 1, fontSize: 13, lineHeight: 19 },
  sectionTitle: { fontSize: 19, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  cardBlock: { borderWidth: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  ingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  ingText: { flex: 1, fontSize: 14, lineHeight: 20 },
  stepCard: {
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1.2,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 10,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: { fontSize: 13, fontWeight: '800' },
  stepText: { flex: 1, fontSize: 14, lineHeight: 21 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  modalTitle: { fontSize: 19, fontWeight: '800' },
  modalSub: { fontSize: 13, marginTop: 2, marginBottom: 12 },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  dayText: { fontSize: 15, fontWeight: '600' },
});
