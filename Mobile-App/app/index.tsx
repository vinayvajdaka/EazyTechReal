import { View, Text, StyleSheet, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { router } from "expo-router";

export default function IntroScreen() {
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslate = useRef(new Animated.Value(16)).current;
  const lineOpacity = useRef(new Animated.Value(0)).current;
  const overlayOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Fade + slide in content
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();

    Animated.timing(contentTranslate, {
      toValue: 0,
      duration: 1200,
      useNativeDriver: true,
    }).start();

    // Line fade in
    setTimeout(() => {
      Animated.timing(lineOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    }, 800);

    // Fade out overlay
    setTimeout(() => {
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    }, 2000);

    // Navigate to login
    const navTimer = setTimeout(() => {
      router.replace("/login");
    }, 3000);

    return () => clearTimeout(navTimer);
  }, []);

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      {/* Glow */}
      

      <Animated.View
        style={[
          styles.content,
          {
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslate }],
          },
        ]}
      >
        <Text style={styles.logo}>EazyTech</Text>

        <Animated.Text style={[styles.line, { opacity: lineOpacity }]}>
          When Education Meets Modern Technology
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  
  content: {
    alignItems: "center",
  },
  logo: {
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 1,
    color: "#ffffff",
    marginBottom: 14,
  },
  line: {
    fontSize: 14,
    letterSpacing: 1.5,
    color: "#7c83ff",
  },
});
