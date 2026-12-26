import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPES, INGREDIENT_SUGGESTIONS } from '../data/recipes';
import RecipeCard from '../components/RecipeCard';
import { RADIUS } from '../theme';

export default function PantryScreen({ navigation }) {
  const { colors } = useApp();
  const [input, setInput] = useState('');
  const [selected, setSelected] = useState(['Eggs', 'Basmati rice', 'Plain yogurt']);

  const suggestions = useMemo(() => {
    const q = input.trim().toLowerCase();
    return INGREDIENT_SUGGESTIONS.filter(
      (i) =>
        !selected.includes(i.name) &&
        (!q || i.name.toLowerCase().includes(q) || i.cat.toLowerCase().includes(q))
    ).slice(0, 12);
  }, [input, selected]);

  const matches = useMemo(() => {
    if (selected.length === 0) return [];
    const tokens = selected.map((s) => s.toLowerCase());
    return RECIPES.map((r) => {
      const hay = (r.ingredients || []).join(' ').toLowerCase();
      const matched = tokens.filter((t) =>
        t.split(/\s+/).some((w) => w.length > 2 && hay.includes(w))
      );
      const pct = Math.round((matched.length / tokens.length) * 100);
      return { recipe: r, matchPercent: pct, count: matched.length };
    })
      .filter((m) => m.count > 0)
      .sort((a, b) => b.matchPercent - a.matchPercent || a.recipe.mins - b.recipe.mins);
  }, [selected]);

  const addIngredient = (name) => {
    const clean = name.trim();
    if (!clean || selected.includes(clean)) return;
    setSelected((prev) => [...prev, clean]);
    setInput('');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['top']}>
      <FlatList
        data={matches}
        keyExtractor={(item) => item.recipe.slug}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Pantry Match</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              Pick what you have in the kitchen to see what you can cook right now.
            </Text>

            <View style={[styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="add-circle-outline" size={20} color={colors.secondary} />
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Type an ingredient (e.g. chicken, mango)..."
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.text }]}
                onSubmitEditing={() => addIngredient(input)}
                returnKeyType="done"
              />
              {input.trim().length > 0 ? (
                <Pressable
                  onPress={() => addIngredient(input)}
                  style={[styles.addBtn, { backgroundColor: colors.secondary }]}
                >
                  <Text style={styles.addBtnText}>Add</Text>
                </Pressable>
              ) : null}
            </View>

            {selected.length > 0 ? (
              <View style={styles.selectedWrap}>
                {selected.map((name) => (
                  <Pressable
                    key={name}
                    onPress={() => setSelected((prev) => prev.filter((x) => x !== name))}
                    style={[styles.selectedChip, { backgroundColor: colors.primary }]}
                  >
                    <Text style={[styles.selectedText, { color: colors.onPrimary }]}>{name}</Text>
                    <Ionicons name="close" size={14} color={colors.onPrimary} />
                  </Pressable>
                ))}
                <Pressable onPress={() => setSelected([])} style={styles.clearBtn}>
                  <Text style={[styles.clearText, { color: colors.textMuted }]}>Clear all</Text>
                </Pressable>
              </View>
            ) : null}

            <Text style={[styles.label, { color: colors.textMuted }]}>Quick add:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sugRow}>
              {suggestions.map((s) => (
                <Pressable
                  key={s.name}
                  onPress={() => addIngredient(s.name)}
                  style={[styles.sugChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Text style={[styles.sugText, { color: colors.text }]}>+ {s.name}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {matches.length} Matching Recipes
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item.recipe}
            matchPercent={item.matchPercent}
            compact
            onPress={() => navigation.navigate('RecipeGuide', { slug: item.recipe.slug })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="basket-outline" size={40} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {selected.length === 0 ? 'Add ingredients to match recipes' : 'No matches found'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14, lineHeight: 19 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 48,
    gap: 8,
  },
  input: { flex: 1, fontSize: 14 },
  addBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill },
  addBtnText: { color: '#FFF5EE', fontSize: 12, fontWeight: '700' },
  selectedWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, alignItems: 'center' },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  selectedText: { fontSize: 12, fontWeight: '700' },
  clearBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  clearText: { fontSize: 12, fontWeight: '600', textDecorationLine: 'underline' },
  label: { fontSize: 12, fontWeight: '700', marginTop: 14, marginBottom: 8 },
  sugRow: { gap: 8, paddingBottom: 4 },
  sugChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  sugText: { fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 18, marginBottom: 12 },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
});
