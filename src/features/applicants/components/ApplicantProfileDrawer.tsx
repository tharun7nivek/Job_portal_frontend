import ApplicantProfilePanel from './ApplicantProfilePanel'
import type { ApplicantProfile, ApplicantProfileFormValues } from '../types/applicantTypes'

interface ApplicantProfileDrawerProps {
  isOpen: boolean
  profile: ApplicantProfile | null
  profileForm: ApplicantProfileFormValues
  isLoading: boolean
  isSaving: boolean
  message: string | null
  onClose: () => void
  onFieldChange: <Field extends keyof ApplicantProfileFormValues>(
    field: Field,
    value: ApplicantProfileFormValues[Field],
  ) => void
  onSaveProfile: () => Promise<ApplicantProfile>
}

export default function ApplicantProfileDrawer({
  isOpen,
  profile,
  profileForm,
  isLoading,
  isSaving,
  message,
  onClose,
  onFieldChange,
  onSaveProfile,
}: ApplicantProfileDrawerProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="profile-drawer-shell" role="presentation">
      <button type="button" className="profile-drawer-backdrop" aria-label="Close profile panel" onClick={onClose} />
      <aside className="profile-drawer" aria-label="Applicant profile editor">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Dashboard</p>
            <strong>Profile</strong>
          </div>
          <button type="button" className="secondary-button" onClick={onClose}>
            Close
          </button>
        </div>
        <ApplicantProfilePanel
          profile={profile}
          profileForm={profileForm}
          isLoading={isLoading}
          isSaving={isSaving}
          message={message}
          onFieldChange={onFieldChange}
          onSaveProfile={onSaveProfile}
        />
      </aside>
    </div>
  )
}
