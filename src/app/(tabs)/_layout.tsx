import { NativeTabs } from 'expo-router/native-tabs';

import { APP_STRINGS } from '@/constants/strings';
import { useUnreadNotificationsCount } from '@/hooks/fetch-hooks/use-notifications';
import { useTheme } from '@/hooks/use-theme';

export const unstable_settings = {
  anchor: 'index',
};

export default function TabsLayout() {
  const { colors } = useTheme();
  const unreadCount = useUnreadNotificationsCount();

  return (
    <NativeTabs
      sidebarAdaptable={false}
      backgroundColor={colors.surface.raised}
      indicatorColor={colors.brand.primarySoft}
      badgeBackgroundColor={colors.status.danger}
      iconColor={{
        selected: colors.brand.onPrimarySoft,
        default: colors.text.secondary,
      }}
      labelStyle={{
        selected: { color: colors.brand.onPrimarySoft },
        default: { color: colors.text.secondary },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{APP_STRINGS.tabs.orders}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'shippingbox', selected: 'shippingbox.fill' }}
          md="local_shipping"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="notifications">
        <NativeTabs.Trigger.Label>
          {APP_STRINGS.tabs.notifications}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bell', selected: 'bell.fill' }}
          md="notifications"
        />
        {unreadCount > 0 ? (
          <NativeTabs.Trigger.Badge selectedBackgroundColor={colors.status.danger}>
            {String(unreadCount)}
          </NativeTabs.Trigger.Badge>
        ) : null}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>{APP_STRINGS.tabs.profile}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          md="person"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
