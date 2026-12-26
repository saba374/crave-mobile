import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  Image,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import RecipeCard from '../components/RecipeCard';
import FadeSlideIn from '../components/FadeSlideIn';
import { RADIUS } from '../theme';

const CATEGORIES = [
  { key: 'all', label: 'All', icon: 'restaurant-outline' },
  { key: 'foods', label: 'Foods', icon: 'flame-outline' },
  { key: 'drinks', label: 'Drinks', icon: 'cafe-outline' },
  { key: 'baking', label: 'Baking', icon: 'ice-cream-outline' },
  { key: 'quick', label: 'Quick', icon: 'flash-outline' },
];

const MOODS = [
  { key: 'cozy', label: 'Cozy', icon: 'home-outline' },
  { key: 'energy', label: 'Energy', icon: 'flash-outline' },
  { key: 'fresh', label: 'Fresh', icon: 'leaf-outline' },
  { key: 'sweet', label: 'Sweet', icon: 'heart-outline' },
];

function getPreferenceScore(recipe, preferences) {
  if (!preferences || preferences.length === 0) return 0;
  const hay = `${recipe.subtitle} ${recipe.badge} ${recipe.meta} ${recipe.title}`.toLowerCase();
  let score = 0;
  if (preferences.includes('Pakistani & Halal') && /pakistani|biryani|nihari|karahi|kabab|chaat|chai|lassi|gulab/.test(hay)) score += 2;
  if (preferences.includes('Chinese & East Asian') && /chinese|asian|chow mein|fried rice|boba|kung pao|miso|matcha/.test(hay)) score += 2;
  if (preferences.includes('Italian & Pasta') && /italian|pasta|alfredo|arrabbiata|penne|lasagna|spaghetti|lemon pasta/.test(hay)) score += 2;
  if (preferences.includes('Drinks & Mocktails') && recipe.category === 'drinks') score += 2;
  if (preferences.includes('Quick Weeknight') && (recipe.quick || recipe.mins <= 20)) score += 1;
  if (preferences.includes('Desserts & Baking') && recipe.category === 'baking') score += 2;
  return score;
}

export default function DiscoverScreen({ navigation }) {
  const { colors, isDark, toggleTheme, savedSlugs, preferences } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [mood, setMood] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RECIPES.filter((r) => {
      if (category === 'quick' && !r.quick && r.mins > 20) return false;
      if (category !== 'all' && category !== 'quick' && r.category !== category) return false;
      if (mood && !(r.moods || []).includes(mood)) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.shortDesc.toLowerCase().includes(q) ||
        (r.ingredients || []).some((ing) => ing.toLowerCase().includes(q))
      );
    }).sort((a, b) => getPreferenceScore(b, preferences) - getPreferenceScore(a, preferences));
  }, [query, category, mood, preferences]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['top']}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.topRow}>
              <View style={styles.brandRow}>
                <View style={[styles.logoDot, { backgroundColor: colors.primary }]}>
                  <Image
                    source={require('../../assets/crave-logo-mark.png')}
                    style={{ width: 22, height: 22 }}
                    resizeMode="contain"
                  />
                </View>
                <View>
                  <Text style={[styles.brandTitle, { color: colors.text }]}>Crave</Text>
                  <Text style={[styles.brandSub, { color: colors.textMuted }]}>
                    {RECIPES.length} offline recipes
                  </Text>
                </View>
              </View>
              <View style={styles.topActions}>
                <Pressable
                  onPress={() => navigation.navigate('Saved')}
                  style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Ionicons name="bookmark" size={18} color={colors.primary} />
                  {savedSlugs.length > 0 ? (
                    <Text style={[styles.savedCount, { color: colors.primary }]}>{savedSlugs.length}</Text>
                  ) : null}
                </Pressable>
                <Pressable
                  onPress={toggleTheme}
                  style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Ionicons
                    name={isDark ? 'sunny-outline' : 'moon-outline'}
                    size={19}
                    color={colors.text}
                  />
                </Pressable>
              </View>
            </View>

            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search dishes, ingredients, cuisines..."
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { color: colors.text }]}
                returnKeyType="search"
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat.key;
                return (
                  <Pressable
                    key={cat.key}
                    onPress={() => setCategory(cat.key)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={14}
                      color={active ? colors.onPrimary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.onPrimary : colors.text },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.chipsRow, { marginTop: 8, marginBottom: 14 }]}
            >
              <Text style={[styles.moodLabel, { color: colors.textMuted }]}>Mood:</Text>
              {MOODS.map((m) => {
                const active = mood === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => setMood(active ? null : m.key)}
                    style={[
                      styles.moodChip,
                      {
                        backgroundColor: active ? colors.secondaryContainer : colors.surfaceLow,
                        borderColor: active ? colors.secondary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.moodText,
                        { color: active ? colors.onSecondaryContainer : colors.textMuted },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.quickNavRow}>
              <Pressable
                onPress={() => navigation.navigate('QuickRecipes')}
                style={[styles.quickNavBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="flash-outline" size={16} color={colors.primary} />
                <Text style={[styles.quickNavText, { color: colors.text }]}>Quick ≤20m</Text>
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('MoodRecommender')}
                style={[styles.quickNavBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="happy-outline" size={16} color={colors.secondary} />
                <Text style={[styles.quickNavText, { color: colors.text }]}>Mood Guide</Text>
              </Pressable>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {category === 'all' && !mood && !query
                  ? preferences.length > 0
                    ? 'For You'
                    : 'Featured Recipes'
                  : `${filtered.length} Recipes`}
              </Text>
              <Pressable onPress={() => navigation.navigate('Pantry')}>
                <Text style={[styles.sectionLink, { color: colors.secondary }]}>Pantry Match →</Text>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 5) * 45} distance={10}>
            <RecipeCard
              recipe={item}
              onPress={() => navigation.navigate('RecipeGuide', { slug: item.slug })}
            />
          </FadeSlideIn>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="search-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No matching recipes</Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Try clearing your search or choosing another filter.
            </Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setCategory('all');
                setMood(null);
              }}
              style={[styles.resetBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '700' }}>Reset filters</Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  listContent: { paddingHorizontal: 16, paddingBottom: 28 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  brandSub: { fontSize: 11, fontWeight: '600', marginTop: -2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  savedCount: { fontSize: 12, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14 },
  chipsRow: { gap: 8, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  moodLabel: { fontSize: 12, fontWeight: '700', marginRight: 2 },
  moodChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  moodText: { fontSize: 12, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionLink: { fontSize: 13, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingVertical: 60, gap: 6 },
  quickNavRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  quickNavBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
  },
  quickNavText: { fontSize: 13, fontWeight: '700' },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySub: { fontSize: 13, textAlign: 'center' },
  resetBtn: { marginTop: 10, paddingHorizontal: 18, paddingVertical: 9, borderRadius: RADIUS.pill },
});
