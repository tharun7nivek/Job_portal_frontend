import type { FormEvent } from 'react'

import type { ApplicantProfile, ApplicantProfileFormValues } from '../types/applicantTypes'

interface ApplicantProfilePanelProps {
  profile: ApplicantProfile | null
  profileForm: ApplicantProfileFormValues
  isLoading: boolean
  isSaving: boolean
  message: string | null
  onFieldChange: <Field extends keyof ApplicantProfileFormValues>(
    field: Field,
    value: ApplicantProfileFormValues[Field],
  ) => void
  onSaveProfile: () => Promise<ApplicantProfile>
}

export default function ApplicantProfilePanel({
  profile,
  profileForm,
  isLoading,
  isSaving,
  message,
  onFieldChange,
  onSaveProfile,
}: ApplicantProfilePanelProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSaveProfile()
  }

  return (
    <section className="job-admin-panel" aria-label="Applicant profile">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Applicant profile</p>
          <strong>{isLoading ? 'Loading profile...' : profile ? profile.full_name : 'Create profile'}</strong>
        </div>
      </div>

      {message ? <p className="form-error compact-message">{message}</p> : null}

      <form className="job-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Full name</span>
          <input
            value={profileForm.full_name}
            onChange={(event) => onFieldChange('full_name', event.target.value)}
            required
          />
        </label>
        <div className="field-grid">
          <label className="field">
            <span>Phone</span>
            <input value={profileForm.phone} onChange={(event) => onFieldChange('phone', event.target.value)} required />
          </label>
          <label className="field">
            <span>Location</span>
            <input value={profileForm.location} onChange={(event) => onFieldChange('location', event.target.value)} />
          </label>
        </div>

        <div className="admin-button-row">
          <button type="submit" className="primary-button" disabled={isSaving || isLoading}>
            {isSaving ? 'Saving...' : profile ? 'Save profile' : 'Create profile'}
          </button>
        </div>
      </form>
    </section>
  )
}
