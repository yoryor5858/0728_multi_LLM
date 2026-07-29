import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
)

export function getFirebaseProjectId(): string {
  return (
    process.env.FIREBASE_PROJECT_ID?.trim() ||
    process.env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    ''
  )
}

export function getBearerToken(
  authorization: unknown,
): string | null {
  if (typeof authorization !== 'string') return null
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  return match?.[1]?.trim() || null
}

export async function verifyFirebaseIdToken(
  token: string,
): Promise<{ uid: string; email?: string } | null> {
  const projectId = getFirebaseProjectId()
  if (!projectId || !token) return null

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    })

    const uid = typeof payload.sub === 'string' ? payload.sub : null
    if (!uid) return null

    return {
      uid,
      email: typeof payload.email === 'string' ? payload.email : undefined,
    }
  } catch {
    return null
  }
}
