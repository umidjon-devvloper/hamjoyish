import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { colors } from '@/lib/theme';

const THUMB = 28;

/** Two-thumb slider over a price histogram. Values snap to `step`. */
export function RangeSlider({
  min,
  max,
  step,
  low,
  high,
  onChange,
  bars,
}: {
  min: number;
  max: number;
  step: number;
  low: number;
  high: number;
  onChange: (low: number, high: number) => void;
  /** Relative heights (0..1) of the histogram bars drawn above the track. */
  bars: number[];
}) {
  const [width, setWidth] = useState(0);
  // Pan handlers are created once, so they read the latest props through this ref.
  const state = useRef({ low, high, width, min, max, step, onChange, startLow: low, startHigh: high });
  Object.assign(state.current, { low, high, width, min, max, step, onChange });

  const toX = (v: number) => ((v - min) / (max - min)) * width;
  const fromDx = (start: number, dx: number) => {
    const s = state.current;
    const raw = start + (dx / (s.width || 1)) * (s.max - s.min);
    return Math.min(s.max, Math.max(s.min, Math.round(raw / s.step) * s.step));
  };

  const make = (which: 'low' | 'high') =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        state.current.startLow = state.current.low;
        state.current.startHigh = state.current.high;
      },
      onPanResponderMove: (_, g) => {
        const s = state.current;
        if (which === 'low') s.onChange(Math.min(fromDx(s.startLow, g.dx), s.high - s.step), s.high);
        else s.onChange(s.low, Math.max(fromDx(s.startHigh, g.dx), s.low + s.step));
      },
    });
  const lowPan = useRef(make('low')).current;
  const highPan = useRef(make('high')).current;

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width - THUMB);
  const lowX = toX(low);
  const highX = toX(high);

  return (
    <View onLayout={onLayout}>
      <View style={styles.hist} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {bars.map((b, i) => {
          const at = min + ((i + 0.5) / bars.length) * (max - min);
          const inside = at >= low && at <= high;
          return <View key={i} style={[styles.bar, { height: Math.max(4, b * 54), backgroundColor: inside ? colors.green : colors.border }]} />;
        })}
      </View>
      <View style={styles.trackWrap}>
        <View style={styles.track} />
        <View style={[styles.fill, { left: THUMB / 2 + lowX, width: Math.max(0, highX - lowX) }]} />
        <View
          {...lowPan.panHandlers}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Eng kam narx"
          accessibilityValue={{ min, max, now: low }}
          hitSlop={12}
          style={[styles.thumb, { left: lowX }]}
        />
        <View
          {...highPan.panHandlers}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Eng koʻp narx"
          accessibilityValue={{ min, max, now: high }}
          hitSlop={12}
          style={[styles.thumb, { left: highX }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hist: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 54, paddingHorizontal: THUMB / 2 },
  bar: { flex: 1, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  trackWrap: { height: THUMB, marginTop: 4, justifyContent: 'center' },
  track: { position: 'absolute', left: THUMB / 2, right: THUMB / 2, height: 4, borderRadius: 2, backgroundColor: colors.field },
  fill: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: colors.green },
  thumb: {
    position: 'absolute', top: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: colors.white,
    borderWidth: 2, borderColor: colors.green,
    shadowColor: colors.ink, shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
});
