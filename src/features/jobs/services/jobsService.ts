import axios from 'axios'

import { AppConfig } from '../../../app/config/app.config'
import type { Job, JobFilterValues, JobFormValues, UserRole } from '../types/jobTypes'

const tokenStorageKey = 'job_portal_access_token'
const roleStorageKey = 'job_portal_user_role'
const emailStorageKey = 'job_portal_user_email'

export const coreApi = axios.create({
  baseURL: AppConfig.CORE_API_BASE_URL,
})

interface CurrentUserResponse {
  id: number
  email: string
  role: UserRole
}

coreApi.interceptors.request.use((config) => {
  const token = getStoredToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export function getStoredToken() {
  return window.localStorage.getItem(tokenStorageKey)
}

export function storeToken(token: string) {
  window.localStorage.setItem(tokenStorageKey, token)
}

export function storeSession(token: string, role: UserRole, email?: string) {
  storeToken(token)
  window.localStorage.setItem(roleStorageKey, role)
  if (email) {
    window.localStorage.setItem(emailStorageKey, email)
  }
}

export function getStoredRole(): UserRole | null {
  const role = window.localStorage.getItem(roleStorageKey)
  return role === 'ADMIN' || role === 'APPLICANT' ? role : null
}

export function getStoredEmail(): string | null {
  return window.localStorage.getItem(emailStorageKey)
}

export function clearSession() {
  window.localStorage.removeItem(tokenStorageKey)
  window.localStorage.removeItem(roleStorageKey)
  window.localStorage.removeItem(emailStorageKey)
}

function getErrorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== 'object') {
    return fallback
  }

  const candidate = payload as { detail?: string | Array<{ msg?: string }>; message?: string }

  if (typeof candidate.message === 'string' && candidate.message.trim()) {
    return candidate.message
  }

  if (typeof candidate.detail === 'string' && candidate.detail.trim()) {
    return candidate.detail
  }

  if (Array.isArray(candidate.detail) && candidate.detail[0]?.msg) {
    return candidate.detail[0].msg
  }

  return fallback
}

export function asApiError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new Error(`Core API is unreachable at ${AppConfig.CORE_API_BASE_URL}. Make sure core_backend_app is running.`)
    }

    return new Error(getErrorMessage(error.response?.data, fallback))
  }

  if (error instanceof Error) {
    return error
  }

  return new Error(fallback)
}

export async function resolveCurrentUser(): Promise<CurrentUserResponse> {
  try {
    const response = await coreApi.get<CurrentUserResponse>('/me')
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to determine account access.')
  }
}

export async function resolveRole(): Promise<UserRole> {
  const user = await resolveCurrentUser()
  return user.role
}

function filterParams(filters: JobFilterValues, isAdmin = false) {
  return Object.entries(filters).reduce<Record<string, string | number>>((params, [key, value]) => {
    if (isAdmin && key === 'experience') {
      return params
    }

    if (!value.trim()) {
      return params
    }

    if (['experience', 'min_experience', 'max_experience', 'min_salary', 'max_salary'].includes(key)) {
      params[key] = Number(value)
    } else {
      params[key] = value.trim()
    }

    return params
  }, {})
}

export async function getJobs(filters: JobFilterValues) {
  try {
    const response = await coreApi.get<Job[]>('/jobs', { params: filterParams(filters) })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load jobs.')
  }
}

export async function getJob(jobId: number) {
  try {
    const response = await coreApi.get<Job>(`/jobs/${jobId}`)
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load job details.')
  }
}

export async function getAdminJobs(filters: JobFilterValues) {
  try {
    const response = await coreApi.get<Job[]>('/admin/jobs', { params: filterParams(filters, true) })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to load admin jobs.')
  }
}

function numberOrNull(value: string) {
  return value.trim() ? Number(value) : null
}

function nullableText(value: string) {
  return value.trim() ? value.trim() : null
}

function nullableDateTime(value: string) {
  return value.trim() ? new Date(value).toISOString() : null
}

function jobFormPayload(values: JobFormValues) {
  const includeSalary = values.salary_disclosed && !values.no_salary
  const includeExperience = values.experience_required

  return {
    title: values.title.trim(),
    department: values.department.trim(),
    branch_name: nullableText(values.branch_name),
    city: values.city.trim(),
    state: values.state.trim(),
    country: values.country.trim(),
    work_mode: values.work_mode,
    experience_min: includeExperience ? numberOrNull(values.experience_min) : null,
    experience_max: includeExperience ? numberOrNull(values.experience_max) : null,
    skills: values.skills.split(',').reduce<string[]>((skills, skill) => {
      const trimmedSkill = skill.trim()

      if (trimmedSkill) {
        skills.push(trimmedSkill)
      }

      return skills
    }, []),
    salary_min: includeSalary ? numberOrNull(values.salary_min) : null,
    salary_max: includeSalary ? numberOrNull(values.salary_max) : null,
    salary_disclosed: values.salary_disclosed,
    no_salary: values.no_salary,
    experience_required: values.experience_required,
    application_deadline: nullableDateTime(values.application_deadline),
    employment_type: values.employment_type,
    description: values.description.trim(),
    status: values.status,
  }
}

export async function createJob(values: JobFormValues) {
  try {
    const response = await coreApi.post<Job>('/jobs', jobFormPayload(values))
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to create job.')
  }
}

export async function updateJob(values: JobFormValues) {
  if (!values.id) {
    throw new Error('Choose a job before saving changes.')
  }

  try {
    const response = await coreApi.post<Job>('/updatejobs', {
      id: values.id,
      ...jobFormPayload(values),
    })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to update job.')
  }
}

export async function publishJob(jobId: number) {
  try {
    const response = await coreApi.post<Job>('/publishjobs', { id: jobId })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to publish job.')
  }
}

export async function closeJob(jobId: number, closeReason: string) {
  try {
    const response = await coreApi.post<Job>('/closejobs', {
      id: jobId,
      close_reason: nullableText(closeReason),
    })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to close job.')
  }
}

export async function softDeleteJob(jobId: number) {
  try {
    const response = await coreApi.post<Job>('/softdeletejobs', { id: jobId })
    return response.data
  } catch (error) {
    throw asApiError(error, 'Unable to delete job.')
  }
}
