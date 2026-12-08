import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Platform, BackHandler, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

// Screens
import { HomeScreen } from '../screens/HomeScreen';
import { BibleScreen } from '../screens/BibleScreen';
import { PrayerScreen } from '../screens/PrayerScreen';
import { FinanceScreen } from '../screens/FinanceScreen';
import { HabitsScreen } from '../screens/HabitsScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { AuthScreen } from '../screens/AuthScreen';

// Icons
import {
  Compass,
  BookOpen,
  Heart,
  Wallet,
  Zap,
  Flame,
} from 'lucide-react-native';

const Tab = createBottomTabNavigator();

export const RootNavigator: React.FC = () => {
  const { theme, settings, habitStats, bibleProgress, user } = useApp();
  const insets = useSafeAreaInsets();
  const isTamil = settings.displayLanguage === 'ta';
  const navigationRef = useNavigationContainerRef<any>();
  const currentRouteNameRef = useRef<string>('Home');

  useEffect(() => {
    const onBackPress = () => {
      const currentRoute = navigationRef.getCurrentRoute()?.name;
      if (currentRoute && currentRoute !== 'Home') {
        navigationRef.navigate('Home' as never);
        return true;
      }
      return false;
    };

    const backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.history.pushState({ tab: 'Home' }, '', window.location.href);
      } catch {}

      const onPopState = () => {
        const currentRoute = navigationRef.getCurrentRoute()?.name;
        if (currentRoute && currentRoute !== 'Home') {
          navigationRef.navigate('Home' as never);
          try {
            window.history.pushState({ tab: 'Home' }, '', window.location.href);
          } catch {}
        } else {
          try {
            window.history.pushState({ tab: 'Home' }, '', window.location.href);
          } catch {}
        }
      };

      window.addEventListener('popstate', onPopState);
      return () => {
        backHandlerSubscription.remove();
        window.removeEventListener('popstate', onPopState);
      };
    }

    return () => {
      backHandlerSubscription.remove();
    };
  }, []);

  if (!user) {
    return <AuthScreen isMandatory={true} />;
  }

  const webGlassTabStyle: any =
    Platform.OS === 'web'
      ? {
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        }
      : {};

  const bottomOffset = Math.max(insets.bottom, 10);

  return (
    <NavigationContainer
      ref={navigationRef}
      onStateChange={() => {
        const routeName = navigationRef.getCurrentRoute()?.name || 'Home';
        currentRouteNameRef.current = routeName;
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          try {
            window.history.pushState({ tab: routeName }, '', window.location.href);
          } catch {}
        }
      }}
    >
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'none',
          lazy: true,
          freezeOnBlur: true,
          tabBarHideOnKeyboard: true,
          sceneStyle: {
            backgroundColor: theme.background,
          },
          tabBarButton: (props: any) => {
            const { ref, ...rest } = props;
            return (
              <Pressable
                {...rest}
                android_ripple={null}
                style={({ pressed }) => [
                  props.style,
                  { opacity: pressed ? 0.65 : 1 },
                ]}
              />
            );
          },
          tabBarStyle: {
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: bottomOffset,
            height: 66,
            paddingTop: 8,
            paddingBottom: 8,
            paddingHorizontal: 4,
            borderRadius: 24,
            backgroundColor: theme.glassTabBar,
            borderTopWidth: 1,
            borderWidth: 1,
            borderColor: theme.glassTabBarBorder,
            borderTopColor: theme.glassBorderTop,
            shadowColor: theme.isDark ? '#000000' : '#0F172A',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: theme.isDark ? 0.45 : 0.12,
            shadowRadius: 20,
            elevation: 10,
            ...webGlassTabStyle,
          },
          tabBarActiveTintColor: theme.tabBarActive,
          tabBarInactiveTintColor: theme.tabBarInactive,
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            marginTop: 2,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: isTamil ? 'பயணம்' : 'Journey',
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: theme.primary + '24',
                    borderColor: theme.primary + '55',
                    borderWidth: 1,
                  },
                ]}
              >
                <Compass size={19} color={color} />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Bible"
          component={BibleScreen}
          options={{
            tabBarLabel: isTamil ? 'வேதாகமம்' : 'Bible',
            tabBarBadge: (bibleProgress?.totalPercentage || 0) > 0 ? `${bibleProgress.totalPercentage}%` : undefined,
            tabBarBadgeStyle: {
              backgroundColor: theme.primary,
              color: '#000',
              fontSize: 9,
              fontWeight: '800',
            },
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: theme.primary + '24',
                    borderColor: theme.primary + '55',
                    borderWidth: 1,
                  },
                ]}
              >
                <BookOpen size={19} color={color} />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Prayer"
          component={PrayerScreen}
          options={{
            tabBarLabel: isTamil ? 'ஜெபம்' : 'Prayers',
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: theme.primary + '24',
                    borderColor: theme.primary + '55',
                    borderWidth: 1,
                  },
                ]}
              >
                <Heart size={19} color={color} />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Finance"
          component={FinanceScreen}
          options={{
            tabBarLabel: isTamil ? 'செலவுகள்' : 'Expenses',
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: theme.primary + '24',
                    borderColor: theme.primary + '55',
                    borderWidth: 1,
                  },
                ]}
              >
                <Wallet size={19} color={color} />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="Habits"
          component={HabitsScreen}
          options={{
            tabBarLabel: isTamil ? 'பழக்கங்கள்' : 'Habits',
            tabBarBadge: habitStats.completedToday > 0 ? `${habitStats.completedToday}/${habitStats.totalHabits}` : undefined,
            tabBarBadgeStyle: {
              backgroundColor: '#8B5CF6',
              color: '#FFF',
              fontSize: 9,
              fontWeight: '800',
            },
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: '#8B5CF628',
                    borderColor: '#8B5CF660',
                    borderWidth: 1,
                  },
                ]}
              >
                <Zap size={19} color={focused ? '#A78BFA' : color} />
              </View>
            ),
          }}
        />

        <Tab.Screen
          name="More"
          component={MoreScreen}
          options={{
            tabBarLabel: isTamil ? 'கூடுதல்' : 'More',
            tabBarIcon: ({ color, focused }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused && {
                    backgroundColor: theme.primary + '24',
                    borderColor: theme.primary + '55',
                    borderWidth: 1,
                  },
                ]}
              >
                <Flame size={19} color={color} />
              </View>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  iconWrapper: {
    width: 36,
    height: 28,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
