import { createHash } from 'node:crypto'
import { ApiError } from './http'
import { configured, supabaseFetch } from './server'
import { BASE_PATH } from '@/data/assets'

export async function saveAvatar(profileId: string, dataUrl: string) {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl)
  if (!match) throw new ApiError(400, 'Нужен файл PNG, JPEG или WebP.')
  const file = Buffer.from(match[2], 'base64')
  if (file.length > 512 * 1024) throw new ApiError(413, 'Лимит фото — 512 КиБ.')
  const type = match[1]
  const valid = type === 'png' ? file.subarray(0,8).toString('hex') === '89504e470d0a1a0a'
    : type === 'jpeg' ? file.subarray(0,3).toString('hex') === 'ffd8ff'
    : file.toString('ascii',0,4) === 'RIFF' && file.toString('ascii',8,12) === 'WEBP'
  if (!valid) throw new ApiError(400, 'Содержимое фото не соответствует формату.')
  if (!configured()) return dataUrl
  const id = createHash('sha256').update(file).digest('hex')
  await supabaseFetch('/storage/v1/object/mycap-avatars/' + profileId + '/' + id, {
    method: 'POST', headers: { 'Content-Type': 'image/' + type, 'x-upsert': 'true' }, body: new Uint8Array(file),
  })
  return BASE_PATH + '/api/app/avatar/file/' + id + '/'
}
