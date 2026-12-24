/** Keys for client sample links. Server only: uses Node's crypto. */
import { randomBytes } from 'crypto'

/** 24 random bytes, written as 32 URL-safe characters. */
export function newLinkToken(bytes: Buffer = randomBytes(24)): string {
  return bytes.subarray(0, 24).toString('base64url')
}

export const LINK_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32}$/
