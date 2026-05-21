import type { Job } from '../../jobs/types/jobTypes'
import type { ApplicantProfile } from '../../applicants/types/applicantTypes'

export type ApplicationStatus = 'APPLIED' | 'CONFIRMED' | 'REJECTED'

export type StageStatus = 'PENDING' | 'IN_PROGRESS' | 'CLEARED' | 'FAILED'

export interface ApplicationStage {
  id: number
  application_id: number
  stage_order: number
  stage_name: string
  stage_status: StageStatus
  scheduled_at: string | null
  completed_at: string | null
  venue: string | null
  instructions: string | null
  updated_by: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface JobApplication {
  id: number
  job_id: number
  applicant_user_id?: number
  resume_url: string
  current_status: ApplicationStatus
  current_stage_id: number | null
  applied_at: string
  withdrawn_at: string | null
  rejected_reason: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  job: Job | null
  current_stage: ApplicationStage | null
  stages?: ApplicationStage[]
  applicant_profile?: ApplicantProfile | null
}

export interface StageFormValues {
  id?: number
  stage_order: string
  stage_name: string
  stage_status: StageStatus
  scheduled_at: string
  venue: string
  instructions: string
  is_active: boolean
  make_current_stage: boolean
}
