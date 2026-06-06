import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  useWindowDimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { Order, OrderStatus } from '../types/models';
import { formatCurrency, formatDate } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminDashboard'>;
type Section = 'overview' | 'inventory' | 'orders';

const statusFlow: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export function AdminDashboardScreen({ navigation }: Props) {
  const dimensions = useWindowDimensions();
  const { responsive, screenSize } = useResponsive();
  const {
    mangoes,
    orders,
    addMango,
    updateMango,
    deleteMango,
    updateOrderStatus,
    setOrderDeliveryDate,
    logout,
  } = useApp();

  const [section, setSection] = useState<Section>('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1553279768-865429fa0078?w=600');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('Regular');

  const revenue = useMemo(() => orders.reduce((sum, item) => sum + item.totalAmount, 0), [orders]);
  const lowStock = useMemo(() => mangoes.filter((item) => item.stock < 70).length, [mangoes]);

  const pickImageFromLibrary = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUrl(result.assets[0]!.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image from library');
    }
  };

  const pickImageFromCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUrl(result.assets[0]!.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture image');
    }
  };

  const clearForm = () => {
    setSelectedId(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setCategory('Regular');
    setImageUrl('https://images.unsplash.com/photo-1553279768-865429fa0078?w=600');
  };

  const submitInventory = () => {
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!name || !description || Number.isNaN(parsedPrice) || Number.isNaN(parsedStock)) return;

    const payload = {
      name,
      description,
      price: parsedPrice,
      imageUrl,
      stock: parsedStock,
      category,
    };

    if (selectedId) {
      updateMango(selectedId, payload);
    } else {
      addMango(payload);
    }

    clearForm();
  };

  const cycleStatus = (orderId: string, current: OrderStatus) => {
    const idx = statusFlow.indexOf(current);
    const next = statusFlow[Math.min(idx + 1, statusFlow.length - 1)] ?? 'delivered';
    updateOrderStatus(orderId, next);
  };

  const extractCoordinates = (value: string): { latitude: number; longitude: number } | null => {
    const match = value.match(/Lat:\s*(-?\d+(?:\.\d+)?),\s*Lng:\s*(-?\d+(?:\.\d+)?)/i);
    if (!match) return null;
    const latitude = Number(match[1]);
    const longitude = Number(match[2]);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;
    return { latitude, longitude };
  };

  const trackOrderLocation = async (order: Order) => {
    try {
      let target = extractCoordinates(order.shippingAddress);

      if (!target && order.shippingAddress.trim()) {
        const geocoded = await Location.geocodeAsync(order.shippingAddress);
        if (geocoded.length > 0) {
          target = {
            latitude: geocoded[0]!.latitude,
            longitude: geocoded[0]!.longitude,
          };
        }
      }

      const mapsUrl = target
        ? Platform.OS === 'ios'
          ? `http://maps.apple.com/?ll=${target.latitude},${target.longitude}`
          : `https://www.google.com/maps/search/?api=1&query=${target.latitude},${target.longitude}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.shippingAddress)}`;

      const supported = await Linking.canOpenURL(mapsUrl);
      if (!supported) {
        Alert.alert('Map unavailable', 'Unable to open map app on this device.');
        return;
      }

      await Linking.openURL(mapsUrl);

      if (order.status !== 'shipped' && order.status !== 'delivered' && order.status !== 'cancelled') {
        updateOrderStatus(order.id, 'shipped');
      }
    } catch (error) {
      Alert.alert('Tracking error', 'Could not open delivery location.');
    }
  };

  const markOrderDelivered = (orderId: string) => {
    updateOrderStatus(orderId, 'delivered');
  };

  const renderOverview = () => (
    <View style={styles.sectionContent}>
      <View style={[styles.metric, { backgroundColor: '#DBEAFE' }]}>
        <Text style={styles.metricLabel}>Total Revenue</Text>
        <Text style={styles.metricValue}>{formatCurrency(revenue)}</Text>
      </View>
      <View style={[styles.metric, { backgroundColor: '#EDE9FE' }]}>
        <Text style={styles.metricLabel}>Total Orders</Text>
        <Text style={styles.metricValue}>{orders.length}</Text>
      </View>
      <View style={[styles.metric, { backgroundColor: '#FFEDD5' }]}>
        <Text style={styles.metricLabel}>Low Stock Alert</Text>
        <Text style={styles.metricValue}>{lowStock}</Text>
      </View>
      <View style={[styles.metric, { backgroundColor: '#DCFCE7' }]}>
        <Text style={styles.metricLabel}>Mango Varieties</Text>
        <Text style={styles.metricValue}>{mangoes.length}</Text>
      </View>
    </View>
  );

  const renderInventory = () => (
    <ScrollView style={styles.sectionContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.panelTitle}>{selectedId ? 'Update Mango' : 'Add Mango'}</Text>
      
      {/* Image Preview and Picker */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.imagePreview} />
        <View style={styles.imageBtnRow}>
          <Pressable style={styles.imageBtn} onPress={pickImageFromCamera}>
            <Text style={styles.imageBtnText}>📷 Camera</Text>
          </Pressable>
          <Pressable style={styles.imageBtn} onPress={pickImageFromLibrary}>
            <Text style={styles.imageBtnText}>🖼️ Gallery</Text>
          </Pressable>
        </View>
      </View>

      <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Description" value={description} onChangeText={setDescription} style={styles.input} />
      <TextInput placeholder="Price" value={price} onChangeText={setPrice} keyboardType="numeric" style={styles.input} />
      <TextInput placeholder="Stock" value={stock} onChangeText={setStock} keyboardType="numeric" style={styles.input} />
      <TextInput placeholder="Category" value={category} onChangeText={setCategory} style={styles.input} />

      <View style={styles.btnRow}>
        <Pressable style={styles.saveBtn} onPress={submitInventory}>
          <Text style={styles.saveBtnText}>{selectedId ? 'Update' : 'Add'}</Text>
        </Pressable>
        <Pressable style={styles.cancelBtn} onPress={clearForm}>
          <Text style={styles.cancelBtnText}>Clear</Text>
        </Pressable>
      </View>

      <Text style={[styles.panelTitle, { marginTop: 20 }]}>Inventory</Text>
      {mangoes.map((item) => (
        <View key={item.id} style={styles.inventoryCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.invTitle}>{item.name}</Text>
            <Text style={styles.invMeta}>{item.category} - Stock {item.stock}</Text>
            <Text style={styles.invPrice}>{formatCurrency(item.price)}</Text>
          </View>
          <View style={styles.inventoryActions}>
            <Pressable
              style={styles.smallBtn}
              onPress={() => {
                setSelectedId(item.id);
                setName(item.name);
                setDescription(item.description);
                setPrice(String(item.price));
                setStock(String(item.stock));
                setCategory(item.category);
                setImageUrl(item.imageUrl);
                setSection('inventory');
              }}
            >
              <Text>Edit</Text>
            </Pressable>
            <Pressable style={[styles.smallBtn, styles.deleteBtn]} onPress={() => deleteMango(item.id)}>
              <Text style={{ color: '#B91C1C' }}>Delete</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderOrders = () => (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.sectionContent}
      renderItem={({ item }) => (
        <View style={styles.orderCard}>
          <Text style={styles.invTitle}>Order #{item.id.slice(-8)}</Text>
          <Text style={styles.invMeta}>{item.customerName} - {formatDate(item.orderDate)}</Text>
          <Text style={styles.phoneText}>Phone: {item.customerPhone || 'N/A'}</Text>
          <Text style={styles.invPrice}>{formatCurrency(item.totalAmount)}</Text>
          <Text style={styles.orderStatus}>Status: {item.status}</Text>
          {item.expectedDeliveryDate ? <Text style={styles.invMeta}>Delivery: {formatDate(item.expectedDeliveryDate)}</Text> : null}

          <Text style={styles.actionLabel}>Delivery Actions</Text>
          <View style={styles.btnRow}>
            <Pressable style={[styles.smallBtn, styles.trackBtn]} onPress={() => trackOrderLocation(item)}>
              <Text style={styles.trackBtnText}>Track Location</Text>
            </Pressable>
            {item.status !== 'delivered' && item.status !== 'cancelled' ? (
              <Pressable style={[styles.smallBtn, styles.deliveredBtn]} onPress={() => markOrderDelivered(item.id)}>
                <Text style={styles.deliveredBtnText}>Mark Delivered</Text>
              </Pressable>
            ) : null}
          </View>

          <Text style={styles.actionLabel}>Order Workflow</Text>
          <View style={styles.btnRow}>
            <Pressable
              style={styles.smallBtn}
              onPress={() => setOrderDeliveryDate(item.id, new Date(Date.now() + 3 * 86400000).toISOString())}
            >
              <Text>+3 Day Delivery</Text>
            </Pressable>
            <Pressable style={styles.smallBtn} onPress={() => cycleStatus(item.id, item.status)}>
              <Text>Next Status</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>K2C Admin Panel</Text>
        <Pressable
          onPress={() => {
            logout();
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          }}
        >
          <Text style={styles.logout}>Logout</Text>
        </Pressable>
      </View>

      <View style={styles.switcher}>
        {(['overview', 'inventory', 'orders'] as Section[]).map((tab) => (
          <Pressable
            key={tab}
            style={[styles.tab, section === tab && styles.tabActive]}
            onPress={() => setSection(tab)}
          >
            <Text style={[styles.tabText, section === tab && styles.tabTextActive]}>{tab.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>

      {section === 'overview' ? renderOverview() : null}
      {section === 'inventory' ? renderInventory() : null}
      {section === 'orders' ? renderOrders() : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  topTitle: { color: '#FFF', fontSize: 22, fontFamily: 'Poppins-Bold' },
  logout: { color: '#FEF3C7', fontFamily: 'Poppins-Bold', fontSize: 15 },
  switcher: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#F9FAFB',
  },
  tab: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  tabActive: { backgroundColor: '#DCFCE7', borderColor: colors.primary },
  tabText: { color: colors.textMuted, fontFamily: 'Poppins-Bold', fontSize: 13 },
  tabTextActive: { color: colors.primaryDark },
  sectionContent: { padding: 16, paddingBottom: 20 },
  metric: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  metricLabel: { color: colors.textMuted, fontFamily: 'Poppins-Bold', marginBottom: 8, fontSize: 14 },
  metricValue: { color: colors.text, fontSize: 28, fontFamily: 'Poppins-Bold' },
  panelTitle: { fontSize: 20, fontFamily: 'Poppins-Bold', color: colors.text, marginBottom: 16 },
  imageContainer: {
    marginBottom: 18,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginBottom: 14,
    backgroundColor: '#F3F4F6',
  },
  imageBtnRow: { flexDirection: 'row', gap: 12 },
  imageBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  imageBtnText: { color: '#FFF', fontFamily: 'Poppins-Bold', fontSize: 14 },
  input: {
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    fontFamily: 'Poppins-Medium',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 6, marginBottom: 20 },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  saveBtnText: { color: '#FFF', fontFamily: 'Poppins-Bold', fontSize: 15 },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelBtnText: { fontFamily: 'Poppins-Bold', fontSize: 15, color: colors.text },
  inventoryCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  invTitle: { fontFamily: 'Poppins-Bold', color: colors.text, fontSize: 16 },
  invMeta: { color: colors.textMuted, marginTop: 6, fontSize: 13, fontFamily: 'Poppins-Medium' },
  phoneText: { color: colors.text, marginTop: 4, fontSize: 13, fontFamily: 'Poppins-Bold' },
  actionLabel: { marginTop: 12, marginBottom: 6, color: colors.textMuted, fontFamily: 'Poppins-Bold', fontSize: 12 },
  invPrice: { color: colors.primaryDark, marginTop: 8, fontFamily: 'Poppins-Bold', fontSize: 16 },
  inventoryActions: { gap: 8, flexDirection: 'row' },
  smallBtn: {
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    fontFamily: 'Poppins-Bold',
  },
  deleteBtn: { backgroundColor: '#FEE2E2' },
  orderCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  orderStatus: { marginTop: 10, fontFamily: 'Poppins-Bold', color: colors.info, fontSize: 15 },
  trackBtn: { backgroundColor: '#DBEAFE' },
  trackBtnText: { color: '#1D4ED8', fontFamily: 'Poppins-Bold' },
  deliveredBtn: { backgroundColor: '#DCFCE7' },
  deliveredBtnText: { color: '#166534', fontFamily: 'Poppins-Bold' },
});
