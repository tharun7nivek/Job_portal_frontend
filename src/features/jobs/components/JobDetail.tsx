import type { Job } from '../types/jobTypes'
import { formatDeadline, formatExperience, formatLabel, formatLocation, formatSalary } from '../utils/jobFormatters'

interface JobDetailProps {
  job: Job | null
  isAdmin: boolean
}

export default function JobDetail({ job, isAdmin }: JobDetailProps) {
  return (
    <section className="job-detail" aria-label="Selected job details">
      {job ? (
        <>
          <div className="detail-header">
            <div>
              <p className="eyebrow">{job.department}</p>
              <h2>{job.title}</h2>
            </div>
            <span className={job.status === 'OPEN' ? 'status-pill is-open' : 'status-pill'}>{formatLabel(job.status)}</span>
          </div>

          <div className="job-facts">
            <article>
              <span>Location</span>
              <strong>{formatLocation(job)}</strong>
            </article>
            <article>
              <span>Branch</span>
              <strong>{job.branch_name ?? 'Not assigned'}</strong>
            </article>
            <article>
              <span>Work mode</span>
              <strong>{formatLabel(job.work_mode)}</strong>
            </article>
            <article>
              <span>Employment</span>
              <strong>{formatLabel(job.employment_type)}</strong>
            </article>
            <article>
              <span>Experience</span>
              <strong>{formatExperience(job)}</strong>
            </article>
            <article>
              <span>Salary</span>
              <strong>{formatSalary(job)}</strong>
            </article>
            <article>
              <span>Deadline</span>
              <strong>{formatDeadline(job.application_deadline)}</strong>
            </article>
          </div>

          {job.skills?.length ? (
            <div className="skill-row">
              {job.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : null}

          <div className="description-block">
            <h3>Description</h3>
            <p>{job.description ?? 'No description provided.'}</p>
          </div>

          {isAdmin && job.close_reason ? (
            <div className="description-block">
              <h3>Close reason</h3>
              <p>{job.close_reason}</p>
            </div>
          ) : null}
        </>
      ) : (
        <div className="job-detail-empty">
          <p className="eyebrow">Jobs</p>
          <h2>{isAdmin ? 'Add a new job or select a card to edit.' : 'Select a job to view details.'}</h2>
        </div>
      )}
    </section>
  )
}
