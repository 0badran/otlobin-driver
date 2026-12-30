import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useTheme } from '@/hooks/use-theme';

export interface FormDateFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  minYear?: number;
  maxDate?: Date;
}

interface ParsedIsoDate {
  year: number;
  monthIndex: number;
  day: number;
}

function parseIsoDate(value: string): ParsedIsoDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return null;
  }

  const check = new Date(year, monthIndex, day);
  if (
    check.getFullYear() !== year ||
    check.getMonth() !== monthIndex ||
    check.getDate() !== day
  ) {
    return null;
  }

  return { year, monthIndex, day };
}

function formatIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function FormDateField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  minYear = 1940,
  maxDate,
}: FormDateFieldProps<T>) {
  const { colors, fontFamily, radius, shadows, spacing } = useTheme();
  const [open, setOpen] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  const effectiveMax = useMemo(() => {
    const base = maxDate ?? new Date();
    return {
      year: base.getFullYear(),
      monthIndex: base.getMonth(),
      day: base.getDate(),
    };
  }, [maxDate]);

  const [viewYear, setViewYear] = useState(() =>
    Math.min(2000, effectiveMax.year - 18)
  );
  const [viewMonth, setViewMonth] = useState(0);

  const today = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      monthIndex: now.getMonth(),
      day: now.getDate(),
    };
  }, []);

  const yearsList = useMemo(() => {
    const list: number[] = [];
    for (let y = effectiveMax.year; y >= minYear; y -= 1) {
      list.push(y);
    }
    return list;
  }, [effectiveMax.year, minYear]);

  const openModal = (currentValue: string) => {
    const parsed = parseIsoDate(currentValue);
    if (parsed) {
      const clampedYear = Math.min(Math.max(parsed.year, minYear), effectiveMax.year);
      const clampedMonth =
        clampedYear === effectiveMax.year
          ? Math.min(parsed.monthIndex, effectiveMax.monthIndex)
          : parsed.monthIndex;
      setViewYear(clampedYear);
      setViewMonth(clampedMonth);
    } else {
      const defaultYear = Math.max(
        minYear,
        Math.min(2000, effectiveMax.year - 18)
      );
      setViewYear(defaultYear);
      setViewMonth(0);
    }
    setShowYearPicker(false);
    setOpen(true);
  };

  const canGoPrevMonth = viewYear > minYear || viewMonth > 0;
  const canGoNextMonth =
    viewYear < effectiveMax.year ||
    (viewYear === effectiveMax.year && viewMonth < effectiveMax.monthIndex);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectYear = (year: number) => {
    setViewYear(year);
    if (year === effectiveMax.year && viewMonth > effectiveMax.monthIndex) {
      setViewMonth(effectiveMax.monthIndex);
    }
    setShowYearPicker(false);
  };

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    calendarCells.push(d);
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const stringValue =
          typeof value === 'string' ? value : value == null ? '' : String(value);
        const selected = parseIsoDate(stringValue);

        return (
          <View style={[styles.wrapper, { gap: spacing.xs + 2 }]}>
            <ThemedText variant="label" color="primary">
              {label}
            </ThemedText>

            <Pressable
              onPress={() => openModal(stringValue)}
              accessibilityRole="button"
              accessibilityLabel={label}
              style={[
                styles.inputContainer,
                {
                  minHeight: 48,
                  backgroundColor: colors.surface.raised,
                  borderColor: error
                    ? colors.status.danger
                    : open
                      ? colors.border.focus
                      : colors.border.default,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.md,
                  gap: spacing.sm,
                },
              ]}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={open ? colors.brand.primary : colors.text.muted}
              />

              <ThemedText
                numberOfLines={1}
                style={[
                  styles.valueText,
                  stringValue
                    ? {
                        color: colors.text.primary,
                        fontFamily: fontFamily.mono,
                        fontSize: 15,
                        writingDirection: 'ltr',
                        textAlign: 'right',
                      }
                    : {
                        color: colors.text.muted,
                        fontFamily: fontFamily.regular,
                        fontSize: 14,
                        writingDirection: 'rtl',
                        textAlign: 'right',
                      },
                ]}>
                {stringValue || placeholder || ''}
              </ThemedText>

              <Ionicons
                name="chevron-down-outline"
                size={18}
                color={colors.text.muted}
              />
            </Pressable>

            {error?.message ? (
              <ThemedText variant="bodySm" color="danger">
                {error.message}
              </ThemedText>
            ) : null}

            <Modal
              visible={open}
              transparent
              animationType="fade"
              statusBarTranslucent
              onRequestClose={() => setOpen(false)}>
              <View style={styles.modalRoot}>
                <Pressable
                  style={[
                    StyleSheet.absoluteFill,
                    styles.backdrop,
                    { backgroundColor: colors.surface.overlay },
                  ]}
                  onPress={() => setOpen(false)}
                  accessibilityRole="button"
                  accessibilityLabel={APP_STRINGS.common.close}
                />

                <View
                  accessibilityViewIsModal
                  style={[
                    styles.modalCard,
                    {
                      backgroundColor: colors.surface.raised,
                      borderColor: colors.border.default,
                      borderRadius: radius.lg,
                      padding: spacing.lg,
                      gap: spacing.md,
                      boxShadow: shadows.lg,
                    },
                  ]}>
                  {/* Header */}
                  <View style={styles.headerRow}>
                    <Pressable
                      onPress={handlePrevMonth}
                      disabled={!canGoPrevMonth}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={APP_STRINGS.calendar.previousMonth}
                      style={[
                        styles.navButton,
                        {
                          backgroundColor: colors.surface.subtle,
                          borderRadius: radius.full,
                          opacity: canGoPrevMonth ? 1 : 0.35,
                        },
                      ]}>
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={colors.text.primary}
                      />
                    </Pressable>

                    <Pressable
                      onPress={() => setShowYearPicker((prev) => !prev)}
                      accessibilityRole="button"
                      accessibilityLabel={APP_STRINGS.calendar.selectYear}
                      style={[
                        styles.monthYearPill,
                        {
                          backgroundColor: showYearPicker
                            ? colors.brand.primarySoft
                            : colors.surface.subtle,
                          borderRadius: radius.full,
                          paddingHorizontal: spacing.md,
                          paddingVertical: spacing.xs + 2,
                          gap: spacing.xs,
                        },
                      ]}>
                      <ThemedText
                        variant="title"
                        color={showYearPicker ? 'onPrimarySoft' : 'primary'}>
                        {`${APP_STRINGS.calendar.months[viewMonth]} ${viewYear}`}
                      </ThemedText>
                      <Ionicons
                        name={showYearPicker ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color={
                          showYearPicker
                            ? colors.brand.onPrimarySoft
                            : colors.text.secondary
                        }
                      />
                    </Pressable>

                    <Pressable
                      onPress={handleNextMonth}
                      disabled={!canGoNextMonth}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={APP_STRINGS.calendar.nextMonth}
                      style={[
                        styles.navButton,
                        {
                          backgroundColor: colors.surface.subtle,
                          borderRadius: radius.full,
                          opacity: canGoNextMonth ? 1 : 0.35,
                        },
                      ]}>
                      <Ionicons
                        name="chevron-back"
                        size={20}
                        color={colors.text.primary}
                      />
                    </Pressable>
                  </View>

                  {showYearPicker ? (
                    <ScrollView
                      style={styles.yearScroll}
                      contentContainerStyle={[styles.yearGrid, { gap: spacing.xs }]}
                      showsVerticalScrollIndicator={false}>
                      {yearsList.map((year) => {
                        const isSelectedYear = year === viewYear;
                        return (
                          <Pressable
                            key={year}
                            onPress={() => handleSelectYear(year)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isSelectedYear }}
                            style={[
                              styles.yearCell,
                              {
                                backgroundColor: isSelectedYear
                                  ? colors.brand.primary
                                  : colors.surface.subtle,
                                borderRadius: radius.md,
                                paddingVertical: spacing.sm,
                              },
                            ]}>
                            <ThemedText
                              variant="label"
                              tabularNums
                              style={{
                                color: isSelectedYear
                                  ? colors.brand.onPrimary
                                  : colors.text.primary,
                              }}>
                              {String(year)}
                            </ThemedText>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  ) : (
                    <View style={{ gap: spacing.xs }}>
                      <View style={styles.weekRow}>
                        {APP_STRINGS.calendar.weekdaysShort.map((weekday) => (
                          <View key={weekday} style={styles.weekdayCell}>
                            <ThemedText variant="small" color="secondary">
                              {weekday}
                            </ThemedText>
                          </View>
                        ))}
                      </View>

                      <View style={styles.daysGrid}>
                        {calendarCells.map((day, idx) => {
                          if (day === null) {
                            return <View key={`empty-${idx}`} style={styles.dayCell} />;
                          }

                          const isAfterMax =
                            viewYear > effectiveMax.year ||
                            (viewYear === effectiveMax.year &&
                              viewMonth > effectiveMax.monthIndex) ||
                            (viewYear === effectiveMax.year &&
                              viewMonth === effectiveMax.monthIndex &&
                              day > effectiveMax.day);

                          const isSelected =
                            selected !== null &&
                            selected.year === viewYear &&
                            selected.monthIndex === viewMonth &&
                            selected.day === day;

                          const isToday =
                            today.year === viewYear &&
                            today.monthIndex === viewMonth &&
                            today.day === day;

                          return (
                            <View key={`day-${day}`} style={styles.dayCell}>
                              <Pressable
                                disabled={isAfterMax}
                                onPress={() => {
                                  onChange(formatIsoDate(viewYear, viewMonth, day));
                                  setOpen(false);
                                }}
                                accessibilityRole="button"
                                accessibilityState={{
                                  selected: isSelected,
                                  disabled: isAfterMax,
                                }}
                                style={[
                                  styles.dayButton,
                                  {
                                    borderRadius: radius.full,
                                    backgroundColor: isSelected
                                      ? colors.brand.primary
                                      : 'transparent',
                                    borderWidth: !isSelected && isToday ? 1 : 0,
                                    borderColor: colors.brand.primary,
                                    opacity: isAfterMax ? 0.35 : 1,
                                  },
                                ]}>
                                <ThemedText
                                  variant="bodyMedium"
                                  tabularNums
                                  style={{
                                    color: isSelected
                                      ? colors.brand.onPrimary
                                      : colors.text.primary,
                                  }}>
                                  {String(day)}
                                </ThemedText>
                              </Pressable>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}

                  {/* Footer */}
                  <View style={[styles.footerRow, { gap: spacing.sm }]}>
                    <Button
                      title={APP_STRINGS.common.cancel}
                      variant="outline"
                      size="sm"
                      onPress={() => setOpen(false)}
                    />
                    {stringValue ? (
                      <Button
                        title={APP_STRINGS.calendar.clear}
                        variant="ghost"
                        size="sm"
                        onPress={() => {
                          onChange('');
                          setOpen(false);
                        }}
                      />
                    ) : null}
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  valueText: {
    flex: 1,
    paddingVertical: 10,
    fontVariant: ['tabular-nums'],
  },
  modalRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  backdrop: {
    opacity: 0.45,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthYearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearScroll: {
    maxHeight: 260,
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  yearCell: {
    width: '31%',
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
