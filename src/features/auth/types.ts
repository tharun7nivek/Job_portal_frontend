export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupCredentials extends LoginCredentials {
  confirmPassword: string
}

export type AuthMode = 'login' | 'signup'

export interface AuthTokenResponse {
  accessToken: string
  tokenType: 'bearer'
}
