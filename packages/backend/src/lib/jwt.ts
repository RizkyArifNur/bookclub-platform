import { SignJWT, jwtVerify, type JWTPayload } from 'jose'

export type AppJwtPayload = JWTPayload & {
  sub: string
  role: 'MEMBER' | 'ADMIN'
}

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!)

export async function signJwt(payload: { sub: string; role: string }): Promise<string> {
  return new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret())
}

export async function verifyJwt(token: string): Promise<AppJwtPayload> {
  const { payload } = await jwtVerify(token, secret())
  return payload as AppJwtPayload
}
