import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { formatCurrency } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'MangoDetails'>;

export function MangoDetailsScreen({ route }: Props) {
  const dimensions = useWindowDimensions();
  const { mango } = route.params;
  const { addToCart } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [qty, setQty] = useState(1);

  const dynamicStyles = {
    content: {
      padding: responsive.paddingDefault,
      paddingBottom: responsive.paddingLarge,
      maxWidth: screenSize.isTablet || screenSize.isPC ? Math.min(600, dimensions.width * 0.8) : '100%',
    },
    imageBg: {
      width: '100%',
      height: Math.max(240, dimensions.width * 0.5),
    },
    qtyButtonSize: Math.max(48, responsive.buttonHeight * 0.9),
  };

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: mango.imageUrl }} style={dynamicStyles.imageBg} />
      <View style={dynamicStyles.content}>
        <View style={styles.row}>
          <Text style={[styles.name, { fontSize: responsive.fontHeading }]}>{mango.name}</Text>
          <View style={[styles.category, { paddingHorizontal: responsive.paddingDefault }]}><Text style={[styles.categoryText, { fontSize: responsive.fontLabel }]}>{mango.category}</Text></View>
        </View>

        <Text style={[styles.price, { fontSize: responsive.fontHeading, marginTop: responsive.paddingDefault }]}>{formatCurrency(mango.price)}</Text>
        <Text style={[styles.rating, { fontSize: responsive.fontTitle, marginTop: responsive.paddingSmall }]}>⭐ {mango.rating.toFixed(1)}</Text>

        <Text style={[styles.section, { fontSize: responsive.fontTitle, marginTop: responsive.paddingLarge }]}>Description</Text>
        <Text style={[styles.body, { fontSize: responsive.fontBody, marginTop: responsive.paddingSmall }]}>{mango.description}</Text>

        <Text style={[styles.stock, { fontSize: responsive.fontTitle, marginTop: responsive.paddingDefault }]}>Stock: {mango.stock} kg</Text>

        <View style={styles.qtyRow}>
          <Text style={[styles.section, { fontSize: responsive.fontTitle }]}>Quantity</Text>
          <View style={styles.qtyButtons}>
            <Pressable style={[styles.qtyButton, { width: dynamicStyles.qtyButtonSize, height: dynamicStyles.qtyButtonSize, borderRadius: dynamicStyles.qtyButtonSize / 2 }]} onPress={() => setQty((v) => Math.max(1, v - 1))}>
              <Text style={[styles.qtyButtonText, { fontSize: responsive.fontTitle }]}>-</Text>
            </Pressable>
            <Text style={[styles.qtyText, { fontSize: responsive.fontTitle }]}>{qty}</Text>
            <Pressable style={[styles.qtyButton, { width: dynamicStyles.qtyButtonSize, height: dynamicStyles.qtyButtonSize, borderRadius: dynamicStyles.qtyButtonSize / 2 }]} onPress={() => setQty((v) => Math.min(mango.stock, v + 1))}>
              <Text style={[styles.qtyButtonText, { fontSize: responsive.fontTitle }]}>+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={[styles.addBtn, { paddingVertical: responsive.buttonHeight * 0.45, marginTop: responsive.paddingLarge * 1.5 }]}
          onPress={() => addToCart(mango, qty)}
        >
          <Text style={[styles.addBtnText, { fontSize: responsive.fontTitle }]}>Add To Cart</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontFamily: 'Poppins-ExtraBold', color: colors.text, flex: 1, paddingRight: 8, letterSpacing: -0.4 },
  category: { backgroundColor: '#E8F5E9', borderRadius: 22, paddingVertical: 8, borderWidth: 1, borderColor: '#D4E8D4' },
  categoryText: { color: colors.primaryDark, fontFamily: 'Poppins-Bold' },
  price: { fontFamily: 'Poppins-ExtraBold', color: colors.primaryDark, letterSpacing: -0.4 },
  rating: { color: colors.text, fontFamily: 'Poppins-ExtraBold', letterSpacing: -0.2 },
  section: { fontFamily: 'Poppins-ExtraBold', color: colors.text, letterSpacing: -0.3 },
  body: { color: colors.textMuted, lineHeight: 24, fontFamily: 'Poppins-SemiBold' },
  stock: { color: colors.primary, fontFamily: 'Poppins-ExtraBold', letterSpacing: 0.2 },
  qtyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyButtons: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  qtyButton: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  qtyButtonText: { fontFamily: 'Poppins-ExtraBold', color: '#FFFFFF' },
  qtyText: { minWidth: 45, textAlign: 'center', fontFamily: 'Poppins-ExtraBold', color: colors.text, letterSpacing: 0.3 },
  addBtn: {
    marginBottom: 24,
    backgroundColor: colors.primary,
    borderRadius: 22,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 7,
  },
  addBtnText: { color: '#FFFFFF', fontFamily: 'Poppins-ExtraBold', letterSpacing: 0.4 },
});
