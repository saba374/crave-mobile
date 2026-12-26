import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Share, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme';

const AISLE_ORDER = ['Produce', 'Pantry & Spices', 'Dairy & Drinks'];

export default function GroceryScreen() {
  const { colors, groceries, addGrocery, toggleGrocery, removeGrocery, clearCheckedGroceries } = useApp();
  const [text, setText] = useState('');

  const grouped = useMemo(() => {
    const map = {};
    AISLE_ORDER.forEach((a) => (map[a] = []));
    groceries.forEach((item) => {
      const key = map[item.aisle] ? item.aisle : 'Pantry & Spices';
      map[key].push(item);
    });
    return AISLE_ORDER.map((aisle) => ({ aisle, items: map[aisle] })).filter((g) => g.items.length > 0);
  }, [groceries]);

  const checkedCount = groceries.filter((g) => g.checked).length;

  const handleAdd = () => {
    if (!text.trim()) return;
    addGrocery(text);
    setText('');
  };

  const handleShare = async () => {
    const body = grouped
      .map(
        (g) =>
          `${g.aisle}:\n${g.items.map((i) => `${i.checked ? '[x]' : '[ ]'} ${i.text}`).join('\n')}`
      )
      .join('\n\n');
    try {
      await Share.share({ title: 'Crave Grocery List', message: `Crave Grocery List\n\n${body}` });
    } catch {}
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Grocery List</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              {groceries.length - checkedCount} remaining · {checkedCount} checked
            </Text>
          </View>
          <View style={styles.headerBtns}>
            <Pressable
              onPress={handleShare}
              style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name="share-outline" size={18} color={colors.text} />
            </Pressable>
            {checkedCount > 0 ? (
              <Pressable
                onPress={clearCheckedGroceries}
                style={[styles.clearBtn, { backgroundColor: colors.surfaceContainer }]}
              >
                <Text style={[styles.clearText, { color: colors.primary }]}>Clear done</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={[styles.addRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Add item (e.g. 2 avocados, oat milk)..."
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.text }]}
            onSubmitEditing={handleAdd}
            returnKeyType="done"
          />
          <Pressable onPress={handleAdd} style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Ionicons name="add" size={20} color={colors.onPrimary} />
          </Pressable>
        </View>

        {grouped.map((group) => (
          <View key={group.aisle} style={styles.group}>
            <Text style={[styles.aisleTitle, { color: colors.secondary }]}>{group.aisle}</Text>
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {group.items.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.itemRow,
                    idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                  ]}
                >
                  <Pressable onPress={() => toggleGrocery(item.id)} style={styles.checkArea}>
                    <Ionicons
                      name={item.checked ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={item.checked ? colors.secondary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.itemText,
                        {
                          color: item.checked ? colors.textMuted : colors.text,
                          textDecorationLine: item.checked ? 'line-through' : 'none',
                        },
                      ]}
                    >
                      {item.text}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => removeGrocery(item.id)} hitSlop={8}>
                    <Ionicons name="close" size={18} color={colors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ))}

        {groceries.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="cart-outline" size={42} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Your grocery list is empty</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 30 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 2 },
  headerBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtn: { paddingHorizontal: 12, height: 36, borderRadius: RADIUS.pill, justifyContent: 'center' },
  clearText: { fontSize: 12, fontWeight: '700' },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingLeft: 12,
    paddingRight: 6,
    height: 48,
    marginBottom: 16,
  },
  input: { flex: 1, fontSize: 14 },
  addBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  group: { marginBottom: 16 },
  aisleTitle: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  card: { borderWidth: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  itemRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12 },
  checkArea: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  itemText: { fontSize: 14, flex: 1 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
});
