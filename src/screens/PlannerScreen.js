import React from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getRecipeBySlug } from '../data/recipes';
import { RADIUS } from '../theme';

export default function PlannerScreen({ navigation }) {
  const { colors, mealPlan, removeMealSlot, addRecipeIngredientsToGrocery } = useApp();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Meal Planner</Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          Your weekly menu saved offline on this device.
        </Text>

        {mealPlan.map((dayBlock) => (
          <View
            key={dayBlock.day}
            style={[styles.dayCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.dayHeader}>
              <Text style={[styles.dayTitle, { color: colors.text }]}>{dayBlock.day}</Text>
              <View style={[styles.tag, { backgroundColor: colors.surfaceContainer }]}>
                <Text style={[styles.tagText, { color: colors.textMuted }]}>{dayBlock.tag}</Text>
              </View>
            </View>

            {dayBlock.slots.length === 0 ? (
              <View style={styles.emptyRow}>
                <Text style={[styles.emptySlot, { color: colors.textMuted }]}>
                  No meals planned yet.
                </Text>
                <Pressable
                  onPress={() => navigation.navigate('Discover')}
                  style={[styles.browseBtn, { backgroundColor: colors.surfaceContainer }]}
                >
                  <Text style={[styles.browseText, { color: colors.primary }]}>+ Browse</Text>
                </Pressable>
              </View>
            ) : (
              dayBlock.slots.map((slot, idx) => {
                const recipe = getRecipeBySlug(slot.slug);
                return (
                  <Pressable
                    key={`${slot.slug}-${idx}`}
                    onPress={() => navigation.navigate('RecipeGuide', { slug: recipe.slug })}
                    style={[styles.slotRow, { borderTopColor: colors.border, borderTopWidth: idx > 0 ? 1 : 0 }]}
                  >
                    <Image source={recipe.image} style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.slotLabel, { color: colors.primary }]}>{slot.label}</Text>
                      <Text style={[styles.slotTitle, { color: colors.text }]} numberOfLines={1}>
                        {recipe.title}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => addRecipeIngredientsToGrocery(recipe.ingredients, recipe.title)}
                      hitSlop={8}
                      style={styles.slotIcon}
                    >
                      <Ionicons name="cart-outline" size={18} color={colors.secondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => removeMealSlot(dayBlock.day, idx)}
                      hitSlop={8}
                      style={styles.slotIcon}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </Pressable>
                );
              })
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 16 },
  dayCard: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 14,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dayTitle: { fontSize: 17, fontWeight: '800' },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  tagText: { fontSize: 11, fontWeight: '700' },
  emptyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  emptySlot: { fontSize: 13 },
  browseBtn: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: RADIUS.pill },
  browseText: { fontSize: 12, fontWeight: '700' },
  slotRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  thumb: { width: 52, height: 52, borderRadius: 12 },
  slotLabel: { fontSize: 11, fontWeight: '700' },
  slotTitle: { fontSize: 14, fontWeight: '700', marginTop: 1 },
  slotIcon: { padding: 4 },
});
