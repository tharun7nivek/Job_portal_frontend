import type { FormEvent } from 'react'

import { employmentTypes, jobStatuses, workModes } from '../config/jobOptions'
import type { EmploymentType, JobFormValues, JobStatus, WorkMode } from '../types/jobTypes'
import { formatLabel } from '../utils/jobFormatters'

interface JobAdminPanelProps {
  jobForm: JobFormValues
  closeReason: string
  isSaving: boolean
  isExpanded: boolean
  onFieldChange: <Field extends keyof JobFormValues>(field: Field, value: JobFormValues[Field]) => void
  onCloseReasonChange: (value: string) => void
  onToggleExpanded: () => void
  onSaveJob: (event: FormEvent<HTMLFormElement>) => void
  onPublishJob: () => void
  onCloseJob: () => void
  onArchiveJob: () => void
}

export default function JobAdminPanel({
  jobForm,
  closeReason,
  isSaving,
  isExpanded,
  onFieldChange,
  onCloseReasonChange,
  onToggleExpanded,
  onSaveJob,
  onPublishJob,
  onCloseJob,
  onArchiveJob,
}: JobAdminPanelProps) {
  return (
    <section className="job-admin-panel" aria-label="Admin job controls">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Admin controls</p>
          <strong>{jobForm.id ? `Editing #${jobForm.id}` : 'Create job'}</strong>
        </div>
        <button type="button" className="secondary-button panel-toggle-button" onClick={onToggleExpanded} aria-expanded={isExpanded}>
          {isExpanded ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {isExpanded ? (
      <>
      <form className="job-form" onSubmit={onSaveJob}>
        <label className="field">
          <span>Title</span>
          <input value={jobForm.title} onChange={(event) => onFieldChange('title', event.target.value)} required />
        </label>

        <label className="field">
          <span>Department</span>
          <input value={jobForm.department} onChange={(event) => onFieldChange('department', event.target.value)} required />
        </label>

        <div className="field-grid">
          <label className="field">
            <span>Branch</span>
            <input value={jobForm.branch_name} onChange={(event) => onFieldChange('branch_name', event.target.value)} />
          </label>
          <label className="field">
            <span>City</span>
            <input value={jobForm.city} onChange={(event) => onFieldChange('city', event.target.value)} required />
          </label>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>State</span>
            <input value={jobForm.state} onChange={(event) => onFieldChange('state', event.target.value)} required />
          </label>
          <label className="field">
            <span>Country</span>
            <input value={jobForm.country} onChange={(event) => onFieldChange('country', event.target.value)} required />
          </label>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Work mode</span>
            <select value={jobForm.work_mode} onChange={(event) => onFieldChange('work_mode', event.target.value as WorkMode)}>
              {workModes.map((mode) => (
                <option key={mode} value={mode}>
                  {formatLabel(mode)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Employment</span>
            <select
              value={jobForm.employment_type}
              onChange={(event) => onFieldChange('employment_type', event.target.value as EmploymentType)}
            >
              {employmentTypes.map((type) => (
                <option key={type} value={type}>
                  {formatLabel(type)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-grid">
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={jobForm.experience_required}
              onChange={(event) => onFieldChange('experience_required', event.target.checked)}
            />
            <span>Experience required</span>
          </label>
          <label className="field">
            <span>Application deadline</span>
            <input
              type="datetime-local"
              value={jobForm.application_deadline}
              onChange={(event) => onFieldChange('application_deadline', event.target.value)}
            />
          </label>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Min exp.</span>
            <input
              type="number"
              min="0"
              value={jobForm.experience_min}
              disabled={!jobForm.experience_required}
              onChange={(event) => onFieldChange('experience_min', event.target.value)}
            />
          </label>
          <label className="field">
            <span>Max exp.</span>
            <input
              type="number"
              min="0"
              value={jobForm.experience_max}
              disabled={!jobForm.experience_required}
              onChange={(event) => onFieldChange('experience_max', event.target.value)}
            />
          </label>
        </div>

        <div className="field-grid">
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={jobForm.salary_disclosed}
              onChange={(event) => onFieldChange('salary_disclosed', event.target.checked)}
            />
            <span>Disclose salary</span>
          </label>
          <label className="field checkbox-field">
            <input
              type="checkbox"
              checked={jobForm.no_salary}
              onChange={(event) => onFieldChange('no_salary', event.target.checked)}
            />
            <span>No salary</span>
          </label>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Min salary</span>
            <input
              type="number"
              min="0"
              value={jobForm.salary_min}
              disabled={!jobForm.salary_disclosed || jobForm.no_salary}
              onChange={(event) => onFieldChange('salary_min', event.target.value)}
            />
          </label>
          <label className="field">
            <span>Max salary</span>
            <input
              type="number"
              min="0"
              value={jobForm.salary_max}
              disabled={!jobForm.salary_disclosed || jobForm.no_salary}
              onChange={(event) => onFieldChange('salary_max', event.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Skills</span>
          <input
            value={jobForm.skills}
            onChange={(event) => onFieldChange('skills', event.target.value)}
            placeholder="React, FastAPI, SQL"
          />
        </label>

        <label className="field">
          <span>Status</span>
          <select value={jobForm.status} onChange={(event) => onFieldChange('status', event.target.value as JobStatus)}>
            {jobStatuses.map((status) => (
              <option key={status} value={status}>
                {formatLabel(status)}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Description</span>
          <textarea
            value={jobForm.description}
            onChange={(event) => onFieldChange('description', event.target.value)}
            rows={5}
            required
          />
        </label>

        <div className="admin-button-row">
          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving ? 'Saving...' : jobForm.id ? 'Save changes' : 'Create job'}
          </button>
        </div>
      </form>

      {jobForm.id ? (
        <div className="lifecycle-box">
          <label className="field">
            <span>Close reason</span>
            <input value={closeReason} onChange={(event) => onCloseReasonChange(event.target.value)} />
          </label>
          <div className="admin-button-row">
            <button type="button" className="secondary-button" disabled={isSaving} onClick={onPublishJob}>
              Publish
            </button>
            <button type="button" className="secondary-button" disabled={isSaving} onClick={onCloseJob}>
              Close
            </button>
            <button type="button" className="danger-button" disabled={isSaving} onClick={onArchiveJob}>
              Delete
            </button>
          </div>
        </div>
      ) : null}
      </>
      ) : null}
    </section>
  )
}
