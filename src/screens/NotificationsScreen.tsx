import React, { useEffect } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/colors';
import { timeAgo } from '../utils/format';
import { useResponsive } from '../utils/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export function NotificationsScreen(_: Props) {
  const dimensions = useWindowDimensions();
  const { responsive, screenSize } = useResponsive();
  const { notifications, markAllNotificationsRead, clearNotifications } = useApp();

  useEffect(() => {
    markAllNotificationsRead();
  }, [markAllNotificationsRead]);

  if (notifications.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyEmoji}>🔕</Text>
        <Text style={styles.emptyTitle}>No notifications yet</Text>
        <Text style={styles.emptyText}>We will notify you when order status changes</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.clear} onPress={clearNotifications}>
        <Text style={styles.clearText}>Clear All</Text>
      </Pressable>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.isRead && styles.unread]}>
            {item.title ? <Text style={styles.title}>{item.title}</Text> : null}
            <Text style={styles.message}>{item.message}</Text>
            <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
            {item.orderId ? <Text style={styles.orderTag}>Order #{item.orderId.slice(-8)}</Text> : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  clear: {
    margin: 16,
    alignSelf: 'flex-end',
    backgroundColor: '#FFF',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  clearText: { color: colors.primaryDark, fontFamily: 'Poppins-ExtraBold', fontSize: 16, letterSpacing: 0.2 },
  list: { padding: 20, paddingTop: 10 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 0,
    padding: 20,
    marginBottom: 14,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 3,
  },
  unread: { borderColor: colors.primaryLight, backgroundColor: colors.surfaceSecondary },
  title: { fontFamily: 'Poppins-ExtraBold', color: colors.text, marginBottom: 8, fontSize: 17, letterSpacing: -0.2 },
  message: { color: colors.text, marginBottom: 12, fontSize: 16, fontFamily: 'Poppins-SemiBold', lineHeight: 22 },
  time: { color: colors.textMuted, fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 0.2 },
  orderTag: { marginTop: 10, color: colors.primaryDark, fontSize: 14, fontFamily: 'Poppins-ExtraBold', letterSpacing: 0.2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 80 },
  emptyTitle: { marginTop: 20, fontSize: 28, fontFamily: 'Poppins-ExtraBold', color: colors.text, letterSpacing: -0.4 },
  emptyText: { marginTop: 12, color: colors.textMuted, textAlign: 'center', fontSize: 16, fontFamily: 'Poppins-SemiBold', lineHeight: 22 },
});
