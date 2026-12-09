import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Platform, BackHandler, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';

import { HomeScreen } from '../screens/HomeScreen';
import { BibleScreen } from '../screens/BibleScreen';
import { PrayerScreen } from '../screens/PrayerScreen';
import { FinanceScreen } from '../screens/FinanceScreen';
import { HabitsScreen } from '../screens/HabitsScreen';
import { MoreScreen } from '../screens/MoreScreen';
import { AuthScreen } from '../screens/AuthScreen';

import {
  Compass,
  BookOpen,
  Heart,
  Wallet,
  Zap,
  LayoutGrid,
} from 'lucide-react-native';

const Tab = createBottomTabNavigator();

export const RootNavigator: React.FC = () => {
  const { theme, user } = useApp();
  const insets = useSafeAreaInsets();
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
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }
      : {};

  const bottomOffset = Math.max(insets.bottom, 12);

  const renderTabIcon = (IconComponent: any, focused: boolean) => (
    <View
      style={[
        styles.iconBubble,
        focused && {
          backgroundColor: theme.primary,
        },
      ]}
    >
      <IconComponent
        size={20}
        strokeWidth={focused ? 2.2 : 1.8}
        color={focused ? '#090C12' : theme.tabBarInactive}
      />
    </View>
  );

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
        id={undefined}
        screenOptions={{
          headerShown: false,
          animation: 'none',
          lazy: true,
          freezeOnBlur: true,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,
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
                  styles.tabButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              />
            );
          },
          tabBarStyle: {
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: bottomOffset,
            height: 64,
            paddingTop: 0,
            paddingBottom: 0,
            paddingHorizontal: 8,
            borderRadius: 999,
            backgroundColor: theme.glassTabBar,
            borderTopWidth: 1,
            borderWidth: 1,
            borderColor: theme.glassTabBarBorder,
            borderTopColor: theme.glassTabBarBorder,
            shadowColor: theme.isDark ? '#000000' : '#0F172A',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: theme.isDark ? 0.45 : 0.12,
            shadowRadius: 20,
            elevation: 10,
            ...webGlassTabStyle,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(Compass, focused),
          }}
        />
        <Tab.Screen
          name="Bible"
          component={BibleScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(BookOpen, focused),
          }}
        />
        <Tab.Screen
          name="Prayer"
          component={PrayerScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(Heart, focused),
          }}
        />
        <Tab.Screen
          name="Finance"
          component={FinanceScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(Wallet, focused),
          }}
        />
        <Tab.Screen
          name="Habits"
          component={HabitsScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(Zap, focused),
          }}
        />
        <Tab.Screen
          name="More"
          component={MoreScreen}
          options={{
            tabBarIcon: ({ focused }) => renderTabIcon(LayoutGrid, focused),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
  },
  iconBubble: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
