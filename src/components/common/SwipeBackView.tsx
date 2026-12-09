import React, { useMemo, useRef } from 'react';
import { PanResponder, StyleProp, View, ViewStyle } from 'react-native';

interface SwipeBackViewProps {
  children: React.ReactNode;
  onSwipeBack: () => void;
  enabled?: boolean;
  style?: StyleProp<ViewStyle>;
  edgeWidth?: number;
}

/**
 * Left-edge swipe-back wrapper that triggers `onSwipeBack` when the user
 * drags rightward starting near the left screen edge without interfering
 * with vertical scrolling or buttons.
 */
export const SwipeBackView: React.FC<SwipeBackViewProps> = ({
  children,
  onSwipeBack,
  enabled = true,
  style,
  edgeWidth = 34,
}) => {
  const onSwipeBackRef = useRef(onSwipeBack);
  onSwipeBackRef.current = onSwipeBack;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const startXRef = useRef(9999);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (evt, gesture) => {
          if (!enabledRef.current) return false;
          const pageX = evt.nativeEvent.pageX ?? gesture.x0;
          if (pageX <= edgeWidth && gesture.dx > 14 && gesture.dx > Math.abs(gesture.dy) * 1.5) {
            startXRef.current = pageX;
            return true;
          }
          return false;
        },
        onPanResponderRelease: (_evt, gesture) => {
          if (!enabledRef.current) return;
          if (startXRef.current <= edgeWidth && (gesture.dx >= 52 || gesture.vx >= 0.6)) {
            onSwipeBackRef.current();
          }
          startXRef.current = 9999;
        },
        onPanResponderTerminate: () => {
          startXRef.current = 9999;
        },
      }),
    [edgeWidth]
  );

  return (
    <View style={[{ flex: 1 }, style]} {...panResponder.panHandlers}>
      {children}
    </View>
  );
};
