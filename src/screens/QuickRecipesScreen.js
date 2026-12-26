import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import RecipeCard from '../components/RecipeCard';
import FadeSlideIn from '../components/FadeSlideIn';
import { RADIUS } from '../theme';

const TIME_FILTERS = [
  { max: 20, label: 'All Quick (≤20m)' },
  { max: 10, label: '≤10 min' },
  { max: 15, label: '≤15 min' },
];

export default function QuickRecipesScreen({ navigation }) {
  const { colors } = useApp();
  const [maxMins, setMaxMins] = useState(20);

  const quickList = useMemo(
    () =>
      RECIPES.filter((r) => (r.quick || r.mins <= 20) && r.mins <= maxMins).sort(
        (a, b) => a.mins - b.mins
      ),
    [maxMins]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['bottom']}>
      <FlatList
        data={quickList}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              Fast, beginner-friendly dishes and drinks ready in {maxMins} minutes or less.
            </Text>
            <View style={styles.filterRow}>
              {TIME_FILTERS.map((f) => {
                const active = maxMins === f.max;
                return (
                  <Pressable
                    key={f.max}
                    onPress={() => setMaxMins(f.max)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="flash-outline"
                      size={13}
                      color={active ? colors.onPrimary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.onPrimary : colors.text },
                      ]}
                    >
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.count, { color: colors.text }]}>
              {quickList.length} Quick Recipes
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <FadeSlideIn delay={Math.min(index, 5) * 45} distance={10}>
            <RecipeCard
              recipe={item}
              compact
              onPress={() => navigation.navigate('RecipeGuide', { slug: item.slug })}
            />
          </FadeSlideIn>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 32 },
  sub: { fontSize: 13, lineHeight: 19, marginBottom: 12 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  count: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
});
