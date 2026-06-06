import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'MangoFest'>;

interface AnimatedMango {
  id: number;
  left: Animated.Value;
  top: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
}

export function MangoFestScreen({ navigation }: Props) {
  const dimensions = useWindowDimensions();
  const isLargeScreen = dimensions.width > 600;
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const buttonPulse = useRef(new Animated.Value(1)).current;
  const titleRotate = useRef(new Animated.Value(0)).current;
  const mangos = useRef<AnimatedMango[]>([]).current;

  // Create animated mangos - Responsive positions
  useEffect(() => {
    const mangoCount = isLargeScreen ? 4 : 3;
    const mangoPositions = [
      { id: 1, initialLeft: -60, initialTop: 80 },
      { id: 2, initialLeft: dimensions.width - 40, initialTop: 120 },
      { id: 3, initialLeft: 30, initialTop: dimensions.height - 250 },
      { id: 4, initialLeft: dimensions.width - 80, initialTop: dimensions.height - 200 },
    ].slice(0, mangoCount);

    mangoPositions.forEach((pos) => {
      const mango: AnimatedMango = {
        id: pos.id,
        left: new Animated.Value(pos.initialLeft),
        top: new Animated.Value(pos.initialTop),
        opacity: new Animated.Value(0),
        scale: new Animated.Value(0),
      };
      mangos.push(mango);

      // Animate each mango with smooth bob effect
      Animated.sequence([
        Animated.delay(pos.id * 150),
        Animated.parallel([
          Animated.timing(mango.opacity, {
            toValue: 0.7,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(mango.scale, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
        Animated.loop(
          Animated.sequence([
            Animated.timing(mango.top, {
              toValue: pos.initialTop + 20,
              duration: 2000,
              useNativeDriver: false,
            }),
            Animated.timing(mango.top, {
              toValue: pos.initialTop,
              duration: 2000,
              useNativeDriver: false,
            }),
          ])
        ),
      ]).start();
    });
  }, [mangos, dimensions, isLargeScreen]);

  // Main screen animations
  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideUpAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Title rotation animation
    Animated.timing(titleRotate, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();

    // Button pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(buttonPulse, {
          toValue: 1.05,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(buttonPulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim, scaleAnim, slideUpAnim, buttonPulse, titleRotate]);

  const handleProceed = () => {
    navigation.replace('Login');
  };

  const rotateValue = titleRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Animated Gradient Background */}
      <View style={styles.gradientBackground}>
        <View style={[styles.gradientTop, { backgroundColor: '#FF6B35' }]} />
        <View style={[styles.gradientMiddle, { backgroundColor: '#FFD23F' }]} />
        <View style={[styles.gradientBottom, { backgroundColor: '#FF8C5A' }]} />
      </View>

      {/* Animated Background Circles */}
      <Animated.View
        style={[
          styles.bgCircle1,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.bgCircle2,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      />

      {/* Floating Animated Mangos */}
      {mangos.map((mango) => (
        <Animated.View
          key={mango.id}
          style={[
            styles.mango,
            {
              left: mango.left,
              top: mango.top,
              opacity: mango.opacity,
              transform: [{ scale: mango.scale }],
            },
          ]}
        >
          {/*<Text style={styles.mangoEmoji}>🥭</Text>*/}

        </Animated.View>
      ))}

      {/* Main Content Container */}
      <View style={styles.contentContainer}>
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [
                { scale: scaleAnim },
                {
                  translateY: slideUpAnim,
                },
              ],
            },
          ]}
        >
          {/* Title with rotation */}
          <Animated.View style={{ transform: [{ rotate: rotateValue }] }}>
            <Text style={styles.mainTitle}>🥭</Text>
          </Animated.View>

          {/* Main Text - Simplified */}
          <Text style={styles.festTitle}>MANGO FEST</Text>
          <Text style={styles.yearText}>2026</Text>

          {/* CTA Button with Pulse */}
          <Animated.View
            style={[
              styles.buttonContainer,
              {
                transform: [{ scale: buttonPulse }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.button}
              onPress={handleProceed}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>Explore Festival Offers</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  gradientBackground: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientTop: {
    flex: 1,
    opacity: 0.3,
  },
  gradientMiddle: {
    flex: 1,
    opacity: 0.2,
  },
  gradientBottom: {
    flex: 1,
    opacity: 0.15,
  },
  bgCircle1: {
    position: 'absolute',
    width: '40%',
    aspectRatio: 1,
    borderRadius: 999,
    backgroundColor: '#FF6B35',
    opacity: 0.1,
    top: '-20%',
    right: '-10%',
  },
  bgCircle2: {
    position: 'absolute',
    width: '35%',
    aspectRatio: 1,
    borderRadius: 999,
    backgroundColor: '#FFD23F',
    opacity: 0.12,
    bottom: '-15%',
    left: '-10%',
  },
  mango: {
    position: 'absolute',
    width: '12%',
    aspectRatio: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
    minHeight: 50,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: '5%',
    paddingVertical: '10%',
  },
  content: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainTitle: {
    fontSize: 80,
    marginBottom: 20,
    textAlign: 'center',
  },
  festTitle: {
    fontSize: Platform.OS === 'web' ? 56 : 48,
    fontFamily: 'Poppins-ExtraBold',
    color: '#FF6B35',
    textAlign: 'center',
    letterSpacing: 3,
    marginBottom: 8,
  },
  yearText: {
    fontSize: Platform.OS === 'web' ? 44 : 36,
    fontFamily: 'Poppins-Bold',
    color: '#FFD23F',
    textAlign: 'center',
    marginBottom: 40,
    textShadowColor: 'rgba(255, 107, 53, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 300,
  },
  button: {
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: Platform.OS === 'web' ? 18 : 16,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
});
