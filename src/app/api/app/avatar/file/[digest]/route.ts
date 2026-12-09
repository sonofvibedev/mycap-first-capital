import { actor, ApiError, endpoint } from '@/lib/supabase/http'
import { configured, DbError, supabaseFetch } from '@/lib/supabase/server'

export async function GET(request: Request, context: { params: Promise<{ digest: string }> }) {
  return endpoint(request, async () => {
    const profile = await actor(request)
    const { digest } = await context.params
    if (!configured() || !/^[a-f0-9]{64}$/.test(digest)) throw new ApiError(404, 'Фото не найдено.')
    try {
      const file = await supabaseFetch('/storage/v1/object/authenticated/mycap-avatars/' + profile.id + '/' + digest)
      return new Response(file.body, { headers: {
        'Content-Type': file.headers.get('Content-Type') || 'application/octet-stream',
        'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
      } })
    } catch (error) {
      if (error instanceof DbError && [400, 404].includes(error.status)) throw new ApiError(404, 'Фото не найдено.')
      throw error
    }
  })
}
