import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CustomerTabParamList, RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { useResponsive } from '../utils/responsive';

type Props = BottomTabScreenProps<CustomerTabParamList, 'Profile'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen(_: Props) {
  const nav = useNavigation<Nav>();
  const { currentUser, logout, updateProfileAddress, isAdmin } = useApp();
  const { screenSize, responsive } = useResponsive();

  const dynamicStyles = {
    content: {
      padding: responsive.paddingDefault,
      paddingBottom: responsive.paddingLarge + 4,
    },
    hero: {
      padding: responsive.paddingLarge + 4,
      marginBottom: responsive.paddingDefault + 4,
    },
    avatar: {
      width: screenSize.isSmallPhone ? 80 : screenSize.isTablet || screenSize.isPC ? 110 : 100,
      height: screenSize.isSmallPhone ? 80 : screenSize.isTablet || screenSize.isPC ? 110 : 100,
      borderRadius: (screenSize.isSmallPhone ? 80 : screenSize.isTablet || screenSize.isPC ? 110 : 100) / 2,
    },
    avatarText: {
      fontSize: screenSize.isSmallPhone ? 32 : screenSize.isTablet || screenSize.isPC ? 48 : 40,
    },
    name: {
      marginTop: responsive.paddingDefault + 4,
      fontSize: responsive.fontTitle,
    },
    email: {
      marginTop: responsive.paddingSmall + 2,
      fontSize: responsive.fontBody,
    },
    card: {
      padding: responsive.paddingDefault + 2,
      marginBottom: responsive.paddingSmall + 4,
    },
    label: {
      fontSize: responsive.fontBody - 1,
      marginBottom: 6,
    },
    value: {
      fontSize: responsive.fontBody,
    },
    action: {
      padding: responsive.paddingDefault + 2,
      marginBottom: responsive.paddingSmall + 4,
    },
    actionText: {
      fontSize: responsive.fontBody + 1,
    },
  };

  if (!currentUser) {
    return (
      <View style={styles.empty}>
        <Text>Not logged in</Text>
      </View>
    );
  }

  const promptAddressUpdate = () => {
    const demoAddress = `Updated address ${new Date().toLocaleTimeString()}`;
    Alert.alert('Update Address', `Set address to:\n${demoAddress}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Update',
        onPress: () => updateProfileAddress(demoAddress),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, dynamicStyles.content]}>
      <View style={[styles.hero, dynamicStyles.hero]}>
        <View style={[styles.avatar, dynamicStyles.avatar]}>
          <Text style={[styles.avatarText, dynamicStyles.avatarText]}>{currentUser.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={[styles.name, dynamicStyles.name]}>{currentUser.name}</Text>
        <Text style={[styles.email, dynamicStyles.email]}>{currentUser.email}</Text>
        {isAdmin ? <Text style={styles.badge}>👑 ADMIN</Text> : null}
      </View>

      <View style={[styles.card, dynamicStyles.card]}>
        <Text style={[styles.label, dynamicStyles.label]}>Phone</Text>
        <Text style={[styles.value, dynamicStyles.value]}>{currentUser.phone}</Text>
      </View>

      <Pressable style={[styles.card, dynamicStyles.card]} onPress={promptAddressUpdate}>
        <Text style={[styles.label, dynamicStyles.label]}>Address (tap to update)</Text>
        <Text style={[styles.value, dynamicStyles.value]}>{currentUser.address}</Text>
      </Pressable>

      <Pressable style={[styles.action, dynamicStyles.action]} onPress={() => nav.navigate('Notifications')}>
        <Text style={[styles.actionText, dynamicStyles.actionText]}>🔔 Notifications</Text>
      </Pressable>

      {isAdmin ? (
        <Pressable style={[styles.action, dynamicStyles.action]} onPress={() => nav.navigate('AdminDashboard')}>
          <Text style={[styles.actionText, dynamicStyles.actionText]}>📊 Open Admin Dashboard</Text>
        </Pressable>
      ) : null}

      <Pressable
        style={[styles.action, styles.logout, dynamicStyles.action]}
        onPress={() => {
          logout();
          nav.reset({ index: 0, routes: [{ name: 'Login' }] });
        }}
      >
        <Text style={[styles.logoutText, dynamicStyles.actionText]}>🚪 Logout</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background 
  },
  content: {},
  hero: {
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 7,
  },
  avatar: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 5,
  },
  avatarText: { 
    fontFamily: 'Poppins-ExtraBold', 
    color: colors.primaryDark,
    letterSpacing: -0.2,
  },
  name: { 
    color: '#FFF', 
    fontFamily: 'Poppins-ExtraBold',
    letterSpacing: -0.3,
  },
  email: { 
    color: '#E8F5E9', 
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
  },
  badge: {
    marginTop: 14,
    backgroundColor: '#FFFFFF2E',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    color: '#FFF',
    fontFamily: 'Poppins-ExtraBold',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 0,
  },
  label: { 
    color: colors.textMuted,
    marginBottom: 8, 
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
  },
  value: { 
    color: colors.text, 
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
  },
  action: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 22,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 0,
  },
  actionText: { 
    color: colors.text, 
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.2,
    fontSize: 16,
  },
  logout: { 
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  logoutText: { 
    color: '#B91C1C', 
    fontFamily: 'Poppins-ExtraBold',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  empty: { 
    flex: 1, 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: '#F8FAFF',
  },
});
