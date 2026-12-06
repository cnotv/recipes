import { backfillTranslations } from '../server/backfill-translations.ts'
import { loadConfig } from '../server/config.ts'
import { openDatabase } from '../server/database.ts'
import { createOpenRouterCall } from '../server/openrouter.ts'
import { OPENROUTER_MODEL_SETTING, readSetting } from '../server/settings.ts'

const config = loadConfig(process.env)
if (config.openRouterApiKey === undefined) {
  console.error('OPENROUTER_API_KEY is not set, so nothing can be translated.')
  process.exit(1)
}

const database = openDatabase(config.databasePath)
const callModel = createOpenRouterCall({
  apiKey: config.openRouterApiKey,
  model: () => readSetting(database, OPENROUTER_MODEL_SETTING) ?? config.openRouterModel,
})
const { translated, failed } = await backfillTranslations(database, callModel)
console.log(`Completed the languages of ${translated.length} recipes.`)
failed.forEach(({ slug, reason }) => console.error(`${slug}: ${reason}`))
process.exit(failed.length === 0 ? 0 : 1)
