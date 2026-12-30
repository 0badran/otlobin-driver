import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

export interface FormTextFieldProps<T extends FieldValues>
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  helperText?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  isPassword?: boolean;
  ltr?: boolean;
  mono?: boolean;
}

export function FormTextField<T extends FieldValues>({
  control,
  name,
  label,
  helperText,
  icon,
  isPassword = false,
  ltr = false,
  mono = false,
  multiline = false,
  style,
  ...rest
}: FormTextFieldProps<T>) {
  const { colors, fontFamily, radius, spacing } = useTheme();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={[styles.wrapper, { gap: spacing.xs + 2 }]}>
          <ThemedText variant="label" color="primary">
            {label}
          </ThemedText>

          <View
            style={[
              styles.inputContainer,
              {
                minHeight: multiline ? 88 : 48,
                backgroundColor: colors.surface.raised,
                borderColor: error
                  ? colors.status.danger
                  : focused
                    ? colors.border.focus
                    : colors.border.default,
                borderRadius: radius.md,
                paddingHorizontal: spacing.md,
                gap: spacing.sm,
                alignItems: multiline ? 'flex-start' : 'center',
                paddingVertical: multiline ? spacing.sm : 0,
              },
            ]}>
            {icon ? (
              <Ionicons
                name={icon}
                size={20}
                color={focused ? colors.brand.primary : colors.text.muted}
                style={multiline ? styles.multilineIcon : undefined}
              />
            ) : null}

            <TextInput
              value={typeof value === 'string' ? value : value == null ? '' : String(value)}
              onChangeText={onChange}
              onBlur={() => {
                setFocused(false);
                onBlur();
              }}
              onFocus={() => setFocused(true)}
              placeholderTextColor={colors.text.muted}
              secureTextEntry={isPassword && !passwordVisible}
              multiline={multiline}
              textAlignVertical={multiline ? 'top' : 'center'}
              style={[
                styles.input,
                {
                  color: colors.text.primary,
                  fontFamily: mono ? fontFamily.mono : fontFamily.regular,
                  fontSize: mono ? 15 : 14,
                  writingDirection: ltr || mono ? 'ltr' : 'rtl',
                  textAlign: 'right',
                },
                style,
              ]}
              {...rest}
            />

            {isPassword ? (
              <Pressable
                onPress={() => setPasswordVisible((prev) => !prev)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={
                  passwordVisible
                    ? APP_STRINGS.auth.hidePassword
                    : APP_STRINGS.auth.showPassword
                }
                style={styles.eyeButton}>
                <Ionicons
                  name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.text.secondary}
                />
              </Pressable>
            ) : null}
          </View>

          {error?.message ? (
            <ThemedText variant="bodySm" color="danger">
              {error.message}
            </ThemedText>
          ) : helperText ? (
            <ThemedText variant="bodySm" color="secondary">
              {helperText}
            </ThemedText>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontVariant: ['tabular-nums'],
  },
  multilineIcon: {
    marginTop: 8,
  },
  eyeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
