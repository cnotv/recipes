import { z } from 'zod'
import { extractJsonLdRecipe } from './import-recipe.ts'
import type { LocalImport, LocalImportOutcome, LocalImportServices } from './local-import-types.ts'
import { userError } from './user-error.ts'

const LOOPBACK = ['localhost', '127.0.0.1', '[::1]']
const UNFINISHED = ['queued', 'importing', 'translating']
// Translation by a free model can take minutes.
const MAX_POLLS = 150

const outcomeSchema = z.object({
  status: z.enum(['queued', 'importing', 'translating', 'pending', 'published', 'rejected', 'failed']),
  reason: z.string().optional(),
})
const acceptedSchema = z.object({ id: z.string() })
const errorSchema = z.object({ error: z.string() })

const readOk = async (response: Response): Promise<unknown> => {
  const body: unknown = await response.json().catch(() => undefined)
  if (response.ok) return body
  const failure = errorSchema.safeParse(body)
  throw userError(failure.success ? failure.data.error : `The server answered with status ${response.status}`)
}

const finished = async (services: LocalImportServices, url: string, polls: number): Promise<LocalImportOutcome> => {
  const outcome = outcomeSchema.parse(await readOk(await services.request(url, { method: 'GET', headers: {} })))
  if (!UNFINISHED.includes(outcome.status) || polls <= 0) return outcome
  await services.wait()
  return finished(services, url, polls - 1)
}

/** Fetches a recipe page from this machine and hands it to the server, where it waits for approval. */
export const sendLocalRecipe = async ({ url, server, token, replace }: LocalImport, services: LocalImportServices): Promise<LocalImportOutcome> => {
  const target = new URL(server)
  if (target.protocol !== 'https:' && !LOOPBACK.includes(target.hostname)) throw userError('The server address must use https')
  const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
    services.request(new URL(path, target).href, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
    })

  const session = await post('/api/admin/session', { token })
  await readOk(session)
  const cookie = session.headers.get('set-cookie')?.split(';')[0] ?? ''

  const page = await services.fetchPage(url)
  const coverUrl = extractJsonLdRecipe(page.body)?.coverImage
  // A missing picture is no reason to lose the recipe.
  const cover = coverUrl === undefined ? undefined : await services.fetchImage(coverUrl).catch(() => undefined)
  const sent = await post('/api/admin/imports', { url, html: page.body, ...(replace ? { replace } : {}), ...(cover ? { cover: cover.toString('base64') } : {}) }, { cookie })
  const { id } = acceptedSchema.parse(await readOk(sent))
  return finished(services, new URL(`/api/submissions/${id}`, target).href, MAX_POLLS)
}
