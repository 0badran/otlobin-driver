import Ionicons from '@expo/vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';

import { DriverHeader } from '@/components/domain/driver-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormDateField } from '@/components/ui/form-date-field';
import { FormTextField } from '@/components/ui/form-text-field';
import { ErrorStateCard, LoadingStateCard } from '@/components/ui/states';
import { ThemedText } from '@/components/ui/themed-text';
import { APP_STRINGS } from '@/constants/strings';
import { useAuth } from '@/contexts/auth-context';
import {
  useChangeDriverPassword,
  useDriverProfile,
  useUpdateDriverProfile,
  useUploadDriverPhoto,
} from '@/hooks/fetch-hooks/use-driver-profile';
import { useTheme } from '@/hooks/use-theme';
import {
  changePasswordSchema,
  profileUpdateSchema,
  type ChangePasswordFormValues,
  type ProfileUpdateFormValues,
} from '@/schemas/forms';
import { API_BASE_URL } from '@/services/api/client';
import { useDriverStore } from '@/stores/driver-store';
import { showDialog, showToast } from '@/stores/feedback-store';
import { getArabicErrorMessage } from '@/utils/api-errors';
import { getInitialsArabic, resolveImageUrl } from '@/utils/formatters';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export default function DriverProfileScreen() {
  const { colors, radius, spacing } = useTheme();
  const { signOut } = useAuth();
  const soundEnabled = useDriverStore((s) => s.orderAlertSoundEnabled);
  const setSoundEnabled = useDriverStore((s) => s.setOrderAlertSoundEnabled);

  const profileQuery = useDriverProfile();
  const updateProfileMutation = useUpdateDriverProfile();
  const uploadPhotoMutation = useUploadDriverPhoto();
  const changePasswordMutation = useChangeDriverPassword();

  const profile = profileQuery.data?.profile;

  const profileForm = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: '',
      birthDate: '',
    },
  });

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  useEffect(() => {
    if (profile) {
      profileForm.reset({
        name: profile.name,
        birthDate: profile.birthDate ?? '',
      });
    }
  }, [profile, profileForm]);

  const handleSaveProfile = async (values: ProfileUpdateFormValues) => {
    try {
      await updateProfileMutation.mutateAsync({
        name: values.name,
        birthDate: values.birthDate ? values.birthDate : null,
      });
      showToast({
        message: APP_STRINGS.profile.profileUpdatedToast,
        tone: 'success',
      });
    } catch (err) {
      showToast({
        message: getArabicErrorMessage(err),
        tone: 'danger',
      });
    }
  };

  const handleChangePassword = async (values: ChangePasswordFormValues) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset({ currentPassword: '', newPassword: '' });
      showToast({
        message: APP_STRINGS.profile.passwordUpdatedToast,
        tone: 'success',
        durationMs: 3500,
      });
    } catch (err) {
      showToast({
        message: getArabicErrorMessage(err),
        tone: 'danger',
      });
    }
  };

  const processPickedAsset = async (asset: ImagePicker.ImagePickerAsset) => {
    if (asset.fileSize && asset.fileSize > MAX_PHOTO_BYTES) {
      showToast({
        message: APP_STRINGS.profile.photoTooLargeError,
        tone: 'danger',
      });
      return;
    }

    const fileName = asset.fileName ?? `driver-photo-${Date.now()}.jpg`;
    const mimeType = asset.mimeType ?? 'image/jpeg';

    try {
      await uploadPhotoMutation.mutateAsync({
        uri: asset.uri,
        name: fileName,
        mimeType,
        webFile: (asset as unknown as { file?: File }).file,
      });
      showToast({
        message: APP_STRINGS.profile.photoUpdatedToast,
        tone: 'success',
      });
    } catch (err) {
      showToast({
        message: getArabicErrorMessage(err),
        tone: 'danger',
      });
    }
  };

  const handlePickPhoto = () => {
    showDialog({
      title: APP_STRINGS.profile.photoSourceTitle,
      message: APP_STRINGS.profile.photoSourceMessage,
      tone: 'info',
      actions: [
        {
          label: APP_STRINGS.profile.takePhoto,
          variant: 'outline',
          onPress: async () => {
            const perm = await ImagePicker.requestCameraPermissionsAsync();
            if (!perm.granted) return;
            const res = await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });
            if (!res.canceled && res.assets[0]) {
              await processPickedAsset(res.assets[0]);
            }
          },
        },
        {
          label: APP_STRINGS.profile.chooseFromGallery,
          variant: 'primary',
          onPress: async () => {
            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!perm.granted) return;
            const res = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });
            if (!res.canceled && res.assets[0]) {
              await processPickedAsset(res.assets[0]);
            }
          },
        },
      ],
    });
  };

  const handleLogout = () => {
    showDialog({
      title: APP_STRINGS.profile.logoutDialogTitle,
      message: APP_STRINGS.profile.logoutDialogMessage,
      tone: 'danger',
      actions: [
        { label: APP_STRINGS.common.cancel, variant: 'outline' },
        {
          label: APP_STRINGS.profile.logoutConfirm,
          variant: 'danger',
          onPress: async () => {
            await signOut();
          },
        },
      ],
    });
  };

  const vehicleLabel =
    profile?.vehicleType === 'motorcycle'
      ? APP_STRINGS.profile.vehicleMotorcycle
      : profile?.vehicleType === 'bicycle'
        ? APP_STRINGS.profile.vehicleBicycle
        : APP_STRINGS.profile.vehicleUnassigned;

  const photoUri = resolveImageUrl(profile?.photoUrl, API_BASE_URL);

  return (
    <View style={[styles.root, { backgroundColor: colors.surface.default }]}>
      <DriverHeader />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xl,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={profileQuery.isRefetching}
            onRefresh={() => void profileQuery.refetch()}
            tintColor={colors.brand.primary}
            colors={[colors.brand.primary]}
          />
        }>
        <View style={[styles.inner, { gap: spacing.lg }]}>
          {profileQuery.isLoading ? (
            <LoadingStateCard />
          ) : profileQuery.isError || !profile ? (
            <ErrorStateCard
              message={getArabicErrorMessage(profileQuery.error)}
              onRetry={() => void profileQuery.refetch()}
            />
          ) : (
            <>
              {/* Driver Identity Card */}
              <Card style={[styles.identityCard, { gap: spacing.md }]}>
                <Pressable
                  onPress={handlePickPhoto}
                  accessibilityRole="button"
                  accessibilityLabel={APP_STRINGS.profile.changePhoto}
                  style={styles.avatarWrap}>
                  {photoUri ? (
                    <Image
                      source={{ uri: photoUri }}
                      style={[
                        styles.avatar,
                        {
                          borderColor: colors.border.default,
                          borderRadius: radius.full,
                        },
                      ]}
                      contentFit="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.avatar,
                        styles.avatarFallback,
                        {
                          backgroundColor: colors.brand.primarySoft,
                          borderColor: colors.border.default,
                          borderRadius: radius.full,
                        },
                      ]}>
                      <ThemedText variant="h2" color="onPrimarySoft">
                        {getInitialsArabic(profile.name)}
                      </ThemedText>
                    </View>
                  )}

                  <View
                    style={[
                      styles.cameraBadge,
                      {
                        backgroundColor: colors.brand.primary,
                        borderColor: colors.surface.raised,
                        borderRadius: radius.full,
                      },
                    ]}>
                    {uploadPhotoMutation.isPending ? (
                      <ActivityIndicator size="small" color={colors.brand.onPrimary} />
                    ) : (
                      <Ionicons
                        name="camera-outline"
                        size={14}
                        color={colors.brand.onPrimary}
                      />
                    )}
                  </View>
                </Pressable>

                <View style={[styles.identityInfo, { gap: spacing.xs }]}>
                  <View style={[styles.nameRow, { gap: spacing.sm }]}>
                    <ThemedText variant="h2" numberOfLines={1} style={styles.flexShrink}>
                      {profile.name}
                    </ThemedText>
                    <View
                      style={[
                        styles.idPill,
                        {
                          backgroundColor: colors.surface.subtle,
                          borderRadius: radius.sm,
                          paddingHorizontal: spacing.sm,
                          paddingVertical: spacing.xxs,
                        },
                      ]}>
                      <ThemedText variant="monoSm" color="secondary" ltr>
                        {`#${profile.id}`}
                      </ThemedText>
                    </View>
                  </View>

                  {profile.phone ? (
                    <ThemedText variant="monoSm" color="secondary" ltr tabularNums>
                      {profile.phone}
                    </ThemedText>
                  ) : null}

                  <View style={[styles.metaRow, { gap: spacing.sm }]}>
                    <Badge
                      tone="secondary"
                      label={vehicleLabel}
                      icon={
                        <Ionicons
                          name="bicycle-outline"
                          size={14}
                          color={colors.brand.onSecondaryContainer}
                        />
                      }
                    />
                    {profile.age !== null ? (
                      <ThemedText variant="bodySm" color="secondary">
                        {`${APP_STRINGS.profile.agePrefix} ${profile.age} ${APP_STRINGS.profile.ageSuffix}`}
                      </ThemedText>
                    ) : null}
                  </View>
                </View>
              </Card>

              {/* Alert Sound Preference */}
              <Card style={[styles.soundRow, { gap: spacing.md }]}>
                <View style={[styles.flex1, { gap: spacing.xxs }]}>
                  <ThemedText variant="title">
                    {APP_STRINGS.profile.soundSettingsTitle}
                  </ThemedText>
                  <ThemedText variant="bodySm" color="secondary">
                    {APP_STRINGS.profile.soundSettingsSubtitle}
                  </ThemedText>
                </View>
                <Switch
                  value={soundEnabled}
                  onValueChange={(next) => void setSoundEnabled(next)}
                  trackColor={{
                    false: colors.surface.sunken,
                    true: colors.brand.primarySoft,
                  }}
                  thumbColor={
                    soundEnabled ? colors.brand.primary : colors.text.muted
                  }
                />
              </Card>

              {/* Personal Info Form */}
              <Card style={{ gap: spacing.md }}>
                <ThemedText variant="titleLg">
                  {APP_STRINGS.profile.personalInfoTitle}
                </ThemedText>

                <FormTextField
                  control={profileForm.control}
                  name="name"
                  label={APP_STRINGS.profile.nameLabel}
                  placeholder={APP_STRINGS.profile.namePlaceholder}
                  icon="person-outline"
                />

                <FormDateField
                  control={profileForm.control}
                  name="birthDate"
                  label={APP_STRINGS.profile.birthDateLabel}
                  placeholder={APP_STRINGS.profile.birthDatePlaceholder}
                />

                <Button
                  title={APP_STRINGS.profile.saveProfileButton}
                  variant="primary"
                  fullWidth
                  loading={updateProfileMutation.isPending}
                  onPress={() => void profileForm.handleSubmit(handleSaveProfile)()}
                />
              </Card>

              {/* Change Password Form */}
              <Card style={{ gap: spacing.md }}>
                <ThemedText variant="titleLg">
                  {APP_STRINGS.profile.passwordSectionTitle}
                </ThemedText>

                <FormTextField
                  control={passwordForm.control}
                  name="currentPassword"
                  label={APP_STRINGS.profile.currentPasswordLabel}
                  placeholder={APP_STRINGS.auth.passwordPlaceholder}
                  icon="lock-closed-outline"
                  isPassword
                  autoCapitalize="none"
                />

                <FormTextField
                  control={passwordForm.control}
                  name="newPassword"
                  label={APP_STRINGS.profile.newPasswordLabel}
                  placeholder={APP_STRINGS.auth.passwordPlaceholder}
                  icon="key-outline"
                  isPassword
                  autoCapitalize="none"
                />

                <Button
                  title={APP_STRINGS.profile.updatePasswordButton}
                  variant="secondary"
                  fullWidth
                  loading={changePasswordMutation.isPending}
                  onPress={() => void passwordForm.handleSubmit(handleChangePassword)()}
                />
              </Card>

              {/* Logout */}
              <Button
                title={APP_STRINGS.profile.logoutButton}
                variant="dangerSoft"
                fullWidth
                onPress={handleLogout}
                leftIcon={
                  <Ionicons
                    name="log-out-outline"
                    size={20}
                    color={colors.status.onDangerSoft}
                  />
                }
              />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: 68,
    height: 68,
    borderWidth: 1,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: -2,
    end: -2,
    width: 26,
    height: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  idPill: {
    alignSelf: 'flex-start',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },
});
