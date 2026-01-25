// components/AnimatedSplashScreen.tsx

import React, { useEffect } from "react";
import { Image, StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Colors from "../constants/colors";

type Props = {
  onFinish: () => void;
};

export default function AnimatedSplashScreen({ onFinish }: Props) {
  const logoScale = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(0);
  const progressOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    // Animation du logo
    logoScale.value = withSequence(
      withTiming(1.2, { duration: 800, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 300 }),
    );

    logoOpacity.value = withTiming(1, { duration: 800 });

    // Animation du texte après le logo
    textOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));

    // Animation de la progress bar après le logo
    progressOpacity.value = withDelay(1000, withTiming(1, { duration: 400 }));

    progressWidth.value = withDelay(
      1200,
      withTiming(100, { duration: 2500, easing: Easing.out(Easing.quad) }),
    );

    // Disparition finale FLUIDE de tout l'écran
    setTimeout(() => {
      containerOpacity.value = withTiming(0, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      });
    }, 3800);

    // Terminer l'animation après la disparition
    setTimeout(() => {
      runOnJS(onFinish)();
    }, 4500);
  }, []);

  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      opacity: containerOpacity.value,
    };
  });

  const animatedLogoStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: logoScale.value }],
      opacity: logoOpacity.value,
    };
  });

  const animatedTextStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
    };
  });

  const animatedProgressContainerStyle = useAnimatedStyle(() => {
    return {
      opacity: progressOpacity.value,
    };
  });

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressWidth.value}%`,
    };
  });

  return (
    <Animated.View style={[styles.container, animatedContainerStyle]}>
      {/* Logo animé */}
      <Animated.View style={animatedLogoStyle}>
        <Image
          source={require("../assets/images/GUARDIFY-LOGO.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      {/* Texte "Guardify" */}
      <Animated.View style={animatedTextStyle}>
        <Text style={styles.title}>Guardify</Text>
        <Text style={styles.subtitle}>Ne perdez plus rien</Text>
      </Animated.View>

      {/* Progress Bar */}
      <Animated.View
        style={[styles.progressContainer, animatedProgressContainerStyle]}
      >
        <Animated.View style={[styles.progressBar, animatedProgressStyle]} />
      </Animated.View>

      {/* Version en bas */}
      <Animated.View style={[styles.footer, animatedTextStyle]}>
        <Text style={styles.version}>Version 1.0.0</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 220,
    height: 220,
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: "center",
    marginBottom: 60,
  },
  progressContainer: {
    width: "70%",
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  footer: {
    position: "absolute",
    bottom: 40,
  },
  version: {
    fontSize: 12,
    color: Colors.text.light,
  },
});
