import axios from 'axios'

import { AUTH_API_BASE_URL } from '../../../app/config/environment'
import type { AuthTokenResponse, LoginCredentials, SignupCredentials } from '../types'

type BackendTokenResponse = {
  access_token: string
  token_type: string
}

function isBackendTokenResponse(payload: unknown): payload is BackendTokenResponse {
  if (!payload || typeof payload !== 'object') {
    return false
  }

  const candidate = payload as Partial<BackendTokenResponse>
  return typeof candidate.access_token === 'string' && typeof candidate.token_type === 'string'
}

function getErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    return 'Unable to sign in right now.'
  }

  const candidate = payload as {
    detail?: string | Array<{ msg?: string }>
    message?: string
  }

  if (typeof candidate.message === 'string' && candidate.message.trim()) {
    return candidate.message
  }

  if (typeof candidate.detail === 'string' && candidate.detail.trim()) {
    return candidate.detail
  }

  if (Array.isArray(candidate.detail) && candidate.detail.length > 0) {
    const firstMessage = candidate.detail[0]?.msg
    if (firstMessage) {
      return firstMessage
    }
  }

  return 'Unable to sign in right now.'
}

export async function login(credentials: LoginCredentials): Promise<AuthTokenResponse> {
  const body = new URLSearchParams()
  body.set('username', credentials.email)
  body.set('password', credentials.password)

  console.log('[auth] login request to:', `${AUTH_API_BASE_URL}/login`)

  try {
    const response = await axios.post(`${AUTH_API_BASE_URL}/login`, body.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    console.log('[auth] login success:', response.data)

    if (!isBackendTokenResponse(response.data)) {
      throw new Error('Unable to sign in right now.')
    }

    return {
      accessToken: response.data.access_token,
      tokenType: 'bearer',
    }
  } catch (error) {
    console.error('[auth] login error:', error)

    if (axios.isAxiosError(error)) {
      throw new Error(getErrorMessage(error.response?.data))
    }

    if (error instanceof Error) {
      throw error
    }

    throw new Error('Unable to sign in right now.')
  }
}

export async function signup(credentials: SignupCredentials): Promise<AuthTokenResponse> {
  console.log('[auth] signup request to:', `${AUTH_API_BASE_URL}/signup`)

  try {
    const response = await axios.post(`${AUTH_API_BASE_URL}/signup`, {
      email: credentials.email,
      password: credentials.password,
    })

    console.log('[auth] signup success:', response.data)

    if (!isBackendTokenResponse(response.data)) {
      throw new Error('Unable to create account right now.')
    }

    return {
      accessToken: response.data.access_token,
      tokenType: 'bearer',
    }
  } catch (error) {
    console.error('[auth] signup error:', error)

    if (axios.isAxiosError(error)) {
      throw new Error(getErrorMessage(error.response?.data))
    }

    if (error instanceof Error) {
      throw error
    }

    throw new Error('Unable to create account right now.')
  }
}
