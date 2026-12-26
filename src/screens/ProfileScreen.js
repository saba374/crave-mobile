import React from 'react';
import { View, Text, ScrollView, Pressable, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RECIPES } from '../data/recipes';
import { RADIUS } from '../theme';

const ALL_PREFS = [
  'Pakistani & Halal',
  'Chinese & East Asian',
  'Italian & Pasta',
  'Drinks & Mocktails',
  'Quick Weeknight',
  'Desserts & Baking',
];

export default function ProfileScreen({ navigation }) {
  const {
    colors,
    isDark,
    toggleTheme,
    savedSlugs,
    groceries,
    mealPlan,
    preferences,
    togglePreference,
    user,
    logout,
  } = useApp();
  const plannedCount = mealPlan.reduce((sum, d) => sum + d.slots.length, 0);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Profile</Text>

        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: user ? colors.primary : colors.surfaceContainer }]}>
            {user ? (
              <Text style={{ color: colors.onPrimary, fontSize: 20, fontWeight: '800' }}>
                {(user.name || 'C').charAt(0).toUpperCase()}
              </Text>
            ) : (
              <Ionicons name="person-outline" size={24} color={colors.textMuted} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.text }]}>
              {user ? user.name : 'Guest Chef'}
            </Text>
            <Text style={[styles.email, { color: colors.textMuted }]}>
              {user ? user.email : 'Sign in to personalize your kitchen'}
            </Text>
          </View>
          {user ? (
            <Pressable
              onPress={logout}
              style={[styles.savedBtn, { backgroundColor: colors.surfaceContainer }]}
            >
              <Text style={[styles.savedBtnText, { color: colors.danger }]}>Log Out</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.navigate('Login')}
              style={[styles.savedBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={[styles.savedBtnText, { color: colors.onPrimary }]}>Sign In</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.primary }]}>{savedSlugs.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Saved</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.secondary }]}>{plannedCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Planned</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statVal, { color: colors.text }]}>{groceries.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Groceries</Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Preferences</Text>
        <View style={styles.prefWrap}>
          {ALL_PREFS.map((pref) => {
            const active = preferences.includes(pref);
            return (
              <Pressable
                key={pref}
                onPress={() => togglePreference(pref)}
                style={[
                  styles.prefChip,
                  {
                    backgroundColor: active ? colors.secondaryContainer : colors.card,
                    borderColor: active ? colors.secondary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.prefText,
                    { color: active ? colors.onSecondaryContainer : colors.text },
                  ]}
                >
                  {pref}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance & App</Text>
        <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={colors.primary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.surfaceVariant, true: colors.secondary }}
            />
          </View>
          <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="cloud-offline-outline" size={20} color={colors.secondary} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Offline Recipes</Text>
            </View>
            <Text style={[styles.settingValue, { color: colors.textMuted }]}>{RECIPES.length} bundled</Text>
          </View>
          <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Version</Text>
            </View>
            <Text style={[styles.settingValue, { color: colors.textMuted }]}>1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: '800', marginBottom: 14 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: 14,
  },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '800' },
  email: { fontSize: 12, marginTop: 1 },
  savedBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill },
  savedBtnText: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  statBox: { flex: 1, borderWidth: 1, borderRadius: RADIUS.lg, paddingVertical: 14, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  prefWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  prefChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill, borderWidth: 1 },
  prefText: { fontSize: 12, fontWeight: '700' },
  settingsCard: { borderWidth: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 13 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingLabel: { fontSize: 14, fontWeight: '600' },
  settingValue: { fontSize: 13, fontWeight: '600' },
});
