import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  cancelAnimation,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, G, Mask, Path, Rect, type GProps } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

export interface AnimatedSplashOverlayProps {
  isAppReady: boolean;
  fontsReady?: boolean;
  onReadyToReveal: () => void;
  onFinish: () => void;
}

type AnimatedGProps = GProps & {
  matrix?: number[];
};

const AnimatedG = Animated.createAnimatedComponent(
  G as React.ComponentType<AnimatedGProps>
);

const MASK_REVEAL = 'white';
const MASK_CONCEAL = 'black';

const HOLD_BEFORE_EXIT_MS = 1800;
const EXIT_DURATION_MS = 350;

function buildPivotMatrix(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  rotateDeg: number,
  scaleX: number,
  scaleY: number
): number[] {
  'worklet';
  const rad = (rotateDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const a = cos * scaleX;
  const b = sin * scaleX;
  const c = -sin * scaleY;
  const d = cos * scaleY;
  const e = cx + tx - a * cx - c * cy;
  const f = cy + ty - b * cx - d * cy;
  return [a, b, c, d, e, f];
}

export function AnimatedSplashOverlay({
  isAppReady,
  fontsReady = true,
  onReadyToReveal,
  onFinish,
}: AnimatedSplashOverlayProps) {
  const { colors, fontFamily, spacing } = useTheme();
  const reducedMotion = useReducedMotion();

  const [isExiting, setIsExiting] = useState(false);
  const [cycleCompleted, setCycleCompleted] = useState(false);
  const hasRevealedRef = useRef(false);
  const hasStartedExitRef = useRef(false);
  const hasFinishedRef = useRef(false);
  const hasStartedWordmarkRef = useRef(false);

  const finishOnce = useCallback(() => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    onFinish();
  }, [onFinish]);

  const basketProgress = useSharedValue(reducedMotion ? 1 : 0);
  const handleProgress = useSharedValue(reducedMotion ? 1 : 0);
  const produceProgress = useSharedValue(reducedMotion ? 1 : 0);
  const leafProgress = useSharedValue(reducedMotion ? 1 : 0);
  const speedProgress = useSharedValue(reducedMotion ? 1 : 0);
  const lockPulse = useSharedValue(1);
  const wordmarkOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const wordmarkTranslateY = useSharedValue(reducedMotion ? 0 : 18);
  const overlayOpacity = useSharedValue(1);
  const logoScale = useSharedValue(1);

  const handleLayout = useCallback(() => {
    if (hasRevealedRef.current) return;
    hasRevealedRef.current = true;
    onReadyToReveal();
  }, [onReadyToReveal]);

  useEffect(() => {
    if (reducedMotion) {
      const timer = setTimeout(() => setCycleCompleted(true), 250);
      return () => clearTimeout(timer);
    }

    basketProgress.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.cubic),
    });
    handleProgress.value = withDelay(
      140,
      withTiming(1, { duration: 600, easing: Easing.bezier(0.22, 1.15, 0.36, 1) })
    );
    leafProgress.value = withDelay(
      220,
      withTiming(1, { duration: 650, easing: Easing.bezier(0.22, 1, 0.36, 1) })
    );
    produceProgress.value = withDelay(
      260,
      withTiming(1, { duration: 600, easing: Easing.bezier(0.34, 1.56, 0.64, 1) })
    );
    speedProgress.value = withDelay(
      420,
      withTiming(1, { duration: 450, easing: Easing.bezier(0.34, 1.25, 0.64, 1) })
    );
    lockPulse.value = withDelay(
      880,
      withSequence(
        withTiming(1.04, { duration: 140, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 180, easing: Easing.inOut(Easing.quad) })
      )
    );

    const timer = setTimeout(() => setCycleCompleted(true), HOLD_BEFORE_EXIT_MS);
    return () => {
      clearTimeout(timer);
      cancelAnimation(basketProgress);
      cancelAnimation(handleProgress);
      cancelAnimation(leafProgress);
      cancelAnimation(produceProgress);
      cancelAnimation(speedProgress);
      cancelAnimation(lockPulse);
    };
  }, [
    basketProgress,
    handleProgress,
    leafProgress,
    lockPulse,
    produceProgress,
    reducedMotion,
    speedProgress,
  ]);

  useEffect(() => {
    if (reducedMotion || !fontsReady || hasStartedWordmarkRef.current) return;
    hasStartedWordmarkRef.current = true;
    wordmarkOpacity.value = withDelay(
      760,
      withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) })
    );
    wordmarkTranslateY.value = withDelay(
      760,
      withTiming(0, { duration: 420, easing: Easing.out(Easing.cubic) })
    );
    return () => {
      cancelAnimation(wordmarkOpacity);
      cancelAnimation(wordmarkTranslateY);
    };
  }, [fontsReady, reducedMotion, wordmarkOpacity, wordmarkTranslateY]);

  useEffect(() => {
    if (!isAppReady || !cycleCompleted || hasStartedExitRef.current) return;
    hasStartedExitRef.current = true;
    setIsExiting(true);

    const duration = reducedMotion ? 200 : EXIT_DURATION_MS;
    const easing = Easing.out(Easing.cubic);
    if (!reducedMotion) {
      logoScale.value = withTiming(0.95, { duration, easing });
    }
    overlayOpacity.value = withTiming(0, { duration, easing }, (finished) => {
      if (finished) {
        scheduleOnRN(finishOnce);
      }
    });

    const fallbackTimer = setTimeout(finishOnce, duration + 120);
    return () => {
      clearTimeout(fallbackTimer);
      cancelAnimation(overlayOpacity);
      cancelAnimation(logoScale);
    };
  }, [cycleCompleted, finishOnce, isAppReady, logoScale, overlayOpacity, reducedMotion]);

  const basketAnimatedProps = useAnimatedProps(() => {
    const p = basketProgress.value;
    return {
      matrix: buildPivotMatrix(
        256,
        267,
        0,
        interpolate(p, [0, 1], [72, 0]),
        interpolate(p, [0, 1], [-8, 0]),
        interpolate(p, [0, 1], [0.85, 1]),
        interpolate(p, [0, 1], [0.85, 1])
      ),
      opacity: interpolate(p, [0, 0.45, 1], [0, 1, 1], Extrapolation.CLAMP),
    };
  });

  const handleAnimatedProps = useAnimatedProps(() => {
    const p = handleProgress.value;
    return {
      matrix: buildPivotMatrix(
        256,
        179,
        0,
        interpolate(p, [0, 1], [-100, 0]),
        interpolate(p, [0, 1], [12, 0], Extrapolation.CLAMP),
        1,
        1
      ),
      opacity: interpolate(p, [0, 0.4, 1], [0, 1, 1], Extrapolation.CLAMP),
    };
  });

  const produceAnimatedProps = useAnimatedProps(() => {
    const p = produceProgress.value;
    const s = interpolate(p, [0, 1], [0.65, 1]);
    return {
      matrix: buildPivotMatrix(
        212,
        165,
        interpolate(p, [0, 1], [-80, 0], Extrapolation.CLAMP),
        interpolate(p, [0, 1], [-90, 0]),
        interpolate(p, [0, 1], [-24, 0], Extrapolation.CLAMP),
        s,
        s
      ),
      opacity: interpolate(p, [0, 0.4, 1], [0, 1, 1], Extrapolation.CLAMP),
    };
  });

  const leafAnimatedProps = useAnimatedProps(() => {
    const p = leafProgress.value;
    const s = interpolate(p, [0, 1], [0.7, 1]);
    return {
      matrix: buildPivotMatrix(
        348,
        210,
        interpolate(p, [0, 1], [100, 0]),
        interpolate(p, [0, 1], [-80, 0]),
        interpolate(p, [0, 1], [32, 0]),
        s,
        s
      ),
      opacity: interpolate(p, [0, 0.4, 1], [0, 1, 1], Extrapolation.CLAMP),
    };
  });

  const speedAnimatedProps = useAnimatedProps(() => {
    const p = speedProgress.value;
    return {
      matrix: buildPivotMatrix(
        160,
        260,
        interpolate(p, [0, 1], [-120, 0]),
        0,
        0,
        1,
        1
      ),
      opacity: interpolate(p, [0, 0.35, 1], [0, 1, 1], Extrapolation.CLAMP),
    };
  });

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const logoWrapperAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value * lockPulse.value }],
  }));

  const wordmarkAnimatedStyle = useAnimatedStyle(() => ({
    opacity: wordmarkOpacity.value,
    transform: [{ translateY: wordmarkTranslateY.value }],
  }));

  return (
    <Animated.View
      onLayout={handleLayout}
      pointerEvents={isExiting ? 'none' : 'auto'}
      accessibilityLabel={APP_STRINGS.appName}
      accessibilityRole="image"
      style={[
        StyleSheet.absoluteFill,
        styles.overlay,
        { backgroundColor: colors.surface.default },
        overlayAnimatedStyle,
      ]}>
      <Animated.View style={[styles.logoWrapper, { gap: spacing.xs }, logoWrapperAnimatedStyle]}>
        <Svg width={160} height={116} viewBox="55 70 400 280" style={styles.svgOverflow}>
          <Defs>
            <Mask id="spBasketMask" x="-200" y="-200" width="900" height="900" maskUnits="userSpaceOnUse">
              <Rect x="-200" y="-200" width="900" height="900" fill={MASK_REVEAL} />
              <Path
                d="M256 124c14 0 24 10 24 24v66c0 14-10 24-24 24s-24-10-24-24v-66c0-14 10-24 24-24z"
                fill={MASK_CONCEAL}
              />
              <Path
                d="M286 294c-10-32 4-76 38-98"
                fill="none"
                stroke={MASK_CONCEAL}
                strokeWidth={14}
                strokeLinecap="round"
              />
            </Mask>
            <Mask id="spLeafMask" x="-200" y="-200" width="900" height="900" maskUnits="userSpaceOnUse">
              <Rect x="-200" y="-200" width="900" height="900" fill={MASK_REVEAL} />
              <Path
                d="M282 280c12-38 42-68 86-88"
                fill="none"
                stroke={MASK_CONCEAL}
                strokeWidth={7}
                strokeLinecap="round"
              />
            </Mask>
          </Defs>

          <G transform="translate(256 256) scale(1.18) translate(-252 -274)">
            <AnimatedG animatedProps={produceAnimatedProps} fill={colors.brandMark.gold}>
              <Path d="M180 184c-8-14-2-26 10-28 12-2 22 8 24 22l2 10h-32l-4-4z" />
              <Path d="M184 156l-10-12 8-4 8 12 4-14 8 2-4 14 10-8 4 6-14 10z" />
              <Path d="M222 188c0-12 8-20 18-18 6 1 10 6 12 12 2-6 8-10 14-8 8 2 10 10 8 18h-52z" />
            </AnimatedG>
            <AnimatedG animatedProps={basketAnimatedProps}>
              <Path
                d="M148 198h216c10 0 16 8 16 16 0 8-6 14-14 15l-24 84c-4 14-16 23-30 23H200c-14 0-26-9-30-23l-24-84c-8-1-14-7-14-15 0-8 6-16 16-16z"
                fill={colors.brandMark.crimson}
                mask="url(#spBasketMask)"
              />
            </AnimatedG>
            <AnimatedG animatedProps={handleAnimatedProps}>
              <Rect x={242} y={130} width={28} height={98} rx={14} fill={colors.brand.primary} />
            </AnimatedG>
            <AnimatedG animatedProps={speedAnimatedProps} fill={colors.brandMark.gold}>
              <Rect x={92} y={232} width={26} height={12} rx={6} />
              <Rect x={128} y={232} width={90} height={12} rx={6} />
              <Rect x={148} y={256} width={94} height={12} rx={6} />
              <Rect x={124} y={280} width={26} height={12} rx={6} />
              <Rect x={160} y={280} width={60} height={12} rx={6} />
            </AnimatedG>
            <AnimatedG animatedProps={leafAnimatedProps}>
              <Path
                d="M286 286c-14-42 10-92 54-114 26-13 52-18 72-36 8 36 4 76-20 100-22 22-56 26-84 30-10 2-18 10-22 20z"
                fill={colors.brandMark.gold}
                mask="url(#spLeafMask)"
              />
            </AnimatedG>
          </G>
        </Svg>

        {fontsReady ? (
          <Animated.View style={[styles.wordmarkRow, wordmarkAnimatedStyle]}>
            <ThemedText style={[styles.wordmarkText, { fontFamily: fontFamily.bold }]}>
              <ThemedText
                style={[styles.wordmarkText, { fontFamily: fontFamily.bold, color: colors.brandMark.crimson }]}>
                {APP_STRINGS.brandWordFirst}
              </ThemedText>
              {' '}
              <ThemedText
                style={[styles.wordmarkText, { fontFamily: fontFamily.bold, color: colors.brandMark.gold }]}>
                {APP_STRINGS.brandWordSecond}
              </ThemedText>
              <ThemedText
                style={[styles.wordmarkText, { fontFamily: fontFamily.bold, color: colors.brand.primary }]}>
                {` - ${APP_STRINGS.driverBadge}`}
              </ThemedText>
            </ThemedText>
          </Animated.View>
        ) : (
          <View style={styles.wordmarkPlaceholder} />
        )}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgOverflow: {
    overflow: 'visible',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    direction: 'rtl',
  },
  wordmarkPlaceholder: {
    height: 44,
  },
  wordmarkText: {
    fontSize: 30,
    lineHeight: 42,
    textAlign: 'center',
    writingDirection: 'rtl',
    includeFontPadding: false,
  },
});
