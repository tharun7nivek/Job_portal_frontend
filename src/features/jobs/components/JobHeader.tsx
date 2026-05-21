interface JobHeaderProps {
  title: string
  copy: string
  isAdmin: boolean
  identityLabel: string | null
  onOpenProfile?: () => void
}

export default function JobHeader({ title, copy, isAdmin, identityLabel, onOpenProfile }: JobHeaderProps) {
  return (
    <header className="jobs-header">
      <div>
        <div className="brand-pill">Job Portal</div>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>

      <div className="header-actions">
        {onOpenProfile ? (
          <button type="button" className="secondary-button" onClick={onOpenProfile}>
            Profile
          </button>
        ) : null}
        <span className="role-chip identity-chip">{identityLabel ?? (isAdmin ? 'Admin' : 'Applicant')}</span>
      </div>
    </header>
  )
}
