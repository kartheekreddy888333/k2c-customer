import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, CustomerTabParamList } from './types';
import { colors } from '../theme/colors';
import { SplashScreen } from '../screens/SplashScreen';
import { MangoFestScreen } from '../screens/MangoFestScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CartScreen } from '../screens/CartScreen';
import { OrdersScreen } from '../screens/OrdersScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { MangoDetailsScreen } from '../screens/MangoDetailsScreen';
import { CheckoutScreen } from '../screens/CheckoutScreen';
import { AddressConfirmationScreen } from '../screens/AddressConfirmationScreen';
import { PaymentMethodScreen } from '../screens/PaymentMethodScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { useApp } from '../context/AppContext';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<CustomerTabParamList>();

function CustomerTabs() {
  const { totalItems, customerOrders } = useApp();

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopColor: '#E5E7EB',
        },
        tabBarIcon: ({ color, size }) => {
          const map: Record<keyof CustomerTabParamList, keyof typeof Ionicons.glyphMap> = {
            Home: 'home',
            Cart: 'cart',
            Orders: 'bag-handle',
            Profile: 'person',
          };
          return <Ionicons name={map[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tabs.Screen
        name="Cart"
        component={CartScreen}
        options={{
          tabBarLabel: 'Cart',
          tabBarBadge: totalItems > 0 ? (totalItems > 99 ? '99+' : totalItems) : undefined,
        }}
      />
      <Tabs.Screen
        name="Orders"
        component={OrdersScreen}
        options={{
          tabBarLabel: 'Orders',
          tabBarBadge: customerOrders.length > 0 ? customerOrders.length : undefined,
        }}
      />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerTintColor: colors.text,
          headerStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="MangoFest" component={MangoFestScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
        <Stack.Screen name="CustomerTabs" component={CustomerTabs} options={{ headerShown: false }} />
        <Stack.Screen name="MangoDetails" component={MangoDetailsScreen} options={{ title: 'Mango Details' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Order Summary' }} />
        <Stack.Screen name="AddressConfirmation" component={AddressConfirmationScreen} options={{ title: 'Confirm Address' }} />
        <Stack.Screen name="PaymentMethod" component={PaymentMethodScreen} options={{ title: 'Payment Method' }} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
