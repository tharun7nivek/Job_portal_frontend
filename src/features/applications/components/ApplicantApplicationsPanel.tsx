import { useState, type FormEvent } from 'react'

import type { ApplicantProfile } from '../../applicants/types/applicantTypes'
import type { Job } from '../../jobs/types/jobTypes'
import { formatLabel, formatLocation } from '../../jobs/utils/jobFormatters'
import { useApplicantApplications } from '../hooks/useApplicantApplications'
import { formatDateTime } from '../utils/applicationFormatters'

interface ApplicantApplicationsPanelProps {
  selectedJob: Job | null
  profile: ApplicantProfile | null
}

export default function ApplicantApplicationsPanel({ selectedJob, profile }: ApplicantApplicationsPanelProps) {
  const [resume, setResume] = useState<File | null>(null)
  const {
    applications,
    applicationsByJobId,
    isApplicationsLoading,
    isApplicationSaving,
    applicationMessage,
    submitApplication,
    withdraw,
    downloadResume,
  } = useApplicantApplications(true)

  const selectedJobApplication = selectedJob ? applicationsByJobId.get(selectedJob.id) ?? null : null
  const canReapply = Boolean(
    selectedJobApplication &&
      !selectedJobApplication.is_active &&
      selectedJobApplication.withdrawn_at &&
      selectedJobApplication.current_status !== 'REJECTED',
  )
  const canApply = Boolean(selectedJob && profile && (!selectedJobApplication || canReapply))
  const applyButtonText = isApplicationSaving
    ? 'Submitting...'
    : canReapply
      ? 'Re-apply with new resume'
      : selectedJobApplication
        ? 'Already applied'
        : 'Apply to selected job'

  async function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedJob || !resume) {
      return
    }

    await submitApplication(selectedJob.id, resume)
    setResume(null)
    event.currentTarget.reset()
  }

  return (
    <section className="job-admin-panel" aria-label="Applicant applications">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Applications</p>
          <strong>{isApplicationsLoading ? 'Loading...' : `${applications.length} submitted`}</strong>
        </div>
      </div>

      {applicationMessage ? <p className="form-error compact-message">{applicationMessage}</p> : null}

      <form className="job-form" onSubmit={handleApply}>
        <label className="field">
          <span>Resume</span>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            disabled={!canApply || isApplicationSaving}
            onChange={(event) => setResume(event.target.files?.[0] ?? null)}
            required={canApply}
          />
        </label>
        <div className="admin-button-row">
          <button type="submit" className="primary-button" disabled={!canApply || !resume || isApplicationSaving}>
            {applyButtonText}
          </button>
        </div>
        {canReapply ? (
          <p className="warning-copy">You can re-apply only once after withdrawing. After this, you cannot withdraw and apply again.</p>
        ) : null}
        {!profile ? <p className="helper-copy">Create your applicant profile before applying.</p> : null}
        {!selectedJob ? <p className="helper-copy">Select a job to apply.</p> : null}
      </form>

      {applications.length > 0 ? (
        <div className="application-list">
          {applications.map((application) => (
            <article className={!application.is_active ? 'application-card is-withdrawn' : 'application-card'} key={application.id}>
              <div>
                <p className="eyebrow">{application.job?.department ?? `Job #${application.job_id}`}</p>
                <h3>{application.job?.title ?? `Application #${application.id}`}</h3>
                {application.job?.branch_name ? <span>Branch: {application.job.branch_name}</span> : null}
                {application.job ? <span>{formatLocation(application.job)}</span> : null}
              </div>
              <div className="job-card-meta">
                <span>{formatLabel(application.current_status)}</span>
                {application.current_stage ? <span>{application.current_stage.stage_name}</span> : null}
                <span>Applied {formatDateTime(application.applied_at)}</span>
                {application.withdrawn_at ? <span>Withdrawn {formatDateTime(application.withdrawn_at)}</span> : null}
                {application.withdrawn_at && application.is_active ? <span>Re-applied</span> : null}
              </div>
              {application.current_stage ? (
                <div className="applicant-stage-detail">
                  <strong>Current stage</strong>
                  <span>
                    {application.current_stage.stage_order}. {application.current_stage.stage_name}
                  </span>
                  <span>Status: {formatLabel(application.current_stage.stage_status)}</span>
                  {application.current_stage.scheduled_at ? <span>Scheduled: {formatDateTime(application.current_stage.scheduled_at)}</span> : null}
                  {application.current_stage.venue ? <span>Venue: {application.current_stage.venue}</span> : null}
                  {application.current_stage.instructions ? <p>{application.current_stage.instructions}</p> : null}
                </div>
              ) : null}
              {application.rejected_reason ? <p>{application.rejected_reason}</p> : null}
              <div className="admin-button-row">
                <button type="button" className="secondary-button" onClick={() => void downloadResume(application.id)}>
                  Download resume
                </button>
                {application.is_active &&
                !application.withdrawn_at &&
                application.current_status !== 'REJECTED' &&
                !application.current_stage?.scheduled_at ? (
                  <button
                    type="button"
                    className="danger-button"
                    disabled={isApplicationSaving}
                    onClick={() => void withdraw(application.id)}
                  >
                    Withdraw
                  </button>
                ) : null}
              </div>
              {application.current_stage?.scheduled_at ? (
                <p className="helper-copy">Withdrawal is locked because a stage has been scheduled.</p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-list">{isApplicationsLoading ? 'Loading applications...' : 'No applications yet.'}</div>
      )}
    </section>
  )
}
