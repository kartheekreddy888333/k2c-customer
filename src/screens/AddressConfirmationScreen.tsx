import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ActivityIndicator, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { formatCurrency } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'AddressConfirmation'>;

// Mock geocoding - maps coordinates to realistic addresses based on location
const mockGeocodeAddress = (latitude: number, longitude: number): { house: string; street: string; city: string; state: string; pincode: string } => {
  // Use coordinates to generate different addresses for different locations
  const houseNo = Math.floor(Math.abs(latitude * 1000) % 500) + 1;
  const locationHash = Math.floor((Math.abs(latitude) + Math.abs(longitude)) * 100) % 5;
  
  const addressMap: { [key: number]: { street: string; city: string; state: string; pincode: string } } = {
    0: { street: 'MG Road, Whitefield', city: 'Bangalore', state: 'Karnataka', pincode: '560066' },
    1: { street: 'Brigade Road, Indiranagar', city: 'Bangalore', state: 'Karnataka', pincode: '560038' },
    2: { street: 'Commercial Street, Richmond Town', city: 'Bangalore', state: 'Karnataka', pincode: '560025' },
    3: { street: 'Church Street, Central', city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
    4: { street: 'Koramangala 4th Block', city: 'Bangalore', state: 'Karnataka', pincode: '560034' },
  };
  
  const location = addressMap[locationHash] || addressMap[0]!;
  
  return {
    house: houseNo.toString(),
    street: location.street,
    city: location.city,
    state: location.state,
    pincode: location.pincode,
  };
};

export function AddressConfirmationScreen({ navigation }: Props) {
  const dimensions = useWindowDimensions();
  const { currentUser, cartItems, totalAmount } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [useCurrentAddress, setUseCurrentAddress] = useState(!!currentUser?.address);
  const [useLocation, setUseLocation] = useState(false);
  
  const [fullName, setFullName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [houseNo, setHouseNo] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);

  const buildAddress = () => {
    if (useCurrentAddress && currentUser?.address) {
      return currentUser.address;
    }
    if (houseNo && street && city && state && pincode) {
      return `${houseNo}, ${street}, ${city}, ${state} - ${pincode}`;
    }
    return '';
  };

  const fetchLiveLocation = async () => {
    try {
      setFetchingLocation(true);
      
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Please enable location access in settings');
        setFetchingLocation(false);
        return;
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = location.coords;

      // Mock reverse geocoding - in prod, use Google Maps or OpenStreetMap API
      const addressData = mockGeocodeAddress(latitude, longitude);
      
      // Populate address fields
      setHouseNo(addressData.house);
      setStreet(addressData.street);
      setCity(addressData.city);
      setState(addressData.state);
      setPincode(addressData.pincode);

      Alert.alert('Success', `Address fetched from GPS:\n${addressData.house}, ${addressData.street}\n${addressData.city}, ${addressData.state}`, [
        { text: 'OK' }
      ]);

      setFetchingLocation(false);
    } catch (error) {
      setFetchingLocation(false);
      Alert.alert('Error', 'Unable to fetch location. Using manual entry.');
      setUseLocation(false);
    }
  };

  const validateAddress = () => {
    if (!fullName.trim()) {
      Alert.alert('Required', 'Please enter full name');
      return false;
    }
    if (!phone.trim() || phone.length < 10) {
      Alert.alert('Required', 'Please enter valid 10-digit phone number');
      return false;
    }
    
    if (!useCurrentAddress) {
      if (!houseNo.trim() || !street.trim() || !city.trim() || !state.trim() || !pincode.trim()) {
        Alert.alert('Required', 'Please fill all address fields');
        return false;
      }
      if (pincode.length !== 6 || isNaN(Number(pincode))) {
        Alert.alert('Invalid', 'Please enter valid 6-digit pincode');
        return false;
      }
    }
    return true;
  };

  const handleProceed = async () => {
    if (!validateAddress()) return;
    
    setLoading(true);
    const address = buildAddress();
    
    if (!address.trim()) {
      Alert.alert('Error', 'Address is empty. Please fill all required fields.');
      setLoading(false);
      return;
    }
    
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 500));
    setLoading(false);
    
    navigation.navigate('PaymentMethod', { address });
  };

  const dynamicStyles = {
    contentContainer: {
      padding: responsive.paddingDefault,
      paddingBottom: responsive.paddingLarge + 8,
      maxWidth: screenSize.isTablet || screenSize.isPC ? Math.min(600, dimensions.width * 0.8) : '100%',
      alignSelf: screenSize.isTablet || screenSize.isPC ? 'center' as any : 'stretch' as any,
      width: screenSize.isTablet || screenSize.isPC ? Math.min(600, dimensions.width * 0.8) : dimensions.width,
    },
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, dynamicStyles.contentContainer]}>
      <Text style={[styles.sectionTitle, { fontSize: responsive.fontTitle }]}>Order Summary</Text>
      <View style={[styles.card, { borderRadius: responsive.paddingLarge, padding: responsive.paddingDefault }]}>
        {cartItems.map((item) => (
          <View key={item.mango.id} style={styles.row}>
            <Text style={[styles.rowText, { fontSize: responsive.fontBody }]} numberOfLines={1}>{item.mango.name} x {item.quantity}</Text>
            <Text style={[styles.rowText, { fontSize: responsive.fontBody }]}>{formatCurrency(item.mango.price * item.quantity)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={[styles.totalLabel, { fontSize: responsive.fontTitle }]}>Total Amount</Text>
          <Text style={[styles.totalValue, { fontSize: Math.max(responsive.fontTitle, 20) }]}>{formatCurrency(totalAmount)}</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { fontSize: responsive.fontTitle }]}>Delivery Details</Text>
      
      {/* Contact Details */}
      <Text style={[styles.inputLabel, { fontSize: responsive.fontLabel }]}>Full Name *</Text>
      <TextInput
        value={fullName}
        onChangeText={setFullName}
        style={[styles.textInput, { fontSize: responsive.fontBody, minHeight: responsive.inputHeight, paddingHorizontal: responsive.paddingSmall }]}
        placeholder="Enter full name"
        editable={!loading}
      />
      
      <Text style={[styles.inputLabel, { fontSize: responsive.fontLabel }]}>Phone Number *</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        style={[styles.textInput, { fontSize: responsive.fontBody, minHeight: responsive.inputHeight, paddingHorizontal: responsive.paddingSmall }]}
        placeholder="10-digit mobile number"
        keyboardType="phone-pad"
        maxLength={10}
        editable={!loading}
      />

      {/* Address Option */}
      <Text style={[styles.optionLabel, { fontSize: responsive.fontLabel }]}>Address Option</Text>
      
      {currentUser?.address && (
        <Pressable 
          style={[styles.optionCard, useCurrentAddress && styles.optionCardActive]}
          onPress={() => {
            setUseCurrentAddress(true);
            setUseLocation(false);
          }}
        >
          <View style={[styles.radioBtn, useCurrentAddress && styles.radioBtnActive]}>
            {useCurrentAddress && <View style={styles.radioBtnInner} />}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.optionTitle, { fontSize: responsive.fontBody }]}>Use Saved Address</Text>
            <Text style={[styles.optionText, { fontSize: responsive.fontLabel }]} numberOfLines={2}>{currentUser.address}</Text>
          </View>
        </Pressable>
      )}

      <Pressable 
        style={[styles.optionCard, useLocation && styles.optionCardActive]}
        onPress={() => {
          setUseLocation(true);
          setUseCurrentAddress(false);
          // Directly trigger location fetch when selected
          setTimeout(() => fetchLiveLocation(), 100);
        }}
      >
        <View style={[styles.radioBtn, useLocation && styles.radioBtnActive]}>
          {useLocation && <View style={styles.radioBtnInner} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.optionTitle}>📍 Use Live Location</Text>
          <Text style={styles.optionText}>Get current location from GPS</Text>
          {fetchingLocation && <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 8 }} />}
        </View>
      </Pressable>

      <Pressable 
        style={[styles.optionCard, !useCurrentAddress && !useLocation && styles.optionCardActive]}
        onPress={() => {
          setUseCurrentAddress(false);
          setUseLocation(false);
        }}
      >
        <View style={[styles.radioBtn, !useCurrentAddress && !useLocation && styles.radioBtnActive]}>
          {!useCurrentAddress && !useLocation && <View style={styles.radioBtnInner} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.optionTitle}>Enter New Address</Text>
          <Text style={styles.optionText}>Provide address with pincode</Text>
        </View>
      </Pressable>

      {/* Address Input Form */}
      {(!useCurrentAddress || useLocation) && (
        <View style={styles.formContainer}>
          <Text style={styles.formLabel}>{useLocation ? '📍 Fetched Address (Editable)' : 'Enter Address Details'}</Text>
          
          <Text style={styles.inputLabel}>House No. / Building *</Text>
          <TextInput
            value={houseNo}
            onChangeText={setHouseNo}
            style={styles.textInput}
            placeholder="e.g., 123, Apt 4B"
            editable={!loading && !fetchingLocation}
          />

          <Text style={styles.inputLabel}>Street Address *</Text>
          <TextInput
            value={street}
            onChangeText={setStreet}
            style={styles.textInput}
            placeholder="e.g., MG Road, Whitefield"
            editable={!loading && !fetchingLocation}
          />

          <View style={styles.rowInputs}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.inputLabel}>City *</Text>
              <TextInput
                value={city}
                onChangeText={setCity}
                style={styles.textInput}
                placeholder="e.g., Bangalore"
                editable={!loading && !fetchingLocation}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>State *</Text>
              <TextInput
                value={state}
                onChangeText={setState}
                style={styles.textInput}
                placeholder="e.g., Karnataka"
                editable={!loading && !fetchingLocation}
              />
            </View>
          </View>

          <Text style={styles.inputLabel}>Pincode *</Text>
          <TextInput
            value={pincode}
            onChangeText={setPincode}
            style={styles.textInput}
            placeholder="6-digit postal code"
            keyboardType="number-pad"
            maxLength={6}
            editable={!loading && !fetchingLocation}
          />
        </View>
      )}

      <Pressable 
        style={[styles.proceedBtn, loading && styles.disabledBtn]} 
        onPress={handleProceed}
        disabled={loading}
      >
        <Text style={styles.proceedBtnText}>{loading ? 'Processing...' : 'Continue to Payment'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background,
  },
  content: { 
    paddingBottom: 8,
  },
  sectionTitle: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text, 
    marginBottom: 16, 
    marginTop: 12, 
    letterSpacing: -0.3 
  },
  card: {
    backgroundColor: colors.surface,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 0,
    marginBottom: 24,
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 12, 
    alignItems: 'center' 
  },
  rowText: { 
    color: colors.text, 
    fontFamily: 'Poppins-Bold', 
    flex: 1,
  },
  divider: { 
    height: 1.5, 
    backgroundColor: '#F0F0F0', 
    marginVertical: 14 
  },
  totalLabel: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text, 
    letterSpacing: -0.2 
  },
  totalValue: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.primaryDark, 
    letterSpacing: -0.3 
  },
  inputLabel: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    marginTop: 12,
    marginBottom: 8,
    letterSpacing: -0.1,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#D4E8D4',
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 4,
    backgroundColor: '#FFF',
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
  },
  optionLabel: {
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    marginTop: 20,
    marginBottom: 12,
    letterSpacing: -0.1,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  optionCardActive: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceSecondary,
  },
  radioBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D0D0D0',
    marginRight: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioBtnActive: {
    borderColor: colors.primary,
  },
  radioBtnInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  optionTitle: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  optionText: {
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
    color: colors.textMuted,
  },
  formContainer: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  formLabel: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: -0.1,
  },
  rowInputs: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  proceedBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  proceedBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.5,
  },
  disabledBtn: {
    opacity: 0.6,
  },
});
