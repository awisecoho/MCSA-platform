import { pool } from '@/lib/db'
import { LINK_TOKEN_PATTERN, newLinkToken } from './token'

export interface ClientLink {
  id: string
  token: string
  label: string
  created_by: string
  created_at: string
  expires_at: string | null
  revoked_at: string | null
  last_viewed_at: string | null
  view_count: number
}

export async function listClientLinks(): Promise<ClientLink[]> {
  const { rows } = await pool.query(`SELECT * FROM mcsa_client_links ORDER BY created_at DESC`)
  return rows
}

export async function createClientLink(label: string, expiresAt: Date | null, createdBy: string): Promise<ClientLink> {
  const { rows } = await pool.query(
    `INSERT INTO mcsa_client_links (token, label, created_by, expires_at) VALUES ($1, $2, $3, $4) RETURNING *`,
    [newLinkToken(), label, createdBy, expiresAt],
  )
  return rows[0]
}

/** Turns a link off. Returns false when there is no such link. */
export async function turnOffClientLink(id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE mcsa_client_links SET revoked_at = COALESCE(revoked_at, now()) WHERE id = $1`,
    [id],
  )
  return (rowCount ?? 0) > 0
}

/**
 * Checks a key from the address bar. When it belongs to a working link, the
 * visit is counted and the client name is returned; otherwise null.
 */
export async function openClientLink(token: string): Promise<{ label: string } | null> {
  if (!LINK_TOKEN_PATTERN.test(token)) return null
  const { rows } = await pool.query(
    `UPDATE mcsa_client_links
        SET last_viewed_at = now(), view_count = view_count + 1
      WHERE token = $1 AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at > now())
      RETURNING label`,
    [token],
  )
  return rows[0] ?? null
}
