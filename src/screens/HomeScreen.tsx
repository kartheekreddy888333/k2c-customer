import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { useResponsive } from '../utils/responsive';
import { formatCurrency } from '../utils/format';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { currentUser, mangoes, unreadCount, cartItems, addToCart, updateCartQuantity } = useApp();
  const { screenSize, responsive } = useResponsive();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const numColumns = screenSize.isSmallPhone ? 1 : screenSize.isTablet || screenSize.isPC ? 3 : 2;

  const getCartQuantity = (mangoId: string) => {
    const cartItem = cartItems.find((item) => item.mango.id === mangoId);
    return cartItem?.quantity ?? 0;
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mangoes;
    return mangoes.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q),
    );
  }, [mangoes, query]);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
  };

  const dynamicStyles = {
    container: {
      paddingHorizontal: responsive.paddingDefault,
    },
    header: {
      marginTop: responsive.paddingSmall,
      marginBottom: responsive.paddingDefault,
      padding: responsive.paddingDefault,
      paddingVertical: responsive.paddingDefault + 4,
    },
    welcome: {
      fontSize: responsive.fontBody + 1,
    },
    hello: {
      fontSize: responsive.fontHeading,
      marginTop: 8,
    },
    bell: {
      width: 56,
      height: 56,
    },
    searchInput: {
      marginBottom: responsive.paddingDefault + 4,
      paddingHorizontal: responsive.paddingDefault,
      paddingVertical: responsive.paddingSmall + 2,
      fontSize: responsive.fontBody,
    },
    titleRow: {
      marginTop: responsive.paddingLarge,
      marginBottom: responsive.paddingDefault + 4,
    },
    title: {
      fontSize: responsive.fontTitle,
    },
    grid: {
      paddingBottom: responsive.paddingLarge,
      paddingHorizontal: 0,
      gap: screenSize.isPC ? 12 : 16,
    },
    card: {
      marginBottom: 0,
    },
    image: {
      marginBottom: 0,
    },
    cardName: {
      fontSize: responsive.fontBody + 1,
    },
    cardCategory: {
      fontSize: responsive.fontBody - 1,
      marginTop: 2,
    },
    cardFooter: {
      marginTop: responsive.paddingSmall + 2,
    },
    price: {
      fontSize: responsive.fontBody,
    },
    emptyWrap: {
      paddingHorizontal: responsive.paddingDefault,
    },
    emptyEmoji: {
      fontSize: responsive.fontHeading * 2.2,
    },
    emptyTitle: {
      fontSize: responsive.fontTitle,
      marginTop: responsive.paddingDefault + 4,
    },
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      <View style={[styles.header, dynamicStyles.header]}>
        <View>
          <Text style={[styles.welcome, dynamicStyles.welcome]}>Welcome to K2C</Text>
          <Text style={[styles.hello, dynamicStyles.hello]}>Hello, {currentUser?.name ?? 'Guest'}!</Text>
        </View>
        <Pressable style={[styles.bell, dynamicStyles.bell]} onPress={() => navigation.navigate('Notifications')}>
          <Text style={styles.bellText}>🔔</Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <TextInput
        placeholder="Search for mangoes"
        value={query}
        onChangeText={setQuery}
        style={[styles.searchInput, dynamicStyles.searchInput]}
      />

      <View style={[styles.titleRow, dynamicStyles.titleRow]}>
        <Text style={[styles.title, dynamicStyles.title]}>Fresh Mangoes</Text>
        <Text style={styles.count}>{filtered.length} items</Text>
      </View>

      <FlatList
        data={filtered}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.grid, dynamicStyles.grid]}
        columnWrapperStyle={styles.colWrap}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={[styles.emptyWrap, dynamicStyles.emptyWrap]}>
            <Text style={[styles.emptyEmoji, dynamicStyles.emptyEmoji]}>🥭</Text>
            <Text style={[styles.emptyTitle, dynamicStyles.emptyTitle]}>No mangoes found</Text>
            <Text style={styles.emptyText}>Try a different keyword or clear search.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const qty = getCartQuantity(item.id);
          return (
            <Pressable
              style={[styles.card, dynamicStyles.card]}
              onPress={() => navigation.navigate('MangoDetails', { mango: item })}
            >
              <View style={styles.imageWrapper}>
                <Image source={{ uri: item.imageUrl }} style={[styles.image, dynamicStyles.image]} />
                <View 
                  style={styles.actionButton}
                  onTouchEnd={(e) => e.stopPropagation()}
                >
                  {qty === 0 ? (
                    <Pressable
                      style={styles.addBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        addToCart(item, 1);
                      }}
                    >
                      <Text style={styles.addBtnText}>➕ Add</Text>
                    </Pressable>
                  ) : (
                    <View style={styles.quantityBadge}>
                      <Pressable
                        style={styles.quantitySmallBtn}
                        onPress={(e) => {
                          e.stopPropagation();
                          updateCartQuantity(item.id, qty - 1);
                        }}
                      >
                        <Text style={styles.quantitySmallBtnText}>−</Text>
                      </Pressable>
                      <Text style={styles.quantityBadgeText}>{qty}</Text>
                      <Pressable
                        style={styles.quantitySmallBtn}
                        onPress={(e) => {
                          e.stopPropagation();
                          addToCart(item, 1);
                        }}
                      >
                        <Text style={styles.quantitySmallBtnText}>+</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.cardContent}>
                <Text numberOfLines={1} style={[styles.cardName, dynamicStyles.cardName]}>{item.name}</Text>
                <Text style={[styles.cardCategory, dynamicStyles.cardCategory]}>{item.category}</Text>
                <View style={[styles.cardFooter, dynamicStyles.cardFooter]}>
                  <Text style={[styles.price, dynamicStyles.price]}>{formatCurrency(item.price)}</Text>
                  <Text style={styles.rating}>⭐ {item.rating.toFixed(1)}</Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
    paddingBottom: 24,
  },
  welcome: { 
    color: 'rgba(255, 255, 255, 0.9)', 
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 0.5,
  },
  hello: { 
    color: '#FFFFFF', 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: -0.5,
  },
  bell: {
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellText: { 
    fontSize: 26 
  },
  badge: {
    position: 'absolute',
    right: -10,
    top: -10,
    backgroundColor: colors.danger,
    borderRadius: 14,
    minWidth: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 5,
  },
  badgeText: { 
    color: '#FFFFFF', 
    fontSize: 12, 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.5,
  },
  searchInput: {
    margin: 0,
    backgroundColor: colors.surface,
    borderWidth: 0,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 15,
    fontFamily: 'Poppins-SemiBold',
    color: colors.text,
    fontSize: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text,
    letterSpacing: -0.5,
    fontSize: 28,
  },
  count: { 
    color: colors.textMuted, 
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
    backgroundColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  grid: { 
    gap: 16,
    paddingHorizontal: 0,
  },
  colWrap: { 
    gap: 16,
    paddingHorizontal: 0,
    flex: 1,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
    borderWidth: 0,
    overflow: 'hidden',
    aspectRatio: 1,
  },
  imageWrapper: {
    position: 'relative',
    overflow: 'hidden',
    flex: 1,
  },
  image: { 
    width: '100%',
    height: '100%',
    borderRadius: 24,
    resizeMode: 'cover',
  },
  actionButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 10,
  },
  addBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: 0.3,
  },
  quantityBadge: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  quantitySmallBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantitySmallBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Poppins-ExtraBold',
    lineHeight: 18,
  },
  quantityBadgeText: {
    fontSize: 15,
    fontFamily: 'Poppins-ExtraBold',
    color: colors.primary,
    minWidth: 20,
    textAlign: 'center',
  },
  cardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(10px)',
    padding: 12,
    paddingBottom: 10,
  },
  cardName: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: '#FFFFFF',
    letterSpacing: -0.3,
    fontSize: 17,
  },
  cardCategory: { 
    color: '#E8E8E8', 
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    marginTop: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingTop: 4,
  },
  price: { 
    color: '#FFD700', 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: -0.3,
    fontSize: 16,
  },
  rating: { 
    fontSize: 13, 
    color: '#FFFFFF', 
    fontFamily: 'Poppins-Bold',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 60,
  },
  emptyEmoji: {
    textAlign: 'center',
  },
  emptyTitle: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.text,
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
    fontSize: 15,
  },
});
