export type GoogleUser = {
  sub: string
  email: string
  name: string
  picture?: string
}

export async function verifyGoogleToken(idToken: string): Promise<GoogleUser> {
  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`)
  if (!res.ok) throw new Error('Google tokeninfo request failed')

  const data = await res.json() as Record<string, string>

  if (!data.sub) throw new Error('Invalid Google token: missing sub')
  if (data.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new Error('Google token audience mismatch')
  }

  return {
    sub: data.sub,
    email: data.email,
    name: data.name,
    picture: data.picture,
  }
}
