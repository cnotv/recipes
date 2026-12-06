import { existsSync, readdirSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { sendLocalRecipe } from './local-import.ts'
import { createApp } from './app.ts'
import { ADMIN_TOKEN, createSubmissionTestApp, recipePage, send, signIn, submit, testMedia } from './submission-test-support.ts'
import { createTestDatabase, testConfig } from './test-support.ts'
import { countRecipes } from './recipes.ts'
import { createJobQueue } from './submission-services.ts'

const SOUP_URL = 'https://recipes-source.example/tomato-soup'
const COVER_URL = 'https://recipes-source.example/soup.jpg'
const SERVER = 'http://localhost:4330'
const pageWithCover = recipePage().replace('"recipeCuisine"', `"image":"${COVER_URL}","recipeCuisine"`)

const suggestionsSchema = z.array(z.object({ id: z.string(), url: z.string(), reason: z.string() }))
const pendingSchema = z.array(z.object({ id: z.string(), url: z.string() }))

const listOf = async <Value>(app: Parameters<typeof send>[0], path: string, schema: z.ZodType<Value>) =>
  schema.parse(await (await send(app, 'GET', path, undefined, await signIn(app))).json())

const blocked = async () => {
  const test = createSubmissionTestApp()
  await submit(test.app, SOUP_URL)
  await test.queue.idle()
  return test
}

const jpeg = () => sharp({ create: { width: 20, height: 20, channels: 3, background: '#c00' } }).jpeg().toBuffer()

type App = Parameters<typeof send>[0]
const localImport = async (app: App, token = ADMIN_TOKEN, server = SERVER, replace = false) =>
  sendLocalRecipe(
    { url: SOUP_URL, server, token, replace },
    {
      fetchPage: async (url) => ({ finalUrl: url, body: pageWithCover }),
      fetchImage: async () => jpeg(),
      request: async (url, init) => app.request(url, { ...init, headers: { ...init.headers, host: 'localhost:4330' } }),
      wait: async () => undefined,
    },
  )

describe('blocked suggestions', () => {
  it('keeps a link that could not be imported for the admin', async () => {
    const { app } = await blocked()
    const [item] = await listOf(app, '/api/admin/suggestions', suggestionsSchema)
    expect(item.url).toBe(SOUP_URL)
    expect(item.reason).toBe('The page could not be fetched')
  })

  it('needs a session to list suggestions or import a page', async () => {
    const { app } = createSubmissionTestApp()
    expect((await send(app, 'GET', '/api/admin/suggestions')).status).toBe(401)
    expect((await send(app, 'POST', '/api/admin/imports', { url: SOUP_URL, html: pageWithCover })).status).toBe(401)
  })

  it('lets the admin dismiss a suggestion but not approve it', async () => {
    const { app } = await blocked()
    const cookie = await signIn(app)
    const [item] = await listOf(app, '/api/admin/suggestions', suggestionsSchema)
    expect((await send(app, 'POST', `/api/admin/submissions/${item.id}/approve`, {}, cookie)).status).toBe(409)
    expect((await send(app, 'POST', `/api/admin/submissions/${item.id}/reject`, {}, cookie)).status).toBe(200)
    expect(await listOf(app, '/api/admin/suggestions', suggestionsSchema)).toEqual([])
    expect((await submit(app, SOUP_URL)).status).toBe(409)
  })
})

describe('importing from the owner machine', () => {
  it('turns a blocked suggestion into a pending recipe with its cover stored', async () => {
    const media = testMedia()
    const database = createTestDatabase()
    const queue = createJobQueue()
    const app = createApp(database, { ...testConfig, adminToken: ADMIN_TOKEN }, {
      fetchPage: async () => {
        throw new Error('refused')
      },
      media,
      callModel: undefined,
      listModels: async () => [],
      queue,
      now: () => new Date(),
      lookup: async () => [{ address: '93.184.216.34', family: 4 }],
    })
    await submit(app, SOUP_URL)
    await queue.idle()
    expect(await localImport(app)).toEqual({ status: 'pending' })
    expect(await listOf(app, '/api/admin/suggestions', suggestionsSchema)).toEqual([])
    expect(await listOf(app, '/api/admin/submissions', pendingSchema)).toHaveLength(1)
    expect(existsSync(media.directory) && readdirSync(media.directory)).toHaveLength(2)
  })

  it('reports a recipe that is already there', async () => {
    const { app } = createSubmissionTestApp()
    await localImport(app)
    await expect(localImport(app)).rejects.toThrow('already submitted')
  })

  it('replaces the recipe of a link already there when asked to', async () => {
    const { app, database } = createSubmissionTestApp()
    await localImport(app)
    const before = countRecipes(database)
    expect(await localImport(app, ADMIN_TOKEN, SERVER, true)).toEqual({ status: 'pending' })
    expect(await listOf(app, '/api/admin/submissions', pendingSchema)).toHaveLength(1)
    expect(countRecipes(database)).toBe(before)
  })

  it('reports a wrong token', async () => {
    const { app } = createSubmissionTestApp()
    await expect(localImport(app, 'wrong')).rejects.toThrow('Wrong token')
  })

  it('never sends the token over plain http to another machine', async () => {
    const { app } = createSubmissionTestApp()
    await expect(localImport(app, ADMIN_TOKEN, 'http://recipes.example')).rejects.toThrow('https')
  })
})
