/**
 * Private file storage for the Content Library.
 *
 * Backed by Neon Object Storage (S3-compatible). Buckets are private, and
 * files are only ever handed out as short-lived presigned URLs after the
 * caller's access has been checked. Swap the implementation here to change
 * providers; routes only use the Storage interface.
 *
 * Env:
 *   STORAGE_ENDPOINT          S3 endpoint for the Neon bucket
 *   STORAGE_BUCKET            bucket name
 *   STORAGE_ACCESS_KEY_ID     credential
 *   STORAGE_SECRET_ACCESS_KEY credential
 *   STORAGE_REGION            the branch's storage region (us-east-1 for MCSA)
 */
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export interface Storage {
  put(key: string, body: Buffer, mimeType: string): Promise<void>
  signedDownloadUrl(key: string, filename: string, expiresInSec?: number): Promise<string>
  remove(key: string): Promise<void>
}

export class StorageNotConfiguredError extends Error {
  constructor() {
    super('File storage is not configured. Set the STORAGE_* environment variables.')
  }
}

let client: S3Client | null = null

function config() {
  const endpoint = process.env.STORAGE_ENDPOINT
  const bucket = process.env.STORAGE_BUCKET
  const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID
  const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) throw new StorageNotConfiguredError()
  if (!client) {
    client = new S3Client({
      endpoint,
      region: process.env.STORAGE_REGION || 'auto',
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: true,
      // Neon's documented setting: only send checksums when the operation requires them.
      requestChecksumCalculation: 'WHEN_REQUIRED',
    })
  }
  return { client, bucket }
}

export function isStorageConfigured(): boolean {
  return Boolean(
    process.env.STORAGE_ENDPOINT && process.env.STORAGE_BUCKET &&
    process.env.STORAGE_ACCESS_KEY_ID && process.env.STORAGE_SECRET_ACCESS_KEY,
  )
}

export const storage: Storage = {
  async put(key, body, mimeType) {
    const { client, bucket } = config()
    await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: mimeType }))
  },

  async signedDownloadUrl(key, filename, expiresInSec = 300) {
    const { client, bucket } = config()
    const safeName = filename.replace(/["\\\r\n]/g, '')
    return getSignedUrl(
      client,
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
        ResponseContentDisposition: `attachment; filename="${safeName}"`,
      }),
      { expiresIn: expiresInSec },
    )
  },

  async remove(key) {
    const { client, bucket } = config()
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  },
}
