import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerTabParamList, RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { useResponsive } from '../utils/responsive';
import { formatCurrency } from '../utils/format';

type Props = BottomTabScreenProps<CustomerTabParamList, 'Cart'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export function CartScreen(_: Props) {
  const nav = useNavigation<Nav>();
  const { cartItems, totalAmount, totalItems, updateCartQuantity } = useApp();
  const { screenSize, responsive } = useResponsive();

  const dynamicStyles = {
    header: {
      paddingTop: 16,
      paddingHorizontal: responsive.paddingDefault,
      paddingBottom: responsive.paddingDefault + 4,
    },
    title: {
      fontSize: responsive.fontTitle,
    },
    list: {
      padding: responsive.paddingDefault,
      paddingBottom: 220,
    },
    itemCard: {
      padding: responsive.paddingDefault + 2,
      marginBottom: responsive.paddingSmall + 2,
    },
    itemName: {
      fontSize: responsive.fontBody + 1,
    },
    itemMeta: {
      fontSize: responsive.fontBody - 1,
      marginTop: 6,
    },
    itemTotal: {
      fontSize: responsive.fontBody,
      marginTop: 6,
    },
    bottomPanel: {
      padding: responsive.paddingDefault + 4,
    },
    totalLabel: {
      fontSize: responsive.fontBody + 1,
    },
    totalValue: {
      fontSize: responsive.fontTitle,
    },
    checkoutBtn: {
      paddingVertical: responsive.paddingDefault + 2,
      marginTop: responsive.paddingDefault + 4,
    },
    checkoutBtnText: {
      fontSize: responsive.fontBody + 1,
    },
    emptyContainer: {
      paddingHorizontal: responsive.paddingDefault,
    },
    emptyEmoji: {
      fontSize: responsive.fontHeading * 2.4,
    },
  };

  if (cartItems.length === 0) {
    return (
      <View style={[styles.emptyContainer, dynamicStyles.emptyContainer]}>
        <Text style={[styles.emptyEmoji, dynamicStyles.emptyEmoji]}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add some mangoes to get started</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, dynamicStyles.header]}>
        <Text style={[styles.title, dynamicStyles.title]}>Shopping Cart</Text>
        <Text style={styles.subtitle}>{totalItems} items</Text>
      </View>

      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.mango.id}
        contentContainerStyle={[styles.list, dynamicStyles.list]}
        renderItem={({ item }) => (
          <View style={[styles.itemCard, dynamicStyles.itemCard]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemName, dynamicStyles.itemName]}>{item.mango.name}</Text>
              <Text style={[styles.itemMeta, dynamicStyles.itemMeta]}>{formatCurrency(item.mango.price)} each</Text>
              <Text style={[styles.itemTotal, dynamicStyles.itemTotal]}>Item Total: {formatCurrency(item.mango.price * item.quantity)}</Text>
              <Pressable onPress={() => updateCartQuantity(item.mango.id, 0)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
            <View style={styles.controls}>
              <Pressable
                style={styles.controlBtn}
                onPress={() => updateCartQuantity(item.mango.id, item.quantity - 1)}
              >
                <Text>−</Text>
              </Pressable>
              <Text style={styles.qty}>{item.quantity}</Text>
              <Pressable
                style={styles.controlBtn}
                onPress={() => updateCartQuantity(item.mango.id, item.quantity + 1)}
              >
                <Text>+</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <View style={[styles.bottomPanel, dynamicStyles.bottomPanel]}>
        <View style={styles.deliveryRow}>
          <Text style={[styles.deliveryLabel, dynamicStyles.totalLabel]}>Delivery</Text>
          <Text style={styles.deliveryValue}>Free</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, dynamicStyles.totalLabel]}>Total</Text>
          <Text style={[styles.totalValue, dynamicStyles.totalValue]}>{formatCurrency(totalAmount)}</Text>
        </View>
        <Pressable style={[styles.checkoutBtn, dynamicStyles.checkoutBtn]} onPress={() => nav.navigate('Checkout')}>
          <Text style={[styles.checkoutBtnText, dynamicStyles.checkoutBtnText]}>Proceed to Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background 
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 52,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  title: { 
    color: '#FFF', 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: -0.4,
    fontSize: 28,
  },
  subtitle: { 
    color: '#E8F5E9', 
    marginTop: 8, 
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
  },
  list: {
    paddingBottom: 240,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 0,
  },
  itemName: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text,
    letterSpacing: -0.2,
    fontSize: 16,
  },
  itemMeta: { 
    color: colors.textMuted, 
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    marginTop: 4,
  },
  itemTotal: { 
    color: colors.primaryDark, 
    fontFamily: 'Poppins-ExtraBold',
    fontSize: 16,
    letterSpacing: -0.2,
    marginTop: 8,
  },
  removeText: { 
    marginTop: 8, 
    color: '#EF4444', 
    fontFamily: 'Poppins-Bold',
    fontSize: 13,
  },
  controls: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 14 
  },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Poppins-ExtraBold',
    fontSize: 18,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  qty: { 
    minWidth: 30, 
    textAlign: 'center', 
    fontFamily: 'Poppins-ExtraBold', 
    fontSize: 17, 
    color: colors.text,
    letterSpacing: 0.2,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  totalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 16, 
    alignItems: 'center' 
  },
  deliveryRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 14, 
    alignItems: 'center' 
  },
  totalLabel: { 
    color: colors.textMuted, 
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
  },
  totalValue: { 
    color: colors.primaryDark, 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: -0.4,
  },
  deliveryLabel: { 
    color: colors.textMuted, 
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
  },
  deliveryValue: { 
    color: colors.primary, 
    fontFamily: 'Poppins-Bold', 
    fontSize: 15,
    letterSpacing: 0.2,
  },
  checkoutBtn: {
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 7,
  },
  checkoutBtnText: { 
    color: '#FFFFFF', 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.4,
    fontSize: 16,
    fontSize: 17,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: '#F8FAFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    textAlign: 'center',
  },
  emptyTitle: { 
    marginTop: 20, 
    fontSize: 26, 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text,
    letterSpacing: -0.3,
  },
  emptyText: { 
    marginTop: 12, 
    color: colors.textMuted,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
  },
});
