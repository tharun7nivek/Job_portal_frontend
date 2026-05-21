import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import AdminApplicationsPanel from '../../applications/components/AdminApplicationsPanel'
import ApplicantApplicationsPanel from '../../applications/components/ApplicantApplicationsPanel'
import ApplicantProfileDrawer from '../../applicants/components/ApplicantProfileDrawer'
import { useApplicantProfile } from '../../applicants/hooks/useApplicantProfile'
import { useAuth } from '../../auth/hooks/useAuth'
import JobAdminPanel from './JobAdminPanel'
import JobDetail from './JobDetail'
import JobHeader from './JobHeader'
import JobList from './JobList'
import { useJobPage } from '../hooks/useJobPage'

export default function JobsPage() {
  const navigate = useNavigate()
  const { email } = useAuth()
  const handleMissingSession = useCallback(() => navigate('/auth', { replace: true }), [navigate])
  const handleLogout = useCallback(() => navigate('/auth'), [navigate])
  const [isJobPanelExpanded, setIsJobPanelExpanded] = useState(false)
  const [isApplicationsPanelExpanded, setIsApplicationsPanelExpanded] = useState(false)
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false)
  const jobsPage = useJobPage({
    onMissingSession: handleMissingSession,
    onLogout: handleLogout,
  })
  const applicantProfile = useApplicantProfile(jobsPage.role === 'APPLICANT')

  if (!jobsPage.role) {
    return (
      <main className="jobs-page">
        <section className="empty-state">
          <p className="eyebrow">Jobs</p>
          <h1>Log in to continue.</h1>
          <button type="button" className="primary-button" onClick={jobsPage.handleLogout}>
            Go to login
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="jobs-page">
      <JobHeader
        title={jobsPage.pageTitle}
        copy={jobsPage.pageCopy}
        isAdmin={jobsPage.isAdmin}
        identityLabel={email}
        onOpenProfile={!jobsPage.isAdmin ? () => setIsProfileDrawerOpen(true) : undefined}
      />

      {jobsPage.message ? <p className="form-error jobs-message">{jobsPage.message}</p> : null}

      <section className="jobs-shell">
        <JobList
          jobs={jobsPage.jobs}
          filters={jobsPage.jobFilters}
          selectedJobId={jobsPage.selectedJobId}
          isAdmin={jobsPage.isAdmin}
          isLoading={jobsPage.isLoading}
          onFilterChange={jobsPage.updateFilterField}
          onResetFilters={jobsPage.resetJobFilters}
          onSelectJob={jobsPage.selectJob}
          onCreateJob={
            jobsPage.isAdmin
              ? () => {
                  jobsPage.resetJobForm()
                  setIsJobPanelExpanded(true)
                }
              : undefined
          }
        />

        <section className="job-workspace" aria-label="Selected job workspace">
          <JobDetail job={jobsPage.selectedJob} isAdmin={jobsPage.isAdmin} />

          {jobsPage.isAdmin ? (
            <>
              <JobAdminPanel
                jobForm={jobsPage.jobForm}
                closeReason={jobsPage.closeReason}
                isSaving={jobsPage.isSaving}
                isExpanded={isJobPanelExpanded}
                onFieldChange={jobsPage.updateFormField}
                onCloseReasonChange={jobsPage.setCloseReason}
                onToggleExpanded={() => setIsJobPanelExpanded((current) => !current)}
                onSaveJob={jobsPage.handleSaveJob}
                onPublishJob={jobsPage.publishSelectedJob}
                onCloseJob={jobsPage.closeSelectedJob}
                onArchiveJob={jobsPage.archiveSelectedJob}
              />
              <AdminApplicationsPanel
                jobId={jobsPage.selectedJob?.id ?? null}
                isExpanded={isApplicationsPanelExpanded}
                onToggleExpanded={() => setIsApplicationsPanelExpanded((current) => !current)}
              />
            </>
          ) : (
            <ApplicantApplicationsPanel selectedJob={jobsPage.selectedJob} profile={applicantProfile.profile} />
          )}
        </section>
      </section>
      <ApplicantProfileDrawer
        isOpen={isProfileDrawerOpen}
        profile={applicantProfile.profile}
        profileForm={applicantProfile.profileForm}
        isLoading={applicantProfile.isProfileLoading}
        isSaving={applicantProfile.isProfileSaving}
        message={applicantProfile.profileMessage}
        onClose={() => setIsProfileDrawerOpen(false)}
        onFieldChange={applicantProfile.updateProfileField}
        onSaveProfile={applicantProfile.saveProfile}
      />
    </main>
  )
}
