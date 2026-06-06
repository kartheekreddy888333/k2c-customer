import React, { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('MangoFest');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBubble}>
        <Image
          source={require('../../assets/images/k2c_logo.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.title}>K2C</Text>
      <Text style={styles.subtitle}>Kissan to Customer</Text>
      <Text style={styles.caption}>Fresh Mangoes Delivered to Your Doorstep</Text>
      <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoBubble: {
    width: 140,
    height: 140,
    borderRadius: 36,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  logoImage: {
    width: 96,
    height: 96,
  },
  title: {
    marginTop: 26,
    fontSize: 42,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.primaryDark,
    letterSpacing: 1,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 18,
    color: colors.text,
    fontFamily: 'Poppins-SemiBold',
  },
  caption: {
    marginTop: 8,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  loader: {
    marginTop: 48,
  },
});
