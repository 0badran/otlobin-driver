import Ionicons from '@expo/vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { FormTextField } from '@/components/ui/form-text-field';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';
import {
  failDeliverySchema,
  type FailDeliveryFormValues,
} from '@/schemas/forms';
import type { FailDeliveryReason } from '@/types/api/driver';
import { formatPricePiasters } from '@/utils/formatters';

const REASON_OPTIONS: FailDeliveryReason[] = [
  'customer_refused',
  'customer_no_answer',
  'driver_issue',
  'store_issue',
  'other',
];

export interface FailDeliverySheetProps {
  deliveryFeePiasters: number;
  submitting: boolean;
  onSubmit: (values: FailDeliveryFormValues) => void;
}

export function FailDeliverySheet({
  deliveryFeePiasters,
  submitting,
  onSubmit,
}: FailDeliverySheetProps) {
  const { colors, radius, spacing } = useTheme();

  const { control, handleSubmit } = useForm<FailDeliveryFormValues>({
    resolver: zodResolver(failDeliverySchema),
    defaultValues: {
      reason: 'customer_refused',
      deliveryFeePaidByCustomer: true,
      note: '',
    },
  });

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: colors.border.default,
          paddingTop: spacing.md,
          gap: spacing.md,
        },
      ]}>
      <ThemedText variant="title">{APP_STRINGS.orders.failSheetTitle}</ThemedText>

      <Controller
        control={control}
        name="reason"
        render={({ field: { value: selectedReason, onChange } }) => (
          <View style={{ gap: spacing.xs + 2 }}>
            {REASON_OPTIONS.map((reason) => {
              const active = selectedReason === reason;
              return (
                <Pressable
                  key={reason}
                  onPress={() => onChange(reason)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.radioRow,
                    {
                      backgroundColor: active
                        ? colors.brand.primarySoft
                        : colors.surface.subtle,
                      borderColor: active ? colors.brand.primary : colors.border.default,
                      borderRadius: radius.md,
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.sm + 2,
                      gap: spacing.sm,
                    },
                  ]}>
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={active ? colors.brand.primary : colors.text.muted}
                  />
                  <ThemedText
                    variant="body"
                    color={active ? 'onPrimarySoft' : 'primary'}
                    style={styles.flex1}>
                    {APP_STRINGS.orders.failReasons[reason]}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        )}
      />

      <Controller
        control={control}
        name="deliveryFeePaidByCustomer"
        render={({ field: { value, onChange } }) => (
          <Pressable
            onPress={() => onChange(!value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: value }}
            style={[
              styles.checkboxRow,
              {
                backgroundColor: colors.surface.subtle,
                borderColor: colors.border.default,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm + 2,
                gap: spacing.sm,
              },
            ]}>
            <Ionicons
              name={value ? 'checkbox' : 'square-outline'}
              size={22}
              color={value ? colors.brand.primary : colors.text.muted}
            />
            <ThemedText variant="bodySm" color="primary" style={styles.flex1}>
              {`${APP_STRINGS.orders.failDeliveryFeeCheckboxPrefix} (${formatPricePiasters(deliveryFeePiasters)}) ${APP_STRINGS.orders.failDeliveryFeeCheckboxSuffix}`}
            </ThemedText>
          </Pressable>
        )}
      />

      <FormTextField
        control={control}
        name="note"
        label={APP_STRINGS.orders.failNoteLabel}
        placeholder={APP_STRINGS.orders.failNotePlaceholder}
        multiline
        maxLength={500}
      />

      <Button
        title={APP_STRINGS.orders.failConfirmButton}
        variant="danger"
        loading={submitting}
        fullWidth
        onPress={() => void handleSubmit(onSubmit)()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  flex1: {
    flex: 1,
  },
});
