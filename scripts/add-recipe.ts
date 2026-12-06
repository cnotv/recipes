import { setTimeout } from 'node:timers/promises'
import { sendLocalRecipe } from '../server/local-import.ts'
import { createImageFetcher, createPageFetcher } from '../server/safe-fetch.ts'
import { userMessage } from '../server/user-error.ts'

const POLL_INTERVAL_MS = 2000

const replace = process.argv.includes('--replace')
const url = process.argv.slice(2).find((argument) => !argument.startsWith('--'))
const server = process.env.RECIPES_SERVER_URL ?? 'http://localhost:4330'
const token = process.env.RECIPES_ADMIN_TOKEN

if (url === undefined || !token) {
  console.error('Usage: RECIPES_ADMIN_TOKEN=... [RECIPES_SERVER_URL=https://...] pnpm add-recipe [--replace] <recipe link>')
  process.exit(1)
}

try {
  const outcome = await sendLocalRecipe(
    { url, server, token, replace },
    { fetchPage: createPageFetcher(), fetchImage: createImageFetcher(), request: fetch, wait: () => setTimeout(POLL_INTERVAL_MS) },
  )
  if (outcome.status === 'failed') throw new Error(outcome.reason)
  console.log(outcome.status === 'pending' ? `Waiting for approval at ${new URL('/admin', server).href}` : `Still ${outcome.status}`)
} catch (error) {
  console.error(userMessage(error, error instanceof Error ? error.message : 'The import failed'))
  process.exit(1)
}
