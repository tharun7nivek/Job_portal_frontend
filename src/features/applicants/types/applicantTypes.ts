export interface ApplicantProfile {
  user_id: number
  full_name: string
  phone: string
  location: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ApplicantProfileFormValues {
  full_name: string
  phone: string
  location: string
}
