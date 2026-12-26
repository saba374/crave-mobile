import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useColorScheme, View, Text, StyleSheet, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { LIGHT_COLORS, DARK_COLORS } from '../theme';
import { INGREDIENT_SUGGESTIONS } from '../data/recipes';

const AppContext = createContext(null);

const THEME_KEY = 'crave-theme';
const SAVED_KEY = 'crave-saved-recipes';
const PREFS_KEY = 'crave-preferences';
const GROCERY_KEY = 'crave-grocery-items';
const PLANNER_KEY = 'crave-meal-plan';
const USER_KEY = 'crave-user';

const DEFAULT_MEAL_PLAN = [
  { day: 'Monday', tag: '0 slots', slots: [] },
  { day: 'Tuesday', tag: '0 slots', slots: [] },
  { day: 'Wednesday', tag: '0 slots', slots: [] },
  { day: 'Thursday', tag: '0 slots', slots: [] },
  { day: 'Friday', tag: '0 slots', slots: [] },
  { day: 'Saturday', tag: '0 slots', slots: [] },
  { day: 'Sunday', tag: '0 slots', slots: [] },
];

const DEFAULT_GROCERIES = [];

const DEFAULT_PREFS = ['Pakistani & Halal', 'Chinese & East Asian', 'Drinks & Mocktails'];
const DEFAULT_SAVED = [];

function guessAisle(text) {
  const lower = (text || '').toLowerCase();
  const matched = INGREDIENT_SUGGESTIONS.find((i) => lower.includes(i.name.toLowerCase()));
  if (matched) {
    if (matched.cat === 'Produce') return 'Produce';
    if (matched.cat === 'Dairy' || matched.cat === 'Drinks') return 'Dairy & Drinks';
    return 'Pantry & Spices';
  }
  if (/milk|yogurt|cream|butter|cheese|tea|coffee|soda|juice|water|ice|boba|matcha|espresso/.test(lower)) {
    return 'Dairy & Drinks';
  }
  if (/onion|garlic|ginger|tomato|mint|basil|coriander|parsley|lemon|lime|mango|chili|pepper|cabbage|carrot|cucumber|avocado|berry|strawberr|scallion|pea/.test(lower)) {
    return 'Produce';
  }
  return 'Pantry & Spices';
}

export function AppProvider({ children }) {
  const systemScheme = useColorScheme();
  const [hydrated, setHydrated] = useState(false);
  const [themePref, setThemePref] = useState('system'); // 'light' | 'dark' | 'system'
  const [savedSlugs, setSavedSlugs] = useState(DEFAULT_SAVED);
  const [preferences, setPreferences] = useState(DEFAULT_PREFS);
  const [groceries, setGroceries] = useState(DEFAULT_GROCERIES);
  const [mealPlan, setMealPlan] = useState(DEFAULT_MEAL_PLAN);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTimer = useRef(null);

  const isDark = themePref === 'system' ? systemScheme === 'dark' : themePref === 'dark';
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  useEffect(() => {
    (async () => {
      try {
        const [t, s, p, g, m, u] = await AsyncStorage.multiGet([
          THEME_KEY, SAVED_KEY, PREFS_KEY, GROCERY_KEY, PLANNER_KEY, USER_KEY,
        ]);
        if (t[1]) setThemePref(t[1]);
        if (s[1]) setSavedSlugs(JSON.parse(s[1]));
        if (p[1]) setPreferences(JSON.parse(p[1]));
        if (g[1]) setGroceries(JSON.parse(g[1]));
        if (m[1]) setMealPlan(JSON.parse(m[1]));
        if (u[1]) setUser(JSON.parse(u[1]));
      } catch {}
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(THEME_KEY, themePref).catch(() => {});
  }, [themePref, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(SAVED_KEY, JSON.stringify(savedSlugs)).catch(() => {});
  }, [savedSlugs, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(PREFS_KEY, JSON.stringify(preferences)).catch(() => {});
  }, [preferences, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(GROCERY_KEY, JSON.stringify(groceries)).catch(() => {});
  }, [groceries, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(PLANNER_KEY, JSON.stringify(mealPlan)).catch(() => {});
  }, [mealPlan, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (user) AsyncStorage.setItem(USER_KEY, JSON.stringify(user)).catch(() => {});
    else AsyncStorage.removeItem(USER_KEY).catch(() => {});
  }, [user, hydrated]);

  const login = useCallback((name, email) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim() || (cleanEmail.split('@')[0] || 'Home Chef');
    setUser({ name: cleanName, email: cleanEmail });
    showToast(`Welcome, ${cleanName}!`);
  }, [showToast]);

  const logout = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setUser(null);
    showToast('Logged out');
  }, [showToast]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    Animated.timing(toastOpacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    toastTimer.current = setTimeout(() => {
      Animated.timing(toastOpacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
        setToast(null);
      });
    }, 2200);
  }, [toastOpacity]);

  const toggleTheme = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setThemePref((prev) => {
      const currentDark = prev === 'system' ? systemScheme === 'dark' : prev === 'dark';
      return currentDark ? 'light' : 'dark';
    });
  }, [systemScheme]);

  const toggleSave = useCallback((slug, title) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSavedSlugs((prev) => {
      const exists = prev.includes(slug);
      showToast(exists ? `Removed from Saved` : `Saved ${title || 'recipe'}`);
      return exists ? prev.filter((s) => s !== slug) : [slug, ...prev];
    });
  }, [showToast]);

  const isSaved = useCallback((slug) => savedSlugs.includes(slug), [savedSlugs]);

  const togglePreference = useCallback((pref) => {
    Haptics.selectionAsync().catch(() => {});
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  }, []);

  const addGrocery = useCallback((text, aisle) => {
    const clean = (text || '').trim();
    if (!clean) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setGroceries((prev) => [
      { id: `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, aisle: aisle || guessAisle(clean), text: clean, checked: false },
      ...prev,
    ]);
    showToast('Added to grocery list');
  }, [showToast]);

  const addRecipeIngredientsToGrocery = useCallback((ingredients, title) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setGroceries((prev) => {
      const existing = new Set(prev.map((i) => i.text.toLowerCase()));
      const additions = [];
      (ingredients || []).forEach((ing, idx) => {
        if (!existing.has(ing.toLowerCase())) {
          additions.push({
            id: `g-${Date.now()}-${idx}`,
            aisle: guessAisle(ing),
            text: ing,
            checked: false,
          });
        }
      });
      if (additions.length === 0) {
        showToast('All ingredients already in list');
        return prev;
      }
      showToast(`Added ${additions.length} items from ${title || 'recipe'}`);
      return [...additions, ...prev];
    });
  }, [showToast]);

  const toggleGrocery = useCallback((id) => {
    Haptics.selectionAsync().catch(() => {});
    setGroceries((prev) => prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)));
  }, []);

  const removeGrocery = useCallback((id) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setGroceries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCheckedGroceries = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setGroceries((prev) => prev.filter((i) => !i.checked));
    showToast('Cleared checked items');
  }, [showToast]);

  const addMealSlot = useCallback((day, label, slug, title) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setMealPlan((prev) => {
      const exists = prev.find((d) => d.day === day);
      if (exists) {
        return prev.map((d) =>
          d.day === day
            ? { ...d, slots: [...d.slots, { label, slug }], tag: `${d.slots.length + 1} slots` }
            : d
        );
      }
      return [...prev, { day, tag: '1 slot', slots: [{ label, slug }] }];
    });
    showToast(`Planned ${title || 'recipe'} for ${day}`);
  }, [showToast]);

  const removeMealSlot = useCallback((day, index) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setMealPlan((prev) =>
      prev.map((d) => {
        if (d.day !== day) return d;
        const nextSlots = d.slots.filter((_, i) => i !== index);
        return { ...d, slots: nextSlots, tag: `${nextSlots.length} slot${nextSlots.length === 1 ? '' : 's'}` };
      })
    );
  }, []);

  return (
    <AppContext.Provider
      value={{
        colors,
        isDark,
        themePref,
        toggleTheme,
        savedSlugs,
        toggleSave,
        isSaved,
        preferences,
        togglePreference,
        groceries,
        addGrocery,
        addRecipeIngredientsToGrocery,
        toggleGrocery,
        removeGrocery,
        clearCheckedGroceries,
        mealPlan,
        addMealSlot,
        removeMealSlot,
        user,
        setUser,
        login,
        logout,
        showToast,
        hydrated,
      }}
    >
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        {children}
        {toast ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.toast,
              { backgroundColor: colors.toastBg, opacity: toastOpacity },
            ]}
          >
            <Text style={[styles.toastText, { color: colors.toastText }]}>{toast}</Text>
          </Animated.View>
        ) : null}
      </View>
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 92,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
