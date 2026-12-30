import Ionicons from '@expo/vector-icons/Ionicons';
import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useUnreadNotificationsCount } from '@/hooks/fetch-hooks/use-notifications';
import { useTheme } from '@/hooks/use-theme';

export const unstable_settings = {
  anchor: 'index',
};

interface WebTabItemProps {
  label: string;
  active: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  badgeCount?: number;
}

function WebTabItem({
  label,
  active,
  icon,
  activeIcon,
  badgeCount = 0,
}: WebTabItemProps) {
  const { colors, radius, spacing } = useTheme();
  const tint = active ? colors.brand.onPrimarySoft : colors.text.secondary;

  return (
    <View
      style={[
        styles.tabContent,
        {
          backgroundColor: active ? colors.brand.primarySoft : 'transparent',
          borderRadius: radius.sm,
          paddingVertical: spacing.xs + 2,
          paddingHorizontal: spacing.md,
          gap: spacing.xxs,
        },
      ]}>
      <View style={styles.iconWrap}>
        <Ionicons name={active ? activeIcon : icon} size={22} color={tint} />
        {badgeCount > 0 ? (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: colors.status.dangerSoft,
                borderRadius: radius.full,
                paddingHorizontal: spacing.xs,
              },
            ]}>
            <ThemedText variant="small" color="onDangerSoft" tabularNums>
              {badgeCount}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <ThemedText variant="small" style={{ color: tint }}>
        {label}
      </ThemedText>
    </View>
  );
}

export default function TabsWebLayout() {
  const pathname = usePathname();
  const { colors, spacing } = useTheme();
  const unreadCount = useUnreadNotificationsCount();

  return (
    <Tabs style={styles.root}>
      <TabSlot />
      <TabList
        style={[
          styles.tabList,
          {
            backgroundColor: colors.surface.raised,
            borderTopColor: colors.border.default,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          },
        ]}>
        <TabTrigger name="index" href="/(tabs)" style={styles.tabItem}>
          <WebTabItem
            label={APP_STRINGS.tabs.orders}
            active={pathname === '/' || pathname === '/index'}
            icon="cube-outline"
            activeIcon="cube"
          />
        </TabTrigger>

        <TabTrigger
          name="notifications"
          href="/(tabs)/notifications"
          style={styles.tabItem}>
          <WebTabItem
            label={APP_STRINGS.tabs.notifications}
            active={pathname === '/notifications'}
            icon="notifications-outline"
            activeIcon="notifications"
            badgeCount={unreadCount}
          />
        </TabTrigger>

        <TabTrigger name="profile" href="/(tabs)/profile" style={styles.tabItem}>
          <WebTabItem
            label={APP_STRINGS.tabs.profile}
            active={pathname === '/profile'}
            icon="person-outline"
            activeIcon="person"
          />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabList: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContent: {
    minWidth: 88,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -6,
    end: -16,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
