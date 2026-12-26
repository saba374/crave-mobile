import React, { useRef } from 'react';
import { View, Text, Image, Pressable, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { RADIUS } from '../theme';

export default function RecipeCard({ recipe, onPress, matchPercent, compact = false }) {
  const { colors, isSaved, toggleSave } = useApp();
  const saved = isSaved(recipe.slug);
  const scale = useRef(new Animated.Value(1)).current;
  const bookmarkScale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.975,
      useNativeDriver: true,
      speed: 45,
      bounciness: 4,
    }).start();
  };

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 35,
      bounciness: 6,
    }).start();
  };

  const handleSavePress = (e) => {
    e.stopPropagation();
    Animated.sequence([
      Animated.spring(bookmarkScale, { toValue: 1.32, useNativeDriver: true, speed: 60 }),
      Animated.spring(bookmarkScale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 8 }),
    ]).start();
    toggleSave(recipe.slug, recipe.title);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={[styles.imageWrap, compact && { height: 150 }]}>
          <Image source={recipe.image} style={styles.image} resizeMode="cover" />
          <View style={[styles.badge, { backgroundColor: colors.badgeBg, borderColor: colors.border }]}>
            <Text style={[styles.badgeText, { color: colors.badgeText }]}>
              {matchPercent != null ? `${matchPercent}% match` : recipe.badge}
            </Text>
          </View>
          <Pressable
            onPress={handleSavePress}
            hitSlop={10}
            style={[styles.heartBtn, { backgroundColor: colors.badgeBg, borderColor: colors.border }]}
          >
            <Animated.View style={{ transform: [{ scale: bookmarkScale }] }}>
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={saved ? colors.primary : colors.badgeText}
              />
            </Animated.View>
          </Pressable>
        </View>

        <View style={styles.body}>
          <Text style={[styles.subtitle, { color: colors.primary }]} numberOfLines={1}>
            {recipe.subtitle}
          </Text>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {recipe.title}
          </Text>
          {!compact ? (
            <Text style={[styles.desc, { color: colors.textMuted }]} numberOfLines={2}>
              {recipe.shortDesc}
            </Text>
          ) : null}
          <View style={styles.footerRow}>
            <View style={styles.metaChip}>
              <Ionicons name="time-outline" size={14} color={colors.textMuted} />
              <Text style={[styles.metaText, { color: colors.textMuted }]}>{recipe.mins} min</Text>
            </View>
            <View style={[styles.catChip, { backgroundColor: colors.surfaceContainer }]}>
              <Text style={[styles.catText, { color: colors.textMuted }]}>
                {recipe.category.charAt(0).toUpperCase() + recipe.category.slice(1)}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#332E2A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  imageWrap: {
    height: 196,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  heartBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 14,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  desc: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  catChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  catText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
