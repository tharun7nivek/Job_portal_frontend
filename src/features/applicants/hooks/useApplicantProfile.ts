import { useCallback, useEffect, useState } from 'react'

import { createApplicantProfile, getApplicantProfile, updateApplicantProfile } from '../services/applicantService'
import type { ApplicantProfile, ApplicantProfileFormValues } from '../types/applicantTypes'

const emptyProfileForm: ApplicantProfileFormValues = {
  full_name: '',
  phone: '',
  location: '',
}

function formFromProfile(profile: ApplicantProfile | null): ApplicantProfileFormValues {
  return profile
    ? {
        full_name: profile.full_name,
        phone: profile.phone,
        location: profile.location ?? '',
      }
    : emptyProfileForm
}

export function useApplicantProfile(isEnabled: boolean) {
  const [profile, setProfile] = useState<ApplicantProfile | null>(null)
  const [profileForm, setProfileForm] = useState<ApplicantProfileFormValues>(emptyProfileForm)
  const [isProfileLoading, setIsProfileLoading] = useState(isEnabled)
  const [isProfileSaving, setIsProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState<string | null>(null)

  const loadProfile = useCallback(async () => {
    if (!isEnabled) {
      return
    }

    setIsProfileLoading(true)
    setProfileMessage(null)

    try {
      const loadedProfile = await getApplicantProfile()
      setProfile(loadedProfile)
      setProfileForm(formFromProfile(loadedProfile))
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'Unable to load applicant profile.')
    } finally {
      setIsProfileLoading(false)
    }
  }, [isEnabled])

  useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  function updateProfileField<Field extends keyof ApplicantProfileFormValues>(
    field: Field,
    value: ApplicantProfileFormValues[Field],
  ) {
    setProfileForm((current) => ({ ...current, [field]: value }))
  }

  async function saveProfile() {
    setIsProfileSaving(true)
    setProfileMessage(null)

    try {
      const savedProfile = profile ? await updateApplicantProfile(profileForm) : await createApplicantProfile(profileForm)
      setProfile(savedProfile)
      setProfileForm(formFromProfile(savedProfile))
      setProfileMessage(profile ? 'Profile updated successfully.' : 'Profile created successfully.')
      return savedProfile
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save applicant profile.'
      setProfileMessage(message)
      throw error
    } finally {
      setIsProfileSaving(false)
    }
  }

  return {
    profile,
    profileForm,
    isProfileLoading,
    isProfileSaving,
    profileMessage,
    loadProfile,
    updateProfileField,
    saveProfile,
  }
}
