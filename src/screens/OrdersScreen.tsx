import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CustomerTabParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { useResponsive } from '../utils/responsive';
import { formatCurrency, formatDate } from '../utils/format';

type Props = BottomTabScreenProps<CustomerTabParamList, 'Orders'>;

export function OrdersScreen(_: Props) {
  const { customerOrders } = useApp();
  const { responsive } = useResponsive();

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
    },
    card: {
      padding: responsive.paddingDefault + 2,
      marginBottom: responsive.paddingSmall + 4,
    },
    orderId: {
      fontSize: responsive.fontBody + 1,
    },
    date: {
      fontSize: responsive.fontBody - 1,
      marginTop: 6,
    },
    itemRow: {
      marginTop: responsive.paddingSmall + 2,
    },
    itemName: {
      fontSize: responsive.fontBody - 1,
    },
    itemPrice: {
      fontSize: responsive.fontBody,
    },
    totalValue: {
      fontSize: responsive.fontTitle,
    },
    emptyContainer: {
      paddingHorizontal: responsive.paddingDefault,
    },
    emptyEmoji: {
      fontSize: responsive.fontHeading * 2.4,
    },
  };

  if (customerOrders.length === 0) {
    return (
      <View style={[styles.empty, dynamicStyles.emptyContainer]}>
        <Text style={[styles.emptyEmoji, dynamicStyles.emptyEmoji]}>📦</Text>
        <Text style={styles.emptyTitle}>No orders yet</Text>
        <Text style={styles.emptyText}>Start shopping to see your orders</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, dynamicStyles.header]}>
        <Text style={[styles.title, dynamicStyles.title]}>My Orders</Text>
        <Text style={styles.subtitle}>{customerOrders.length} orders</Text>
      </View>

      <FlatList
        data={customerOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, dynamicStyles.list]}
        renderItem={({ item }) => (
          <View style={[styles.card, dynamicStyles.card]}>
            <View style={styles.row}>
              <Text style={[styles.orderId, dynamicStyles.orderId]}>Order #{item.id.slice(-8)}</Text>
              <View style={[styles.statusPill, statusColor(item.status)]}>
                <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={[styles.date, dynamicStyles.date]}>Placed on {formatDate(item.orderDate)}</Text>
            {item.expectedDeliveryDate ? (
              <Text style={[styles.delivery, dynamicStyles.date]}>Delivery: {formatDate(item.expectedDeliveryDate)}</Text>
            ) : null}

            {item.items.map((orderItem) => (
              <View key={`${item.id}-${orderItem.mango.id}`} style={[styles.itemRow, dynamicStyles.itemRow]}>
                <View style={styles.row}>
                  <Text style={[styles.itemName, dynamicStyles.itemName]}>🥭 {orderItem.mango.name} x {orderItem.quantity}</Text>
                  <Text style={[styles.itemPrice, dynamicStyles.itemPrice]}>{formatCurrency(orderItem.mango.price * orderItem.quantity)}</Text>
                </View>
              </View>
            ))}

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={[styles.totalValue, dynamicStyles.totalValue]}>{formatCurrency(item.totalAmount)}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const statusColor = (status: string) => {
  if (status === 'pending') return { backgroundColor: '#F59E0B' };
  if (status === 'confirmed' || status === 'processing') return { backgroundColor: '#3B82F6' };
  if (status === 'shipped') return { backgroundColor: '#8B5CF6' };
  if (status === 'delivered') return { backgroundColor: '#16A34A' };
  return { backgroundColor: '#EF4444' };
};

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
    letterSpacing: -0.3,
  },
  subtitle: { 
    color: '#E8F5E9', 
    marginTop: 8, 
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginBottom: 14,
    padding: 18,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 0,
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text,
    letterSpacing: -0.2,
    fontSize: 16,
  },
  statusPill: { 
    borderRadius: 12, 
    paddingVertical: 6, 
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  statusText: { 
    color: '#FFF', 
    fontSize: 12, 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.3,
  },
  date: { 
    color: colors.textMuted, 
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
  delivery: { 
    color: colors.info, 
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
  },
  itemRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
  },
  itemName: { 
    color: colors.text, 
    flex: 1, 
    paddingRight: 8, 
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
  },
  itemPrice: { 
    color: colors.primaryDark, 
    fontFamily: 'Poppins-ExtraBold',
    fontSize: 16,
    marginLeft: 8,
  },
  totalRow: {
    marginTop: 18,
    borderTopWidth: 1.5,
    borderTopColor: '#F0F0F0',
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  empty: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#F8FAFF' 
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
