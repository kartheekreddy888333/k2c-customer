import React, { useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
  Dimensions,
} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [mapRegion, setMapRegion] = useState({
    latitude: 20.5937,
    longitude: 78.9629,
    latitudeDelta: 10,
    longitudeDelta: 10,
  });
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const fillAddressFromLiveLocation = async () => {
    try {
      setDetectingLocation(true);

      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert('Location disabled', 'Please enable device location services and try again.');
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow location access to auto-fill address.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const fallbackAddress = `Lat: ${current.coords.latitude.toFixed(6)}, Lng: ${current.coords.longitude.toFixed(6)}`;

      const places = await Location.reverseGeocodeAsync({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });

      if (!places.length) {
        setAddress(fallbackAddress);
        Alert.alert('Location captured', 'Exact address not found. Coordinates were added to the address field.');
        return;
      }

      const place = places[0]!;
      const parts = [
        place.name,
        place.street,
        place.city,
        place.region,
        place.postalCode,
        place.country,
      ].filter(Boolean);

      const resolvedAddress = parts.join(', ');
      setAddress(resolvedAddress || fallbackAddress);
    } catch (error) {
      Alert.alert('Location error', 'Unable to fetch live location right now.');
    } finally {
      setDetectingLocation(false);
    }
  };

  const openLocationPicker = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please allow location access to use the map.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setMapRegion({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });

      setSelectedLocation({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });

      setShowLocationModal(true);
    } catch (error) {
      Alert.alert('Location error', 'Unable to fetch your current location.');
    }
  };

  const confirmMapLocation = async () => {
    if (!selectedLocation) {
      Alert.alert('No location', 'Please select a location on the map.');
      return;
    }

    try {
      const places = await Location.reverseGeocodeAsync({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
      });

      const fallbackAddress = `Lat: ${selectedLocation.latitude.toFixed(4)}, Lng: ${selectedLocation.longitude.toFixed(4)}`;

      if (!places.length) {
        setAddress(fallbackAddress);
        setShowLocationModal(false);
        return;
      }

      const place = places[0]!;
      const parts = [
        place.name,
        place.street,
        place.city,
        place.region,
        place.postalCode,
        place.country,
      ].filter(Boolean);

      const resolvedAddress = parts.join(', ');
      setAddress(resolvedAddress || fallbackAddress);
      setShowLocationModal(false);
    } catch (error) {
      Alert.alert('Error', 'Unable to get address from selected location.');
    }
  };

  const submit = async () => {
    if (!name || !email || !phone || !address || !password) {
      Alert.alert('Missing details', 'Please fill all required fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak password', 'Password should be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Password and confirm password do not match.');
      return;
    }

    setLoading(true);
    const ok = await register({ name, email, password, phone, address });
    setLoading(false);

    if (ok) {
      navigation.replace('CustomerTabs');
    }
  };

  const dynamicStyles = {
    content: {
      paddingHorizontal: responsive.paddingDefault,
      paddingVertical: responsive.paddingSmall,
      paddingBottom: responsive.paddingLarge,
    },
    contentWrapper: {
      alignSelf: (screenSize.isTablet || screenSize.isLargeTablet || screenSize.isPC ? 'center' : 'stretch') as any,
      width: (screenSize.isTablet || screenSize.isLargeTablet || screenSize.isPC
        ? Math.min(600, screenSize.width * 0.9)
        : screenSize.width) as any,
    },
    logoCircle: {
      width: responsive.heroCardSize,
      height: responsive.heroCardSize,
      borderRadius: responsive.heroCardSize / 4,
      marginTop: responsive.paddingSmall,
      marginBottom: responsive.paddingDefault,
    },
    logoImage: {
      width: responsive.logoSize,
      height: responsive.logoSize,
    },
    title: {
      fontSize: responsive.fontHeading,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: responsive.fontSubtitle,
      marginBottom: responsive.paddingLarge,
      lineHeight: responsive.fontSubtitle * 1.5,
    },
    formCard: {
      padding: responsive.paddingDefault,
      marginBottom: responsive.paddingDefault,
    },
    section: {
      marginBottom: responsive.paddingSmall,
    },
    sectionTitle: {
      fontSize: responsive.fontLabel + 1,
      marginBottom: responsive.paddingSmall,
      marginTop: responsive.paddingSmall,
    },
    divider: {
      marginVertical: responsive.paddingSmall,
    },
    inputBlock: {
      marginBottom: responsive.paddingSmall,
    },
    label: {
      fontSize: responsive.fontLabel,
    },
    inputContainer: {
      minHeight: responsive.inputHeight,
    },
    input: {
      fontSize: responsive.fontBody,
      paddingVertical: responsive.paddingSmall / 2,
    },
    addressContainer: {
      minHeight: Math.max(110, responsive.inputHeight * 2.2),
      paddingVertical: responsive.paddingSmall,
    },
    locationButtonsRow: {
      flexDirection: screenSize.isSmallPhone ? 'column' : 'row',
      marginBottom: responsive.paddingSmall,
    },
    locationOption: {
      paddingHorizontal: 12,
      paddingVertical: 10,
      flex: screenSize.isSmallPhone ? undefined : 1,
      marginRight: screenSize.isSmallPhone ? 0 : 8,
    },
    locationBtnText: {
      fontSize: responsive.fontLabel,
    },
    button: {
      marginTop: responsive.paddingDefault,
      paddingVertical: responsive.buttonHeight / 3,
    },
    buttonText: {
      fontSize: responsive.fontBody,
    },
    link: {
      marginTop: responsive.paddingSmall,
      fontSize: responsive.fontLabel,
    },
    mapTitle: {
      fontSize: responsive.fontBody,
    },
    mapBtnText: {
      fontSize: responsive.fontLabel,
    },
    mapHint: {
      padding: responsive.paddingSmall,
      fontSize: responsive.fontLabel,
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardWrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.content, dynamicStyles.content]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={dynamicStyles.contentWrapper}>
            <View style={[styles.logoCircle, dynamicStyles.logoCircle]}>
              <Image
                source={require('../../assets/images/k2c_logo.png')}
                style={[styles.logoImage, dynamicStyles.logoImage]}
                resizeMode="contain"
              />
            </View>

            <Text style={[styles.title, dynamicStyles.title]}>Create Account</Text>
            <Text style={[styles.subtitle, dynamicStyles.subtitle]}>Join K2C and get fresh mangoes delivered</Text>

            <View style={[styles.formCard, dynamicStyles.formCard]}>
              <View style={[styles.section, dynamicStyles.section]}>
                <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Basic Information</Text>
                
                <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                  <Text style={[styles.label, dynamicStyles.label]}>Full Name</Text>
                  <View style={[styles.inputContainer, dynamicStyles.inputContainer, focusedField === 'name' && styles.inputContainerFocused]}>
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="Enter your full name"
                      placeholderTextColor="#D1D5DB"
                      onFocus={() => setFocusedField('name')}
                      onBlur={() => setFocusedField(null)}
                      style={[styles.input, dynamicStyles.input]}
                    />
                  </View>
                </View>

                <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                  <Text style={[styles.label, dynamicStyles.label]}>Email Address</Text>
                  <View style={[styles.inputContainer, dynamicStyles.inputContainer, focusedField === 'email' && styles.inputContainerFocused]}>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="you@example.com"
                      placeholderTextColor="#D1D5DB"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      style={[styles.input, dynamicStyles.input]}
                    />
                  </View>
                </View>

                <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                  <Text style={[styles.label, dynamicStyles.label]}>Phone Number</Text>
                  <View style={[styles.inputContainer, dynamicStyles.inputContainer, focusedField === 'phone' && styles.inputContainerFocused]}>
                    <TextInput
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="Enter phone number"
                      placeholderTextColor="#D1D5DB"
                      keyboardType="phone-pad"
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                      style={[styles.input, dynamicStyles.input]}
                    />
                  </View>
                </View>
              </View>

              <View style={[styles.divider, dynamicStyles.divider]} />

              <View style={[styles.section, dynamicStyles.section]}>
                <View style={styles.addressHeader}>
                  <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Delivery Address</Text>
                  <Pressable
                    onPress={fillAddressFromLiveLocation}
                    disabled={detectingLocation}
                    style={[styles.locationBtn, detectingLocation && styles.locationBtnDisabled]}
                  >
                    {detectingLocation ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={[styles.locationBtnText, dynamicStyles.locationBtnText]}>📍 Use Location</Text>
                    )}
                  </Pressable>
                </View>

                <View style={[styles.inputContainer, styles.addressContainer, dynamicStyles.addressContainer, focusedField === 'address' && styles.inputContainerFocused]}>
                  <TextInput
                    value={address}
                    onChangeText={setAddress}
                    placeholder="Enter your full delivery address"
                    placeholderTextColor="#D1D5DB"
                    multiline
                    numberOfLines={4}
                    onFocus={() => setFocusedField('address')}
                    onBlur={() => setFocusedField(null)}
                    style={[styles.input, styles.addressInput, dynamicStyles.input]}
                  />
                </View>
              </View>

              <View style={[styles.divider, dynamicStyles.divider]} />

              <View style={[styles.section, dynamicStyles.section]}>
                <Text style={[styles.sectionTitle, dynamicStyles.sectionTitle]}>Create Password</Text>
                
                <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                  <Text style={[styles.label, dynamicStyles.label]}>Password</Text>
                  <View style={[styles.inputContainer, dynamicStyles.inputContainer, focusedField === 'password' && styles.inputContainerFocused]}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Create password (min 6 chars)"
                      placeholderTextColor="#D1D5DB"
                      secureTextEntry={!showPassword}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      style={[styles.input, dynamicStyles.input, { flex: 1 }]}
                    />
                    <Pressable
                      onPress={() => setShowPassword(!showPassword)}
                      style={styles.eyeIcon}
                    >
                      <Text style={styles.eyeText}>{showPassword ? '🔓' : '🔒'}</Text>
                    </Pressable>
                  </View>
                </View>

                <View style={[styles.inputBlock, dynamicStyles.inputBlock]}>
                  <Text style={[styles.label, dynamicStyles.label]}>Confirm Password</Text>
                  <View style={[styles.inputContainer, dynamicStyles.inputContainer, focusedField === 'confirmPassword' && styles.inputContainerFocused]}>
                    <TextInput
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      placeholder="Re-enter password"
                      placeholderTextColor="#D1D5DB"
                      secureTextEntry={!showConfirmPassword}
                      onFocus={() => setFocusedField('confirmPassword')}
                      onBlur={() => setFocusedField(null)}
                      style={[styles.input, dynamicStyles.input, { flex: 1 }]}
                    />
                    <Pressable
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={styles.eyeIcon}
                    >
                      <Text style={styles.eyeText}>{showConfirmPassword ? '🔓' : '🔒'}</Text>
                    </Pressable>
                  </View>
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
                    <Text style={[styles.buttonText, dynamicStyles.buttonText]}>Sign Up</Text>
                  </View>
                )}
              </Pressable>
            </View>

            <Pressable onPress={() => navigation.goBack()}>
              <Text style={[styles.link, dynamicStyles.link]}>Already have an account? Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFF' },
  keyboardWrap: { flex: 1 },
  content: {}, // Responsive styles applied via dynamicStyles
  contentWrapper: {
    alignSelf: 'center' as any,
    width: '100%',
  },
  logoCircle: {
    alignSelf: 'center',
    backgroundColor: '#ECFDF3',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  title: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: colors.textMuted,
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  section: {},
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  inputBlock: {},
  label: {
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: '#FAFBFC',
  },
  inputContainerFocused: {
    borderColor: colors.primary,
    backgroundColor: '#F0F9FF',
  },
  input: {
    flex: 1,
    color: colors.text,
  },
  addressContainer: {
    alignItems: 'flex-start',
  },
  addressInput: {
    paddingVertical: 0,
  },
  eyeIcon: {
    padding: 8,
    marginRight: -8,
  },
  eyeText: {
    fontSize: 18,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationButtonsRow: {
    gap: 8,
  },
  locationOption: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  locationBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  locationBtnDisabled: {
    opacity: 0.7,
  },
  locationBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },
  button: {
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: colors.primary,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 5,
    gap: 8,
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
    fontSize: 20,
  },
  buttonText: { 
    color: '#FFF', 
    fontFamily: 'Poppins-Bold', 
    letterSpacing: 0.8,
    fontSize: 16,
    textTransform: 'uppercase',
  },
  link: {
    textAlign: 'center',
    color: colors.primary,
    fontFamily: 'Poppins-SemiBold',
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  mapTitle: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
  },
  mapCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapCloseBtnText: {
    fontSize: 24,
    color: colors.text,
    fontFamily: 'Poppins-SemiBold',
  },
  mapConfirmBtn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  mapConfirmBtnText: {
    color: '#FFF',
    fontFamily: 'Poppins-SemiBold',
  },
  map: {
    flex: 1,
  },
  mapFooter: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  centerMarker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -20,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerMarkerText: {
    fontSize: 32,
  },
  mapHint: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#FFF',
    borderRadius: 8,
    fontFamily: 'Poppins-Medium',
    marginTop: 8,
  },
});
