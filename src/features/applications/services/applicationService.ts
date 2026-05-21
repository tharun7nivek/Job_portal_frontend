import { asApiError, coreApi } from '../../jobs/services/jobsService'
import type { ApplicationStatus, JobApplication, StageFormValues } from '../types/applicationTypes'

function nullableText(value: string) {
  return value.trim() ? value.trim() : null
}

function nullableDateTime(value: string) {
  return value.trim() ? new Date(value).toISOString() : null
}

function stageCreatePayload(values: StageFormValues, applicationId: number) {
  return {
    application_id: applicationId,
    stage_order: values.stage_order.trim() ? Number(values.stage_order) : undefined,
    stage_name: values.stage_name.trim() || undefined,
    stage_status: values.stage_status,
    scheduled_at: nullableDateTime(values.scheduled_at),
    venue: nullableText(values.venue),
    instructions: nullableText(values.instructions),
    is_active: values.is_active,
    make_current_stage: values.make_current_stage,
  }
}

function stageUpdatePayload(values: StageFormValues) {
  return {
    id: values.id,
    stage_order: values.stage_order.trim() ? Number(values.stage_order) : undefined,
    stage_name: values.stage_name.trim() || undefined,
    stage_status: values.stage_status,
    scheduled_at: nullableDateTime(values.scheduled_at),
    venue: nullableText(values.venue),
    instructions: nullableText(values.instructions),
    is_active: values.is_active,
    make_current_stage: values.make_current_stage,
  }
}

function getFilename(responseHeaders: Record<string, string>, fallback: string) {
  const disposition = responseHeaders['content-disposition']
  const filenameMatch = disposition?.match(/filename="?([^"]+)"?/i)
  return filenameMatch?.[1] ?? fallback
}

function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}

export async function applyToJob(jobId: number, resume: File) {
  const formData = new FormData()
  formData.append('job_id', String(jobId))
  formData.append('resume', resume)

  try {
    const response = await coreApi.post<JobApplication>('/applications', formData)
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to apply to this job.')
  }
}

export async function getMyApplications() {
  try {
    const response = await coreApi.get<JobApplication[]>('/applications')
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load your applications.')
  }
}

export async function getMyApplication(applicationId: number) {
  try {
    const response = await coreApi.get<JobApplication>(`/applications/${applicationId}`)
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load application details.')
  }
}

export async function withdrawApplication(applicationId: number) {
  try {
    const response = await coreApi.post<JobApplication>('/applications/withdraw', { id: applicationId })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to withdraw this application.')
  }
}

export async function downloadMyResume(applicationId: number) {
  try {
    const response = await coreApi.get<Blob>(`/applications/${applicationId}/resume`, { responseType: 'blob' })
    downloadBlob(response.data, getFilename(response.headers as Record<string, string>, `application-${applicationId}-resume`))
  } catch (error) {
    throw asApiError(error, 'Unable to download resume.')
  }
}

export async function getAdminApplicationsByJob(jobId: number) {
  try {
    const response = await coreApi.get<JobApplication[]>(`/admin/jobs/${jobId}/applications`)
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load applications for this job.')
  }
}

export async function getAdminApplication(applicationId: number) {
  try {
    const response = await coreApi.get<JobApplication>(`/admin/applications/${applicationId}`)
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load application details.')
  }
}

export async function downloadAdminResume(applicationId: number) {
  try {
    const response = await coreApi.get<Blob>(`/admin/applications/${applicationId}/resume`, { responseType: 'blob' })
    downloadBlob(response.data, getFilename(response.headers as Record<string, string>, `application-${applicationId}-resume`))
  } catch (error) {
    throw asApiError(error, 'Unable to download resume.')
  }
}

export async function updateApplicationStatus(
  applicationId: number,
  currentStatus: ApplicationStatus,
  rejectedReason: string,
) {
  try {
    const response = await coreApi.post<JobApplication>('/admin/applications/status', {
      id: applicationId,
      current_status: currentStatus,
      rejected_reason: currentStatus === 'REJECTED' ? nullableText(rejectedReason) : null,
    })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to update application status.')
  }
}

export async function createApplicationStage(applicationId: number, values: StageFormValues) {
  try {
    const response = await coreApi.post('/admin/applications/stages', stageCreatePayload(values, applicationId))
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to create application stage.')
  }
}

export async function updateApplicationStage(values: StageFormValues) {
  if (!values.id) {
    throw new Error('Choose a stage before saving changes.')
  }

  try {
    const response = await coreApi.post('/admin/applications/stages/update', stageUpdatePayload(values))
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to update application stage.')
  }
}
