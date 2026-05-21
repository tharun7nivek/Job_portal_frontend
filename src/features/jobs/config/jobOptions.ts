import type { EmploymentType, JobFilterValues, JobFormValues, JobStatus, WorkMode } from '../types/jobTypes'

export const emptyJobForm: JobFormValues = {
  title: '',
  department: '',
  branch_name: '',
  city: '',
  state: '',
  country: '',
  work_mode: 'ONSITE',
  experience_min: '',
  experience_max: '',
  skills: '',
  salary_min: '',
  salary_max: '',
  salary_disclosed: true,
  no_salary: false,
  experience_required: true,
  application_deadline: '',
  employment_type: 'FULL_TIME',
  description: '',
  status: 'OPEN',
}

export const emptyJobFilters: JobFilterValues = {
  search: '',
  city: '',
  state: '',
  country: '',
  branch_name: '',
  work_mode: '',
  employment_type: '',
  department: '',
  skill: '',
  experience: '',
  min_experience: '',
  max_experience: '',
  min_salary: '',
  max_salary: '',
}

export const workModes: WorkMode[] = ['ONSITE', 'REMOTE', 'HYBRID']

export const employmentTypes: EmploymentType[] = ['FULL_TIME', 'PART_TIME', 'INTERN', 'CONTRACT']

export const jobStatuses: JobStatus[] = ['OPEN', 'CLOSED']
