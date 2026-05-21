import type { Job, JobFormValues } from '../types/jobTypes'

export function formatLabel(value: string | null | undefined) {
  return value ? value.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Not set'
}

export function formatRange(min: number | string | null | undefined, max: number | string | null | undefined, suffix = '') {
  const hasMin = min !== null && min !== undefined && min !== ''
  const hasMax = max !== null && max !== undefined && max !== ''

  if (hasMin && hasMax) {
    return `${min} - ${max}${suffix}`
  }

  if (hasMin) {
    return `From ${min}${suffix}`
  }

  if (hasMax) {
    return `Up to ${max}${suffix}`
  }

  return 'Not listed'
}

export function formatLocation(job: Job) {
  const parts: string[] = []

  if (job.city) {
    parts.push(job.city)
  }

  if (job.state) {
    parts.push(job.state)
  }

  if (job.country) {
    parts.push(job.country)
  }

  return parts.length > 0 ? parts.join(', ') : 'Location open'
}

export function formatExperience(job: Job) {
  return job.experience_required ? formatRange(job.experience_min, job.experience_max, ' yrs') : 'No experience required'
}

export function formatSalary(job: Job) {
  if (job.no_salary) {
    return 'No salary'
  }

  if (!job.salary_disclosed) {
    return 'Not disclosed'
  }

  return formatRange(job.salary_min, job.salary_max)
}

export function formatDeadline(value: string | null | undefined) {
  if (!value) {
    return 'Open until filled'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function toDateTimeLocalInput(value: string | null | undefined) {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}

export function formFromJob(job: Job): JobFormValues {
  return {
    id: job.id,
    title: job.title,
    department: job.department,
    branch_name: job.branch_name ?? '',
    city: job.city ?? '',
    state: job.state ?? '',
    country: job.country ?? '',
    work_mode: job.work_mode ?? 'ONSITE',
    experience_min: job.experience_min?.toString() ?? '',
    experience_max: job.experience_max?.toString() ?? '',
    skills: job.skills?.join(', ') ?? '',
    salary_min: job.salary_min?.toString() ?? '',
    salary_max: job.salary_max?.toString() ?? '',
    salary_disclosed: job.salary_disclosed,
    no_salary: job.no_salary,
    experience_required: job.experience_required,
    application_deadline: toDateTimeLocalInput(job.application_deadline),
    employment_type: job.employment_type,
    description: job.description ?? '',
    status: job.status,
  }
}
