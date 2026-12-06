import type { ImageFetcher, PageFetcher, SubmissionStatus } from './submission-types.ts'

export type LocalImport = { url: string; server: string; token: string; replace?: boolean }

export type LocalImportServices = {
  fetchPage: PageFetcher
  fetchImage: ImageFetcher
  request: (url: string, init: { method: string; headers: Record<string, string>; body?: string }) => Promise<Response>
  wait: () => Promise<void>
}

export type LocalImportOutcome = { status: SubmissionStatus; reason?: string }
