import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider, useApp } from './src/context/AppContext';
import DiscoverScreen from './src/screens/DiscoverScreen';
import PantryScreen from './src/screens/PantryScreen';
import PlannerScreen from './src/screens/PlannerScreen';
import GroceryScreen from './src/screens/GroceryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import RecipeGuideScreen from './src/screens/RecipeGuideScreen';
import SavedScreen from './src/screens/SavedScreen';
import LoginScreen from './src/screens/LoginScreen';
import QuickRecipesScreen from './src/screens/QuickRecipesScreen';
import MoodRecommenderScreen from './src/screens/MoodRecommenderScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const { colors, groceries } = useApp();
  const remaining = groceries.filter((g) => !g.checked).length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'restaurant-outline';
          if (route.name === 'Discover') iconName = focused ? 'flame' : 'flame-outline';
          else if (route.name === 'Pantry') iconName = focused ? 'basket' : 'basket-outline';
          else if (route.name === 'Planner') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Grocery') iconName = focused ? 'cart' : 'cart-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size - 1} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Pantry" component={PantryScreen} />
      <Tab.Screen name="Planner" component={PlannerScreen} />
      <Tab.Screen
        name="Grocery"
        component={GroceryScreen}
        options={{
          tabBarBadge: remaining > 0 ? remaining : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.primary, color: colors.onPrimary, fontSize: 10 },
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { colors, isDark } = useApp();
  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.surface,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.surface,
          card: colors.card,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  const linking = {
    prefixes: ['crave://'],
    config: {
      screens: {
        MainTabs: {
          screens: {
            Discover: '',
            Pantry: 'pantry',
            Planner: 'planner',
            Grocery: 'grocery',
            Profile: 'profile',
          },
        },
        RecipeGuide: 'recipe/:slug',
        Saved: 'saved',
        Login: 'login',
        QuickRecipes: 'quick',
        MoodRecommender: 'moods',
      },
    },
  };

  return (
    <NavigationContainer theme={navTheme} linking={linking}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.surface },
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="RecipeGuide" component={RecipeGuideScreen} />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ animation: 'fade_from_bottom' }}
        />
        <Stack.Screen
          name="Saved"
          component={SavedScreen}
          options={{
            headerShown: true,
            title: 'Saved Recipes',
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="QuickRecipes"
          component={QuickRecipesScreen}
          options={{
            headerShown: true,
            title: 'Quick Recipes',
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
        <Stack.Screen
          name="MoodRecommender"
          component={MoodRecommenderScreen}
          options={{
            headerShown: true,
            title: 'Mood Recommender',
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerShadowVisible: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}
