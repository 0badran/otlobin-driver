import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import type { DriverActiveOrder } from '@/types/api/driver';
import { formatPricePiasters } from '@/utils/formatters';

export interface ReturningOrderCardProps {
  order: DriverActiveOrder;
  onOpen: (orderId: number) => void;
}

export function ReturningOrderCard({ order, onOpen }: ReturningOrderCardProps) {
  const { colors, spacing } = useTheme();
  const returningStops = order.stops.filter((s) => s.status === 'returning');
  const refundSum = returningStops.reduce(
    (sum, s) => sum + s.driverPayStorePiasters,
    0
  );

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.header}>
        <View style={[styles.row, { gap: spacing.sm }]}>
          <ThemedText variant="monoMd" color="primary" ltr tabularNums>
            {`#${order.orderNumber}`}
          </ThemedText>
          <Badge label={APP_STRINGS.returnOrder.statusBadge} tone="warning" />
        </View>
        <ThemedText variant="bodySm" color="secondary">
          {`${APP_STRINGS.orders.returningStopsLabel}: ${returningStops.length}`}
        </ThemedText>
      </View>

      <View
        style={[
          styles.amountRow,
          {
            borderTopColor: colors.border.default,
            paddingTop: spacing.sm,
          },
        ]}>
        <ThemedText variant="bodySm" color="secondary">
          {APP_STRINGS.orders.refundableFromStoresLabel}
        </ThemedText>
        <ThemedText variant="monoMd" color="primary" tabularNums>
          {formatPricePiasters(refundSum || order.totalDriverPayStoresPiasters)}
        </ThemedText>
      </View>

      <Button
        title={APP_STRINGS.orders.returningCardCta}
        variant="primary"
        fullWidth
        onPress={() => onOpen(order.id)}
        leftIcon={
          <Ionicons
            name="return-up-back-outline"
            size={18}
            color={colors.brand.onPrimary}
          />
        }
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },
});
