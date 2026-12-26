import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import RecipeCard from '../components/RecipeCard';
import FadeSlideIn from '../components/FadeSlideIn';
import { RADIUS } from '../theme';

const MOOD_CARDS = [
  { key: 'cozy', label: 'Cozy', desc: 'Warm, comforting bowls & chai', icon: 'cafe-outline' },
  { key: 'energy', label: 'Energy', desc: 'Protein-packed & vibrant', icon: 'flash-outline' },
  { key: 'fresh', label: 'Fresh', desc: 'Cooling drinks & crisp bites', icon: 'leaf-outline' },
  { key: 'sweet', label: 'Sweet', desc: 'Cakes, bakes & treats', icon: 'heart-outline' },
];

export default function MoodRecommenderScreen({ navigation }) {
  const { colors } = useApp();
  const [selectedMood, setSelectedMood] = useState('cozy');

  const suggestions = useMemo(
    () => RECIPES.filter((r) => (r.moods || []).includes(selectedMood)),
    [selectedMood]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['bottom']}>
      <FlatList
        data={suggestions}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              Tell Crave how you feel and we'll pair foods, drinks, and bakes to match.
            </Text>
            <View style={styles.grid}>
              {MOOD_CARDS.map((m) => {
                const active = selectedMood === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => setSelectedMood(m.key)}
                    style={[
                      styles.moodCard,
                      {
                        backgroundColor: active ? colors.secondaryContainer : colors.card,
                        borderColor: active ? colors.secondary : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={m.icon}
                      size={22}
                      color={active ? colors.onSecondaryContainer : colors.primary}
                    />
                    <Text
                      style={[
                        styles.moodTitle,
                        { color: active ? colors.onSecondaryContainer : colors.text },
                      ]}
                    >
                      {m.label}
                    </Text>
                    <Text
                      style={[
                        styles.moodDesc,
                        { color: active ? colors.onSecondaryContainer : colors.textMuted },
                      ]}
                      numberOfLines={2}
                    >
                      {m.desc}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {suggestions.length} picks for "{selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)}"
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
  sub: { fontSize: 13, lineHeight: 19, marginBottom: 14 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  moodCard: {
    width: '48%',
    borderWidth: 1.2,
    borderRadius: RADIUS.lg,
    padding: 13,
    gap: 4,
  },
  moodTitle: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  moodDesc: { fontSize: 11, lineHeight: 15 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
});
