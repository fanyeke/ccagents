import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'
const EXPIRES_IN = '24h'

export interface JwtPayload {
  role: 'admin'
}

export function signToken(): string {
  return jwt.sign({ role: 'admin' } satisfies JwtPayload, JWT_SECRET, { expiresIn: EXPIRES_IN })
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload
}
