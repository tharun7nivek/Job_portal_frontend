import { useMemo, useState } from 'react'

import { employmentTypes, workModes } from '../config/jobOptions'
import type { Job, JobFilterValues, EmploymentType, WorkMode } from '../types/jobTypes'
import { formatDeadline, formatLabel, formatLocation } from '../utils/jobFormatters'

interface JobListProps {
  jobs: Job[]
  filters: JobFilterValues
  selectedJobId: number | null
  isAdmin: boolean
  isLoading: boolean
  onFilterChange: <Field extends keyof JobFilterValues>(field: Field, value: JobFilterValues[Field]) => void
  onResetFilters: () => void
  onSelectJob: (jobId: number) => void
  onCreateJob?: () => void
}

export default function JobList({
  jobs,
  filters,
  selectedJobId,
  isAdmin,
  isLoading,
  onFilterChange,
  onResetFilters,
  onSelectJob,
  onCreateJob,
}: JobListProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const activeFilterCount = useMemo(
    () =>
      Object.entries(filters).filter(([key, value]) => {
        if (isAdmin && key === 'experience') {
          return false
        }

        return value.trim() !== ''
      }).length,
    [filters, isAdmin],
  )

  return (
    <aside className="jobs-list" aria-label="Jobs list">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{isAdmin ? 'All postings' : 'Open roles'}</p>
          <strong>{isLoading && jobs.length === 0 ? 'Loading...' : `${jobs.length} jobs`}</strong>
        </div>
        <div className="job-list-actions">
          <button
            type="button"
            className="filter-toggle-button"
            onClick={() => setIsFiltersOpen((current) => !current)}
            aria-expanded={isFiltersOpen}
          >
            {activeFilterCount ? `Filters (${activeFilterCount})` : 'Filters'}
          </button>
          {onCreateJob ? (
            <button type="button" className="add-job-button" onClick={onCreateJob}>
              Add job
            </button>
          ) : null}
        </div>
      </div>

      <div className="job-search-row">
        <label className="field search-field">
          <span>Search jobs</span>
          <input
            value={filters.search}
            onChange={(event) => onFilterChange('search', event.target.value)}
            placeholder="Title, department, description, skill"
          />
        </label>
      </div>

      {isFiltersOpen ? (
        <div className="job-filter-panel">
          <div className="field-grid">
            <label className="field">
              <span>Department</span>
              <input value={filters.department} onChange={(event) => onFilterChange('department', event.target.value)} />
            </label>
            <label className="field">
              <span>Skill</span>
              <input value={filters.skill} onChange={(event) => onFilterChange('skill', event.target.value)} />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Branch</span>
              <input value={filters.branch_name} onChange={(event) => onFilterChange('branch_name', event.target.value)} />
            </label>
            <label className="field">
              <span>City</span>
              <input value={filters.city} onChange={(event) => onFilterChange('city', event.target.value)} />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>State</span>
              <input value={filters.state} onChange={(event) => onFilterChange('state', event.target.value)} />
            </label>
            <label className="field">
              <span>Country</span>
              <input value={filters.country} onChange={(event) => onFilterChange('country', event.target.value)} />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Work mode</span>
              <select value={filters.work_mode} onChange={(event) => onFilterChange('work_mode', event.target.value as WorkMode | '')}>
                <option value="">Any</option>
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
                value={filters.employment_type}
                onChange={(event) => onFilterChange('employment_type', event.target.value as EmploymentType | '')}
              >
                <option value="">Any</option>
                {employmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="field-grid">
            {!isAdmin ? (
              <label className="field">
                <span>Your exp.</span>
                <input
                  type="number"
                  min="0"
                  value={filters.experience}
                  onChange={(event) => onFilterChange('experience', event.target.value)}
                />
              </label>
            ) : null}
            <label className="field">
              <span>Min exp.</span>
              <input
                type="number"
                min="0"
                value={filters.min_experience}
                onChange={(event) => onFilterChange('min_experience', event.target.value)}
              />
            </label>
            <label className="field">
              <span>Max exp.</span>
              <input
                type="number"
                min="0"
                value={filters.max_experience}
                onChange={(event) => onFilterChange('max_experience', event.target.value)}
              />
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Min salary</span>
              <input
                type="number"
                min="0"
                value={filters.min_salary}
                onChange={(event) => onFilterChange('min_salary', event.target.value)}
              />
            </label>
            <label className="field">
              <span>Max salary</span>
              <input
                type="number"
                min="0"
                value={filters.max_salary}
                onChange={(event) => onFilterChange('max_salary', event.target.value)}
              />
            </label>
          </div>

          <div className="admin-button-row">
            <button type="button" className="secondary-button" onClick={onResetFilters} disabled={!activeFilterCount}>
              Clear filters
            </button>
          </div>
        </div>
      ) : null}

      {jobs.length > 0 ? (
        <div className="job-card-grid">
          {jobs.map((job) => (
            <button
              type="button"
              className={selectedJobId === job.id ? 'job-card is-active' : 'job-card'}
              key={job.id}
              onClick={() => onSelectJob(job.id)}
            >
              <div className="job-card-topline">
                <span>{job.department}</span>
                <em className={job.status === 'OPEN' ? 'status-pill is-open' : 'status-pill'}>{formatLabel(job.status)}</em>
              </div>
              <strong>{job.title}</strong>
              {job.branch_name ? <small>{job.branch_name}</small> : null}
              <small>{formatLocation(job)}</small>
              <div className="job-card-meta">
                <span>{formatLabel(job.employment_type)}</span>
                <span>{formatLabel(job.work_mode)}</span>
                <span>{formatDeadline(job.application_deadline)}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-list">{isLoading ? 'Loading jobs...' : 'No jobs available yet.'}</div>
      )}
    </aside>
  )
}
