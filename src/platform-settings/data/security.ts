export type ProviderType = 'Microsoft Entra ID' | 'Google' | 'OpenID Connect'

/** The default colour of each provider's sign-in button: what the sign-in page shows, not part of this app's own styling. */
export const PROVIDER_TYPES: Record<ProviderType, { color: string }> = {
  'Microsoft Entra ID': { color: '#2f2f2f' },
  Google: { color: '#1f1f1f' },
  'OpenID Connect': { color: '#3a3a3a' },
}

export type PasswordRule = 'uppercase letter' | 'lowercase letter' | 'number' | 'special character'

export type SignInProvider = {
  id: string
  type: 'Email' | ProviderType
  name: string
  slug: string
  enabled: boolean
  clientId: string
  secret: string
  secretStored: boolean
  url: string
  buttonLabel: string
  buttonLogo: string
  buttonColor: string
  minLength: number
  rules: readonly PasswordRule[]
  twoFactor: boolean
}

const BLANK = { clientId: '', secret: '', secretStored: false, url: '', buttonLabel: '', buttonLogo: '', minLength: 12, rules: ['uppercase letter', 'lowercase letter', 'number'], twoFactor: false } as const

export const SIGN_IN_PROVIDERS: SignInProvider[] = [
  { ...BLANK, id: 'email', type: 'Email', name: 'Email', slug: 'email', enabled: true, buttonColor: '#2f2f2f' },
  { ...BLANK, id: 'azure', type: 'Microsoft Entra ID', name: 'Azure', slug: 'azure', enabled: true, clientId: '00000000-0000-0000-0000-000000000000', secretStored: true, url: 'https://login.microsoftonline.com/{tenant-id}/v2.0', buttonColor: PROVIDER_TYPES['Microsoft Entra ID'].color },
  { ...BLANK, id: 'google', type: 'Google', name: 'Google', slug: 'google', enabled: false, buttonColor: PROVIDER_TYPES.Google.color },
  { ...BLANK, id: 'oidc', type: 'OpenID Connect', name: 'OpenID Connect', slug: 'oidc', enabled: false, buttonColor: PROVIDER_TYPES['OpenID Connect'].color },
]
