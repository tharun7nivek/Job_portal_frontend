import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  createApplicationStage,
  downloadAdminResume,
  getAdminApplication,
  getAdminApplicationsByJob,
  updateApplicationStage,
  updateApplicationStatus,
} from '../services/applicationService'
import type { ApplicationStatus, JobApplication, StageFormValues, StageStatus } from '../types/applicationTypes'

export const emptyStageForm: StageFormValues = {
  stage_order: '',
  stage_name: '',
  stage_status: 'PENDING',
  scheduled_at: '',
  venue: '',
  instructions: '',
  is_active: true,
  make_current_stage: true,
}

function toDateTimeLocalInput(value: string | null | undefined) {
  if (!value) {
    return ''
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const offsetMs = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16)
}

export function stageFormFromApplication(application: JobApplication | null): StageFormValues {
  const nextOrder = (application?.stages?.length ?? 0) + 1
  return {
    ...emptyStageForm,
    stage_order: String(nextOrder),
  }
}

export function stageFormFromStage(stage: JobApplication['current_stage']): StageFormValues {
  return stage
    ? {
        id: stage.id,
        stage_order: String(stage.stage_order),
        stage_name: stage.stage_name,
        stage_status: stage.stage_status,
        scheduled_at: toDateTimeLocalInput(stage.scheduled_at),
        venue: stage.venue ?? '',
        instructions: stage.instructions ?? '',
        is_active: stage.is_active,
        make_current_stage: false,
      }
    : emptyStageForm
}

export function useAdminApplications(jobId: number | null, isEnabled: boolean) {
  const [applications, setApplications] = useState<JobApplication[]>([])
  const [selectedApplicationId, setSelectedApplicationId] = useState<number | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null)
  const [isApplicationsLoading, setIsApplicationsLoading] = useState(false)
  const [isApplicationSaving, setIsApplicationSaving] = useState(false)
  const [applicationMessage, setApplicationMessage] = useState<string | null>(null)

  const loadApplications = useCallback(async () => {
    if (!isEnabled || !jobId) {
      setApplications([])
      setSelectedApplicationId(null)
      setSelectedApplication(null)
      return
    }

    setIsApplicationsLoading(true)
    setApplicationMessage(null)

    try {
      const loadedApplications = await getAdminApplicationsByJob(jobId)
      setApplications(loadedApplications)
      setSelectedApplicationId((currentId) =>
        loadedApplications.some((application) => application.id === currentId) ? currentId : loadedApplications[0]?.id ?? null,
      )
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to load applications for this job.')
    } finally {
      setIsApplicationsLoading(false)
    }
  }, [isEnabled, jobId])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  useEffect(() => {
    async function loadSelectedApplication() {
      if (!selectedApplicationId) {
        setSelectedApplication(null)
        return
      }

      setIsApplicationsLoading(true)
      setApplicationMessage(null)

      try {
        setSelectedApplication(await getAdminApplication(selectedApplicationId))
      } catch (error) {
        setApplicationMessage(error instanceof Error ? error.message : 'Unable to load application details.')
      } finally {
        setIsApplicationsLoading(false)
      }
    }

    void loadSelectedApplication()
  }, [selectedApplicationId])

  const selectedApplicationSummary = useMemo(
    () => applications.find((application) => application.id === selectedApplicationId) ?? null,
    [applications, selectedApplicationId],
  )

  async function saveStatus(status: ApplicationStatus, rejectedReason: string) {
    if (!selectedApplicationId) {
      return
    }

    setIsApplicationSaving(true)
    setApplicationMessage(null)

    try {
      const updatedApplication = await updateApplicationStatus(selectedApplicationId, status, rejectedReason)
      setSelectedApplication(updatedApplication)
      setApplicationMessage('Application status updated.')
      await loadApplications()
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to update application status.')
    } finally {
      setIsApplicationSaving(false)
    }
  }

  async function addStage(values: StageFormValues) {
    if (!selectedApplicationId) {
      return
    }

    setIsApplicationSaving(true)
    setApplicationMessage(null)

    try {
      await createApplicationStage(selectedApplicationId, values)
      setApplicationMessage('Stage created successfully.')
      setSelectedApplication(await getAdminApplication(selectedApplicationId))
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to create stage.')
    } finally {
      setIsApplicationSaving(false)
    }
  }

  async function saveStage(values: StageFormValues) {
    if (!selectedApplicationId) {
      return
    }

    setIsApplicationSaving(true)
    setApplicationMessage(null)

    try {
      await updateApplicationStage(values)
      setApplicationMessage('Stage updated successfully.')
      setSelectedApplication(await getAdminApplication(selectedApplicationId))
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to update stage.')
    } finally {
      setIsApplicationSaving(false)
    }
  }

  async function downloadResume() {
    if (!selectedApplicationId) {
      return
    }

    setApplicationMessage(null)

    try {
      await downloadAdminResume(selectedApplicationId)
    } catch (error) {
      setApplicationMessage(error instanceof Error ? error.message : 'Unable to download resume.')
    }
  }

  function updateStageForm<Field extends keyof StageFormValues>(
    setter: (updater: (current: StageFormValues) => StageFormValues) => void,
    field: Field,
    value: StageFormValues[Field],
  ) {
    setter((current) => ({ ...current, [field]: value }))
  }

  return {
    applications,
    selectedApplication,
    selectedApplicationId,
    selectedApplicationSummary,
    isApplicationsLoading,
    isApplicationSaving,
    applicationMessage,
    setSelectedApplicationId,
    loadApplications,
    saveStatus,
    addStage,
    saveStage,
    downloadResume,
    updateStageForm,
  }
}

export const stageStatuses: StageStatus[] = ['PENDING', 'IN_PROGRESS', 'CLEARED', 'FAILED']
