import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View, Platform, BackHandler, Pressable } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { useBackNavigation } from '../context/BackNavigationContext';
import { SwipeBackView } from '../components/common/SwipeBackView';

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
  const { runRegisteredBackHandlers } = useBackNavigation();
  const insets = useSafeAreaInsets();
  const navigationRef = useNavigationContainerRef<any>();
  const currentRouteNameRef = useRef<string>('Home');
  const tabHistoryRef = useRef<string[]>(['Home']);
  const isPoppingBackRef = useRef(false);

  const handleBackAction = useCallback(() => {
    if (runRegisteredBackHandlers()) {
      return true;
    }

    const hist = tabHistoryRef.current;
    if (hist.length > 1) {
      const nextHist = hist.slice(0, -1);
      const prevTab = nextHist[nextHist.length - 1] || 'Home';
      tabHistoryRef.current = nextHist;
      isPoppingBackRef.current = true;
      navigationRef.navigate(prevTab as never);
      return true;
    }

    const currentRoute = navigationRef.getCurrentRoute()?.name;
    if (currentRoute && currentRoute !== 'Home') {
      tabHistoryRef.current = ['Home'];
      isPoppingBackRef.current = true;
      navigationRef.navigate('Home' as never);
      return true;
    }

    return false;
  }, [navigationRef, runRegisteredBackHandlers]);

  useEffect(() => {
    const backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', handleBackAction);

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.history.pushState({ tab: 'Home' }, '', window.location.href);
      } catch { }

      const onPopState = () => {
        handleBackAction();
        try {
          window.history.pushState({ tab: currentRouteNameRef.current || 'Home' }, '', window.location.href);
        } catch { }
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
  }, [handleBackAction]);

  if (!user) {
    return <AuthScreen isMandatory={true} />;
  }

  const webGlassTabStyle: any =
    Platform.OS === 'web'
      ? {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }
      : {};

  const bottomPadding = Math.max(insets.bottom, 6);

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
        size={18}
        strokeWidth={focused ? 2.2 : 1.8}
        color={focused ? '#090A0E' : theme.tabBarInactive}
      />
    </View>
  );

  return (
    <SwipeBackView onSwipeBack={handleBackAction}>
      <NavigationContainer
        ref={navigationRef}
        onStateChange={() => {
          const routeName = navigationRef.getCurrentRoute()?.name || 'Home';
          currentRouteNameRef.current = routeName;
          if (isPoppingBackRef.current) {
            isPoppingBackRef.current = false;
          } else {
            const hist = tabHistoryRef.current;
            if (hist[hist.length - 1] !== routeName) {
              tabHistoryRef.current = [...hist.slice(-11), routeName];
            }
          }
          if (Platform.OS === 'web' && typeof window !== 'undefined') {
            try {
              window.history.pushState({ tab: routeName }, '', window.location.href);
            } catch { }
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
              backgroundColor: theme.glassTabBar,
              borderTopWidth: 0,
              height: 54 + bottomPadding,
              paddingTop: 6,
              paddingBottom: bottomPadding,
              paddingHorizontal: 8,
              elevation: 0,
              shadowOpacity: 0,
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
    </SwipeBackView>
  );
};

const styles = StyleSheet.create({
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBubble: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
