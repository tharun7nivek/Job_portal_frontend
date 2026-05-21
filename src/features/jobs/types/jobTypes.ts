export type UserRole = 'APPLICANT' | 'ADMIN'

export type WorkMode = 'ONSITE' | 'REMOTE' | 'HYBRID'

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'INTERN' | 'CONTRACT'

export type JobStatus = 'OPEN' | 'CLOSED'

export interface Job {
  id: number
  title: string
  department: string
  branch_name: string | null
  city: string | null
  state: string | null
  country: string | null
  work_mode: WorkMode | null
  experience_min: number | null
  experience_max: number | null
  skills: string[] | null
  salary_min: string | number | null
  salary_max: string | number | null
  salary_disclosed: boolean
  no_salary: boolean
  experience_required: boolean
  application_deadline: string | null
  employment_type: EmploymentType
  description?: string
  status: JobStatus
  close_reason?: string | null
  closed_at?: string | null
  is_deleted?: boolean
  deleted_at?: string | null
  created_by?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface JobFormValues {
  id?: number
  title: string
  department: string
  branch_name: string
  city: string
  state: string
  country: string
  work_mode: WorkMode
  experience_min: string
  experience_max: string
  skills: string
  salary_min: string
  salary_max: string
  salary_disclosed: boolean
  no_salary: boolean
  experience_required: boolean
  application_deadline: string
  employment_type: EmploymentType
  description: string
  status: JobStatus
}

export interface JobFilterValues {
  search: string
  city: string
  state: string
  country: string
  branch_name: string
  work_mode: WorkMode | ''
  employment_type: EmploymentType | ''
  department: string
  skill: string
  experience: string
  min_experience: string
  max_experience: string
  min_salary: string
  max_salary: string
}
