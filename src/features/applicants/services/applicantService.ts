import { asApiError, coreApi } from '../../jobs/services/jobsService'
import type { ApplicantProfile, ApplicantProfileFormValues } from '../types/applicantTypes'

function profilePayload(values: ApplicantProfileFormValues) {
  return {
    full_name: values.full_name.trim(),
    phone: values.phone.trim(),
    location: values.location.trim() ? values.location.trim() : null,
  }
}

export async function getApplicantProfile() {
  try {
    const response = await coreApi.get<ApplicantProfile>('/applicant/profile')
    return response.data
  } catch (error) {
    if (
      typeof error === 'object' &&
      error &&
      'response' in error &&
      (error as { response?: { status?: number } }).response?.status === 404
    ) {
      return null
    }

    throw asApiError(error, 'Unable to load applicant profile.')
  }
}

export async function createApplicantProfile(values: ApplicantProfileFormValues) {
  try {
    const response = await coreApi.post<ApplicantProfile>('/applicant/profile', profilePayload(values))
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to create applicant profile.')
  }
}

export async function updateApplicantProfile(values: ApplicantProfileFormValues) {
  try {
    const response = await coreApi.post<ApplicantProfile>('/applicant/profile/update', profilePayload(values))
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to update applicant profile.')
  }
}
