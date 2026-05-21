import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  applyToJob,
  downloadMyResume,
  getMyApplications,
  withdrawApplication,
} from '../services/applicationService'
import type { JobApplication } from '../types/applicationTypes'

export function useApplicantApplications(isEnabled: boolean) {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [isApplicationsLoading, setIsApplicationsLoading] = useState(isEnabled)
  const [isApplicationSaving, setIsApplicationSaving] = useState(false)
  const [applicationMessage, setApplicationMessage] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    if (!isEnabled) {
      return
    }

    setIsApplicationsLoading(true)
    setApplicationMessage(null)

    try {
      setApplications(await getMyApplications())
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to load your applications.')
    } finally {
      setIsApplicationsLoading(false)
    }
  }, [isEnabled])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  const applicationsByJobId = useMemo(
    () => new Map(applications.map((application) => [application.job_id, application])),
    [applications],
  )

  async function submitApplication(jobId: number, resume: File) {
    setIsApplicationSaving(true)
    setApplicationMessage(null)

    try {
      const application = await applyToJob(jobId, resume)
      setApplicationMessage('Application submitted successfully.')
      await loadApplications()
      return application
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to apply to this job.'
      setApplicationMessage(message)
      throw error
    } finally {
      setIsApplicationSaving(false)
    }
  }

  async function withdraw(applicationId: number) {
    setIsApplicationSaving(true)
    setApplicationMessage(null)

    try {
      await withdrawApplication(applicationId)
      setApplicationMessage('Application withdrawn.')
      await loadApplications()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to withdraw this application.'
      setApplicationMessage(message)
      throw error
    } finally {
      setIsApplicationSaving(false)
    }
  }

  async function downloadResume(applicationId: number) {
    setApplicationMessage(null)

    try {
      await downloadMyResume(applicationId)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to download resume.'
      setApplicationMessage(message)
    }
  }

  return {
    applications,
    applicationsByJobId,
    isApplicationsLoading,
    isApplicationSaving,
    applicationMessage,
    loadApplications,
    submitApplication,
    withdraw,
    downloadResume,
  }
}
