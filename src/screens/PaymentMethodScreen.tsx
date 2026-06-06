import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { formatCurrency } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'PaymentMethod'>;

export function PaymentMethodScreen({ navigation, route }: Props) {
  const dimensions = useWindowDimensions();
  const { responsive, screenSize } = useResponsive();
  const { cartItems, totalAmount, placeOrder, customerOrders } = useApp();
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderId, setOrderId] = useState<string>('');
  
  // Card details
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const paymentMethods = [
    { id: 'upi', name: 'UPI', icon: '📱', description: 'Google Pay, PhonePe, Paytm' },
    { id: 'phonepay', name: 'PhonePe', icon: '💳', description: 'Fast & Secure' },
    { id: 'gpay', name: 'Google Pay', icon: '🔵', description: 'Easy checkout' },
    { id: 'card', name: 'Debit/Credit Card', icon: '💳', description: 'Visa, Mastercard' },
    { id: 'cod', name: 'Cash on Delivery', icon: '🏠', description: 'Pay at doorstep' },
  ];

  const validatePayment = () => {
    if (!selectedMethod) {
      Alert.alert('Required', 'Please select a payment method');
      return false;
    }

    if (selectedMethod === 'card') {
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length !== 16) {
        Alert.alert('Invalid', 'Please enter valid 16-digit card number');
        return false;
      }
      if (!cardName.trim()) {
        Alert.alert('Required', 'Please enter cardholder name');
        return false;
      }
      if (!expiry.trim() || expiry.length !== 5) {
        Alert.alert('Invalid', 'Please enter expiry in MM/YY format');
        return false;
      }
      if (!cvv.trim() || cvv.length !== 3) {
        Alert.alert('Invalid', 'Please enter 3-digit CVV');
        return false;
      }
    }
    return true;
  };

  const handlePaymentProcess = async () => {
    if (!validatePayment()) return;

    setLoading(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Generate order ID before placing order (same format as backend)
    const newOrderId = Date.now().toString();
    
    // Place order
    const ok = await placeOrder(route.params.address);
    setLoading(false);

    if (!ok) {
      Alert.alert('Payment Failed', 'Unable to process payment. Please try again.');
      return;
    }

    // Show confirmation with the generated order ID
    setOrderId(newOrderId);
    setShowConfirmation(true);
  };

  const handleNavigateToOrders = () => {
    setShowConfirmation(false);
    // Navigate directly to Orders tab
    navigation.reset({
      index: 0,
      routes: [{ name: 'CustomerTabs', params: { screen: 'Orders' } as any }],
    });
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 2) {
      setExpiry(cleaned);
    } else {
      setExpiry(`${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`);
    }
  };

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Amount to Pay</Text>
        <View style={styles.amountCard}>
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Subtotal</Text>
            <Text style={styles.amountValue}>{formatCurrency(totalAmount)}</Text>
          </View>
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Delivery</Text>
            <Text style={[styles.amountValue, { color: colors.success }]}>Free</Text>
          </View>
          <View style={styles.amountDivider} />
          <View style={styles.amountRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Select Payment Method</Text>

        {paymentMethods.map((method) => (
          <Pressable
            key={method.id}
            style={[
              styles.methodCard,
              selectedMethod === method.id && styles.methodCardActive,
            ]}
            onPress={() => setSelectedMethod(method.id)}
          >
            <View style={[styles.radioBtn, selectedMethod === method.id && styles.radioBtnActive]}>
              {selectedMethod === method.id && <View style={styles.radioBtnInner} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.methodIcon}>{method.icon} {method.name}</Text>
              <Text style={styles.methodDesc}>{method.description}</Text>
            </View>
          </Pressable>
        ))}

        {selectedMethod === 'card' && (
          <View style={styles.cardFormContainer}>
            <Text style={styles.cardFormTitle}>Card Details</Text>
            
            <Text style={styles.inputLabel}>Card Number *</Text>
            <TextInput
              value={cardNumber}
              onChangeText={formatCardNumber}
              style={styles.textInput}
              placeholder="1234 5678 9012 3456"
              keyboardType="numeric"
              maxLength={19}
              editable={!loading}
            />

            <Text style={styles.inputLabel}>Cardholder Name *</Text>
            <TextInput
              value={cardName}
              onChangeText={setCardName}
              style={styles.textInput}
              placeholder="John Doe"
              editable={!loading}
            />

            <View style={styles.twoColumn}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={styles.inputLabel}>Expiry (MM/YY) *</Text>
                <TextInput
                  value={expiry}
                  onChangeText={formatExpiry}
                  style={styles.textInput}
                  placeholder="12/25"
                  keyboardType="numeric"
                  maxLength={5}
                  editable={!loading}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>CVV *</Text>
                <TextInput
                  value={cvv}
                  onChangeText={setCvv}
                  style={styles.textInput}
                  placeholder="123"
                  keyboardType="numeric"
                  maxLength={3}
                  secureTextEntry
                  editable={!loading}
                />
              </View>
            </View>
          </View>
        )}

        {selectedMethod === 'upi' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>📱 UPI Payment</Text>
            <Text style={styles.infoText}>You will be redirected to your UPI app to complete the payment securely.</Text>
          </View>
        )}

        {selectedMethod === 'cod' && (
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>🏠 Cash on Delivery</Text>
            <Text style={styles.infoText}>Pay {formatCurrency(totalAmount)} to the delivery agent when order arrives at your doorstep.</Text>
          </View>
        )}

        <View style={styles.securityInfo}>
          <Text style={styles.securityIcon}>🔒</Text>
          <Text style={styles.securityText}>Your payment information is secure and encrypted</Text>
        </View>

        <Pressable
          style={[styles.payBtn, (!selectedMethod || loading) && styles.disabledBtn]}
          onPress={handlePaymentProcess}
          disabled={!selectedMethod || loading}
        >
          <Text style={styles.payBtnText}>
            {loading ? 'Processing...' : `Pay ${formatCurrency(totalAmount)}`}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Order Confirmation Modal */}
      <Modal visible={showConfirmation} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationCard}>
            <Text style={styles.celebrationEmoji}>🎉</Text>
            <Text style={styles.confirmTitle}>Order Confirmed!</Text>
            <Text style={styles.confirmSubtitle}>Your order has been placed successfully</Text>

            <View style={styles.confirmDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Order ID</Text>
                <Text style={styles.detailValue}>#{orderId}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount Paid</Text>
                <Text style={styles.detailValue}>{formatCurrency(totalAmount)}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Payment Method</Text>
                <Text style={styles.detailValue}>
                  {paymentMethods.find(m => m.id === selectedMethod)?.name || selectedMethod}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Items</Text>
                <Text style={styles.detailValue}>{cartItems.length} item(s)</Text>
              </View>
            </View>

            <View style={styles.confirmMessage}>
              <Text style={styles.messageIcon}>✓</Text>
              <Text style={styles.messageText}>Payment successful! Your order is being prepared for delivery.</Text>
            </View>

            <Pressable 
              style={styles.viewOrdersBtn}
              onPress={handleNavigateToOrders}
            >
              <Text style={styles.viewOrdersBtnText}>View My Orders</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFF',
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 16,
    marginTop: 12,
    letterSpacing: -0.3,
  },
  amountCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    marginBottom: 24,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
    color: colors.textMuted,
  },
  amountValue: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: colors.text,
  },
  amountDivider: {
    height: 1.5,
    backgroundColor: '#F0F0F0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    letterSpacing: -0.2,
  },
  totalAmount: {
    fontSize: 22,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.primaryDark,
    letterSpacing: -0.3,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  methodCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#F0F8F0',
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
  methodIcon: {
    fontSize: 16,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 2,
    letterSpacing: -0.1,
  },
  methodDesc: {
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
    color: colors.textMuted,
  },
  cardFormContainer: {
    backgroundColor: '#FAFAFA',
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardFormTitle: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 12,
    letterSpacing: -0.1,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: colors.text,
    marginTop: 10,
    marginBottom: 6,
    letterSpacing: -0.1,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#D4E8D4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
    color: colors.text,
  },
  twoColumn: {
    flexDirection: 'row',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 14,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#03A9F4',
  },
  infoTitle: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: '#1976D2',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
    color: '#01579B',
    lineHeight: 18,
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginVertical: 12,
  },
  securityIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  securityText: {
    fontSize: 13,
    fontFamily: 'Poppins-Bold',
    color: colors.success,
    letterSpacing: -0.1,
  },
  payBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.4,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  // Modal Confirmation Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  confirmationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    maxWidth: 380,
  },
  celebrationEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  confirmTitle: {
    fontSize: 26,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    marginBottom: 6,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  confirmSubtitle: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
    color: colors.textMuted,
    marginBottom: 20,
    letterSpacing: -0.1,
  },
  confirmDetails: {
    width: '100%',
    backgroundColor: '#F8FAFF',
    borderRadius: 16,
    padding: 16,
    marginVertical: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    color: colors.textMuted,
    flex: 1,
  },
  detailValue: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.text,
    letterSpacing: -0.1,
    flex: 1,
    textAlign: 'right',
  },
  confirmMessage: {
    width: '100%',
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: 20,
  },
  messageIcon: {
    fontSize: 20,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.primary,
    marginRight: 10,
  },
  messageText: {
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
    color: '#2E7D32',
    flex: 1,
    lineHeight: 18,
  },
  viewOrdersBtn: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  viewOrdersBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.3,
  },
});
