import { type FormEvent, useCallback, useEffect, useState } from 'react'

import {
  clearSession,
  closeJob,
  createJob,
  getAdminJobs,
  getJob,
  getJobs,
  getStoredRole,
  getStoredToken,
  publishJob,
  softDeleteJob,
  updateJob,
} from '../services/jobsService'
import { emptyJobFilters, emptyJobForm } from '../config/jobOptions'
import type { Job, JobFilterValues, JobFormValues, UserRole } from '../types/jobTypes'
import { formFromJob } from '../utils/jobFormatters'

interface UseJobPageOptions {
  onMissingSession: () => void
  onLogout: () => void
}

export function useJobPage({ onMissingSession, onLogout }: UseJobPageOptions) {
  const roleAtMount = getStoredRole()
  const [role] = useState<UserRole | null>(roleAtMount)
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [jobForm, setJobForm] = useState<JobFormValues>(emptyJobForm)
  const [jobFilters, setJobFilters] = useState<JobFilterValues>(emptyJobFilters)
  const [closeReason, setCloseReason] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(roleAtMount))
  const [isSaving, setIsSaving] = useState(false)

  const isAdmin = role === 'ADMIN'
  const pageTitle = isAdmin ? 'Manage job postings' : 'Available jobs'
  const pageCopy = isAdmin
    ? 'Create, update, publish, close, and archive company job postings from one focused workspace.'
    : 'Browse current openings published by the organization.'

  const selectJob = useCallback((jobId: number) => {
    setCloseReason('')
    setSelectedJobId(jobId)
  }, [])

  const loadJobs = useCallback(
    async (currentRole: UserRole) => {
      if (!getStoredToken()) {
        onMissingSession()
        return
      }

      setIsLoading(true)
      setMessage(null)

      try {
        const loadedJobs = currentRole === 'ADMIN' ? await getAdminJobs(jobFilters) : await getJobs(jobFilters)
        setJobs(loadedJobs)
        setSelectedJobId((currentId) =>
          loadedJobs.some((job) => job.id === currentId) ? currentId : loadedJobs[0]?.id ?? null,
        )
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unable to load jobs.'
        setMessage(errorMessage)
      } finally {
        setIsLoading(false)
      }
    },
    [jobFilters, onMissingSession],
  )

  useEffect(() => {
    if (!role) {
      return
    }

    const loadTimer = window.setTimeout(() => {
      void loadJobs(role)
    }, 350)

    return () => window.clearTimeout(loadTimer)
  }, [loadJobs, role])

  useEffect(() => {
    async function loadSelectedJob() {
      if (!selectedJobId) {
        setSelectedJob(null)
        return
      }

      if (isAdmin) {
        const adminJob = jobs.find((job) => job.id === selectedJobId) ?? null
        setSelectedJob(adminJob)
        setJobForm(adminJob ? formFromJob(adminJob) : emptyJobForm)
        return
      }

      try {
        const loadedJob = await getJob(selectedJobId)
        setSelectedJob(loadedJob)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unable to load job details.'
        setMessage(errorMessage)
      }
    }

    void loadSelectedJob()
  }, [isAdmin, jobs, selectedJobId])

  function handleLogout() {
    clearSession()
    onLogout()
  }

  function updateFormField<Field extends keyof JobFormValues>(field: Field, value: JobFormValues[Field]) {
    setJobForm((current) => ({ ...current, [field]: value }))
  }

  function updateFilterField<Field extends keyof JobFilterValues>(field: Field, value: JobFilterValues[Field]) {
    setJobFilters((current) => ({ ...current, [field]: value }))
  }

  function resetJobFilters() {
    setJobFilters(emptyJobFilters)
  }

  function resetJobForm() {
    setJobForm(emptyJobForm)
    setSelectedJobId(null)
    setSelectedJob(null)
    setCloseReason('')
  }

  async function handleSaveJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setMessage(null)

    try {
      const savedJob = jobForm.id ? await updateJob(jobForm) : await createJob(jobForm)
      setMessage(jobForm.id ? 'Job updated successfully.' : 'Job created successfully.')
      setSelectedJobId(savedJob.id)
      setJobForm(formFromJob(savedJob))
      await loadJobs('ADMIN')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to save job.'
      setMessage(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  async function runJobAction(action: () => Promise<Job>, successMessage: string) {
    setIsSaving(true)
    setMessage(null)

    try {
      const changedJob = await action()
      setMessage(successMessage)
      setSelectedJobId(changedJob.id)
      setJobForm(formFromJob(changedJob))
      await loadJobs('ADMIN')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unable to update job.'
      setMessage(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  function publishSelectedJob() {
    if (!jobForm.id) {
      return
    }

    void runJobAction(() => publishJob(jobForm.id!), 'Job published successfully.')
  }

  function closeSelectedJob() {
    if (!jobForm.id) {
      return
    }

    void runJobAction(() => closeJob(jobForm.id!, closeReason), 'Job closed successfully.')
  }

  function archiveSelectedJob() {
    if (!jobForm.id) {
      return
    }

    void runJobAction(() => softDeleteJob(jobForm.id!), 'Job deleted successfully.')
  }

  return {
    role,
    isAdmin,
    pageTitle,
    pageCopy,
    jobs,
    selectedJobId,
    selectedJob,
    jobForm,
    jobFilters,
    closeReason,
    message,
    isLoading,
    isSaving,
    selectJob,
    setCloseReason,
    handleLogout,
    updateFormField,
    updateFilterField,
    resetJobFilters,
    resetJobForm,
    handleSaveJob,
    publishSelectedJob,
    closeSelectedJob,
    archiveSelectedJob,
  }
}
