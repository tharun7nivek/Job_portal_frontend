import { useEffect, useState, type FormEvent } from 'react'

import { formatLabel } from '../../jobs/utils/jobFormatters'
import {
  emptyStageForm,
  stageFormFromApplication,
  stageFormFromStage,
  stageStatuses,
  useAdminApplications,
} from '../hooks/useAdminApplications'
import type { ApplicationStatus, StageFormValues, StageStatus } from '../types/applicationTypes'
import { formatDateTime } from '../utils/applicationFormatters'

const applicationStatuses: ApplicationStatus[] = ['APPLIED', 'CONFIRMED', 'REJECTED']

interface AdminApplicationsPanelProps {
  jobId: number | null
  isExpanded: boolean
  onToggleExpanded: () => void
}

export default function AdminApplicationsPanel({ jobId, isExpanded, onToggleExpanded }: AdminApplicationsPanelProps) {
  const {
    applications,
    selectedApplication,
    selectedApplicationId,
    isApplicationsLoading,
    isApplicationSaving,
    applicationMessage,
    setSelectedApplicationId,
    saveStatus,
    addStage,
    saveStage,
    downloadResume,
    updateStageForm,
  } = useAdminApplications(jobId, Boolean(jobId))

  const [statusDraft, setStatusDraft] = useState<ApplicationStatus>('APPLIED')
  const [rejectedReason, setRejectedReason] = useState('')
  const [stageForm, setStageForm] = useState<StageFormValues>(emptyStageForm)

  useEffect(() => {
    setStatusDraft(selectedApplication?.current_status ?? 'APPLIED')
    setRejectedReason(selectedApplication?.rejected_reason ?? '')
    setStageForm(stageFormFromApplication(selectedApplication))
  }, [selectedApplication])

  async function handleStatusSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await saveStatus(statusDraft, rejectedReason)
  }

  async function handleStageSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (stageForm.id) {
      await saveStage(stageForm)
    } else {
      await addStage(stageForm)
    }

    setStageForm(stageFormFromApplication(selectedApplication))
  }

  return (
    <section className="job-admin-panel" aria-label="Admin application controls">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Applications</p>
          <strong>{jobId ? `${applications.length} applicants` : 'Select a job'}</strong>
        </div>
        <button type="button" className="secondary-button panel-toggle-button" onClick={onToggleExpanded} aria-expanded={isExpanded}>
          {isExpanded ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {isExpanded ? (
        <>
      {applicationMessage ? <p className="form-error compact-message">{applicationMessage}</p> : null}

      {applications.length > 0 ? (
        <div className="application-admin-grid">
          <div className="application-list">
            {applications.map((application) => (
              <button
                type="button"
                className={selectedApplicationId === application.id ? 'application-card is-active' : 'application-card'}
                key={application.id}
                onClick={() => setSelectedApplicationId(application.id)}
              >
                <strong>Application #{application.id}</strong>
                <span>User #{application.applicant_user_id}</span>
                <span>{formatLabel(application.current_status)}</span>
                {application.withdrawn_at && application.is_active ? <span>Withdrew and re-applied</span> : null}
                {application.withdrawn_at && !application.is_active ? <span>Withdrawn</span> : null}
                <span>{formatDateTime(application.applied_at)}</span>
              </button>
            ))}
          </div>

          <div className="application-detail-panel">
            {selectedApplication ? (
              <>
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">Selected applicant</p>
                    <strong>{selectedApplication.applicant_profile?.full_name ?? `User #${selectedApplication.applicant_user_id}`}</strong>
                  </div>
                  <button type="button" className="secondary-button" onClick={() => void downloadResume()}>
                    Resume
                  </button>
                </div>

                <div className="job-facts application-facts">
                  <article>
                    <span>Status</span>
                    <strong>{formatLabel(selectedApplication.current_status)}</strong>
                  </article>
                  <article>
                    <span>Applied</span>
                    <strong>{formatDateTime(selectedApplication.applied_at)}</strong>
                  </article>
                  <article>
                    <span>Phone</span>
                    <strong>{selectedApplication.applicant_profile?.phone ?? 'Not listed'}</strong>
                  </article>
                  <article>
                    <span>Location</span>
                    <strong>{selectedApplication.applicant_profile?.location ?? 'Not listed'}</strong>
                  </article>
                </div>

                {selectedApplication.withdrawn_at ? (
                  <div className={selectedApplication.is_active ? 'application-notice is-reapplied' : 'application-notice'}>
                    {selectedApplication.is_active
                      ? `Candidate withdrew on ${formatDateTime(selectedApplication.withdrawn_at)} and re-applied with a new resume.`
                      : `Candidate withdrew this application on ${formatDateTime(selectedApplication.withdrawn_at)}.`}
                  </div>
                ) : null}

                <form className="job-form compact-form" onSubmit={handleStatusSubmit}>
                  <div className="field-grid">
                    <label className="field">
                      <span>Status</span>
                      <select value={statusDraft} onChange={(event) => setStatusDraft(event.target.value as ApplicationStatus)}>
                        {applicationStatuses.map((status) => (
                          <option key={status} value={status}>
                            {formatLabel(status)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Rejected reason</span>
                      <input
                        value={rejectedReason}
                        disabled={statusDraft !== 'REJECTED'}
                        onChange={(event) => setRejectedReason(event.target.value)}
                      />
                    </label>
                  </div>
                  <div className="admin-button-row">
                    <button type="submit" className="primary-button" disabled={isApplicationSaving}>
                      Save status
                    </button>
                  </div>
                </form>

                <div className="stage-list">
                  {(selectedApplication.stages ?? []).map((stage) => (
                    <article className="stage-card" key={stage.id}>
                      <div>
                        <strong>
                          {stage.stage_order}. {stage.stage_name}
                        </strong>
                        <span>{formatLabel(stage.stage_status)}</span>
                        {stage.scheduled_at ? <span>{formatDateTime(stage.scheduled_at)}</span> : null}
                      </div>
                      <button type="button" className="secondary-button" onClick={() => setStageForm(stageFormFromStage(stage))}>
                        Edit
                      </button>
                    </article>
                  ))}
                </div>

                <form className="job-form compact-form" onSubmit={handleStageSubmit}>
                  <div className="section-heading">
                    <p className="eyebrow">{stageForm.id ? 'Edit stage' : 'Add stage'}</p>
                    {stageForm.id ? (
                      <button type="button" className="secondary-button" onClick={() => setStageForm(stageFormFromApplication(selectedApplication))}>
                        New stage
                      </button>
                    ) : null}
                  </div>

                  <div className="field-grid">
                    <label className="field">
                      <span>Order</span>
                      <input
                        type="number"
                        min="1"
                        value={stageForm.stage_order}
                        onChange={(event) => updateStageForm(setStageForm, 'stage_order', event.target.value)}
                        required
                      />
                    </label>
                    <label className="field">
                      <span>Name</span>
                      <input
                        value={stageForm.stage_name}
                        onChange={(event) => updateStageForm(setStageForm, 'stage_name', event.target.value)}
                        required
                      />
                    </label>
                  </div>

                  <div className="field-grid">
                    <label className="field">
                      <span>Status</span>
                      <select
                        value={stageForm.stage_status}
                        onChange={(event) => updateStageForm(setStageForm, 'stage_status', event.target.value as StageStatus)}
                      >
                        {stageStatuses.map((status) => (
                          <option key={status} value={status}>
                            {formatLabel(status)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Scheduled at</span>
                      <input
                        type="datetime-local"
                        value={stageForm.scheduled_at}
                        onChange={(event) => updateStageForm(setStageForm, 'scheduled_at', event.target.value)}
                      />
                    </label>
                  </div>

                  <div className="field-grid">
                    <label className="field">
                      <span>Venue</span>
                      <input value={stageForm.venue} onChange={(event) => updateStageForm(setStageForm, 'venue', event.target.value)} />
                    </label>
                    <label className="field checkbox-field">
                      <input
                        type="checkbox"
                        checked={stageForm.make_current_stage}
                        onChange={(event) => updateStageForm(setStageForm, 'make_current_stage', event.target.checked)}
                      />
                      <span>Make current stage</span>
                    </label>
                  </div>

                  <label className="field">
                    <span>Instructions</span>
                    <textarea
                      value={stageForm.instructions}
                      onChange={(event) => updateStageForm(setStageForm, 'instructions', event.target.value)}
                      rows={3}
                    />
                  </label>

                  <div className="admin-button-row">
                    <button type="submit" className="primary-button" disabled={isApplicationSaving}>
                      {stageForm.id ? 'Save stage' : 'Add stage'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="empty-list">{isApplicationsLoading ? 'Loading application...' : 'Select an application.'}</div>
            )}
          </div>
        </div>
      ) : (
        <div className="empty-list">
          {isApplicationsLoading ? 'Loading applications...' : jobId ? 'No applications for this job yet.' : 'Select a job to view applications.'}
        </div>
      )}
        </>
      ) : null}
    </section>
  )
}
