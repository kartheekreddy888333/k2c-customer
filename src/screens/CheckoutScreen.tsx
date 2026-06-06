import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { formatCurrency } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

export function CheckoutScreen({ navigation }: Props) {
  const dimensions = useWindowDimensions();
  const { cartItems, totalAmount } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [loading, setLoading] = useState(false);

  const handleProceed = async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Add items to cart before checkout.');
      return;
    }

    setLoading(true);
    // Simulate brief delay for better UX
    await new Promise(resolve => setTimeout(resolve, 300));
    setLoading(false);
    
    // Navigate to address confirmation
    navigation.navigate('AddressConfirmation');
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
            <Text style={[styles.rowText, { fontSize: responsive.fontBody }]}>{item.mango.name} x {item.quantity}</Text>
            <Text style={[styles.rowText, { fontSize: responsive.fontBody }]}>{formatCurrency(item.mango.price * item.quantity)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={[styles.totalLabel, { fontSize: responsive.fontTitle }]}>Total</Text>
          <Text style={[styles.totalValue, { fontSize: Math.max(responsive.fontTitle, 20) }]}>{formatCurrency(totalAmount)}</Text>
        </View>
      </View>

      <View style={[styles.infoCard, { padding: responsive.paddingDefault, borderLeftWidth: responsive.paddingSmall / 3 }]}>
        <Text style={[styles.infoIcon, { fontSize: responsive.heroCardSize * 0.4 }]}>📍</Text>
        <Text style={[styles.infoTitle, { fontSize: responsive.fontTitle }]}>Next Step</Text>
        <Text style={[styles.infoText, { fontSize: responsive.fontBody }]}>Confirm your delivery address and choose your preferred payment method.</Text>
      </View>

      <Pressable 
        style={[styles.proceedBtn, (loading || cartItems.length === 0) && styles.disabledBtn, { paddingVertical: responsive.buttonHeight * 0.35, paddingHorizontal: responsive.paddingDefault }]} 
        onPress={handleProceed} 
        disabled={loading || cartItems.length === 0}
      >
        <Text style={[styles.proceedBtnText, { fontSize: responsive.fontBody }]}>{loading ? 'Processing...' : 'Continue to Address'}</Text>
      </Pressable>
      
      {cartItems.length === 0 ? <Text style={[styles.disabledText, { fontSize: responsive.fontLabel, marginTop: responsive.paddingDefault }]}>Add items to cart before checkout.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 8 },
  sectionTitle: { fontFamily: 'Poppins-ExtraBold', color: colors.text, marginBottom: 18, marginTop: 14, letterSpacing: -0.4 },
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
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12, alignItems: 'center' },
  rowText: { color: colors.text, fontFamily: 'Poppins-Bold', flex: 1 },
  divider: { height: 1.5, backgroundColor: '#F0F0F0', marginVertical: 14 },
  totalLabel: { fontFamily: 'Poppins-ExtraBold', color: colors.text, letterSpacing: -0.2 },
  totalValue: { fontFamily: 'Poppins-ExtraBold', color: colors.primaryDark, letterSpacing: -0.4 },
  infoCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    borderLeftColor: colors.primary,
    marginBottom: 24,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  infoIcon: {
    marginBottom: 10,
  },
  infoTitle: {
    fontFamily: 'Poppins-ExtraBold',
    color: colors.primaryDark,
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  infoText: {
    fontFamily: 'Poppins-Bold',
    color: '#2E7D32',
    lineHeight: 22,
  },
  proceedBtn: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 7,
  },
  proceedBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.5,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  disabledText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontFamily: 'Poppins-SemiBold',
  },
});
