import axios from 'axios'

import { AppConfig } from '../../../app/config/app.config'
import type { AuthTokenResponse, LoginCredentials, SignupCredentials } from '../types/authTypes'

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

function getErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') {
    return fallback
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

  return fallback
}

async function login(credentials: LoginCredentials): Promise<AuthTokenResponse> {
  const body = new URLSearchParams()
  body.set('username', credentials.email)
  body.set('password', credentials.password)

  try {
    const response = await axios.post(`${AppConfig.AUTH_API_BASE_URL}/login`, body.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    if (!isBackendTokenResponse(response.data)) {
      throw new Error('Unable to sign in right now.')
    }

    return {
      accessToken: response.data.access_token,
      tokenType: 'bearer',
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(getErrorMessage(error.response?.data, 'Unable to sign in right now.'), { cause: error })
    }

    if (error instanceof Error) {
      throw new Error(error.message, { cause: error })
    }

    throw new Error('Unable to sign in right now.', { cause: error })
  }
}

async function signup(credentials: SignupCredentials): Promise<AuthTokenResponse> {
  try {
    const response = await axios.post(`${AppConfig.AUTH_API_BASE_URL}/signup`, {
      email: credentials.email,
      password: credentials.password,
    })

    if (!isBackendTokenResponse(response.data)) {
      throw new Error('Unable to create account right now.')
    }

    return {
      accessToken: response.data.access_token,
      tokenType: 'bearer',
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(getErrorMessage(error.response?.data, 'Unable to create account right now.'), { cause: error })
    }

    if (error instanceof Error) {
      throw new Error(error.message, { cause: error })
    }

    throw new Error('Unable to create account right now.', { cause: error })
  }
}

export const authService = {
  login,
  signup,
}
