import React, { useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { login, isAdmin } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Please enter email and password.');
      return;
    }

    setLoading(true);
    const success = await login(email.trim(), password);
    setLoading(false);

    if (!success) {
      Alert.alert('Login failed', 'Please check your credentials and try again.');
      return;
    }

    if (isAdmin || email.toLowerCase().includes('admin')) {
      navigation.replace('AdminDashboard');
      return;
    }

    navigation.replace('CustomerTabs');
  };

  const dynamicStyles = {
    scrollContent: {
      paddingHorizontal: responsive.paddingDefault,
      paddingVertical: responsive.paddingLarge,
    },
    contentWrapper: {
      alignSelf: (screenSize.isTablet || screenSize.isLargeTablet || screenSize.isPC ? 'center' : 'stretch') as any,
      width: (screenSize.isTablet || screenSize.isLargeTablet || screenSize.isPC
        ? Math.min(500, screenSize.width * 0.9)
        : screenSize.width) as any,
    },
    heroCard: {
      width: responsive.heroCardSize,
      height: responsive.heroCardSize,
      borderRadius: responsive.heroCardSize / 4,
      marginBottom: responsive.paddingLarge,
    },
    logoImage: {
      width: responsive.logoSize,
      height: responsive.logoSize,
    },
    heading: {
      fontSize: responsive.fontHeading,
      marginBottom: 12,
    },
    subheading: {
      fontSize: responsive.fontSubtitle + 1,
      marginBottom: responsive.paddingLarge + 4,
      lineHeight: (responsive.fontSubtitle + 1) * 1.6,
    },
    formCard: {
      padding: responsive.paddingDefault + 4,
      marginBottom: responsive.paddingDefault + 4,
    },
    inputBlock: {
      marginBottom: responsive.paddingDefault + 2,
    },
    label: {
      fontSize: responsive.fontBody - 1,
    },
    inputContainer: {
      height: responsive.inputHeight + 2,
    },
    input: {
      fontSize: responsive.fontBody,
    },
    button: {
      paddingVertical: responsive.paddingDefault + 4,
      marginTop: responsive.paddingDefault + 4,
    },
    buttonText: {
      fontSize: responsive.fontBody + 1,
    },
    link: {
      fontSize: responsive.fontBody,
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, dynamicStyles.scrollContent]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={dynamicStyles.contentWrapper}>
            <View style={[styles.heroCard, dynamicStyles.heroCard]}>
              <Image
                source={require('../../assets/images/k2c_logo.png')}
                style={[styles.logoImage, dynamicStyles.logoImage]}
                resizeMode="contain"
              />
            </View>

            <Text style={[styles.heading, dynamicStyles.heading]}>Welcome Back</Text>
            <Text style={[styles.subheading, dynamicStyles.subheading]}>Farm-fresh mangoes are waiting for you</Text>

            <View style={[styles.formCard, dynamicStyles.formCard]}>
              <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                <Text style={[styles.label, dynamicStyles.label]}>Email Address</Text>
                <View style={[styles.inputContainer, dynamicStyles.inputContainer, emailFocused && styles.inputContainerFocused]}>
                  <TextInput
                    placeholder="you@example.com"
                    placeholderTextColor="#D1D5DB"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setEmailFocused(true)}
                    onBlur={() => setEmailFocused(false)}
                    style={[styles.input, dynamicStyles.input]}
                  />
                </View>
              </View>

              <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                <Text style={[styles.label, dynamicStyles.label]}>Password</Text>
                <View style={[styles.inputContainer, dynamicStyles.inputContainer, passwordFocused && styles.inputContainerFocused]}>
                  <TextInput
                    placeholder="Enter your password"
                    placeholderTextColor="#D1D5DB"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                    style={[styles.input, dynamicStyles.input, { flex: 1 }]}
                  />
                  <Pressable
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <Text style={styles.eyeText}>{showPassword ? '👁️' : '👁️‍🗨️'}</Text>
                  </Pressable>
                </View>
              </View>

              <Pressable 
                style={({ pressed }) => [
                  styles.button, 
                  dynamicStyles.button,
                  loading && styles.buttonDisabled,
                  pressed && styles.buttonPressed
                ]} 
                onPress={submit} 
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <View style={styles.buttonContent}>
                    <Text style={styles.buttonIcon}></Text>
                    <Text style={[styles.buttonText, dynamicStyles.buttonText]}>Sign In</Text>
                  </View>
                )}
              </Pressable>
            </View>

            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={[styles.link, dynamicStyles.link]}>New to K2C? Create Account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardWrap: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  heroCard: {
    alignSelf: 'center',
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoImage: {
    resizeMode: 'contain',
  },
  heading: {
    textAlign: 'center',
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: -0.4,
  },
  subheading: {
    textAlign: 'center',
    color: colors.textMuted,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 5,
    borderWidth: 0,
  },
  inputBlock: {},
  label: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    marginBottom: 10,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.primaryLight,
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: colors.surfaceSecondary,
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    color: colors.text,
    paddingVertical: 0,
    fontFamily: 'Poppins-Medium',
  },
  eyeIcon: {
    padding: 10,
    marginRight: -10,
  },
  eyeText: {
    fontSize: 18,
  },
  button: {
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 7,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonIcon: {
    fontSize: 18,
  },
  buttonText: {
    color: '#FFF',
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.4,
  },
  link: {
    textAlign: 'center',
    color: colors.primary,
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
  },
  helper: {
    textAlign: 'center',
    color: colors.textMuted,
  },
});
