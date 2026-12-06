<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import UiBadge from '../ui/UiBadge.vue'
import UiButton from '../ui/UiButton.vue'
import UiEmptyState from '../ui/UiEmptyState.vue'
import UiInput from '../ui/UiInput.vue'
import UiSelect from '../ui/UiSelect.vue'
import UiTabs from '../ui/UiTabs.vue'
import {
  decideSubmission,
  fetchAdminModels,
  fetchAdminSession,
  fetchAdminSettings,
  fetchPendingSubmissions,
  fetchSuggestions,
  saveAdminModel,
  signInAsAdmin,
  signOutAdmin,
} from '../lib/submissionApi'
import type { ModelOption, PendingSubmission, Suggestion } from '../types/submission'

const { t } = useI18n()

type Phase = 'loading' | 'disabled' | 'signin' | 'list'

const LANGUAGE_LABELS: Record<string, string> = { en: 'English', de: 'Deutsch', jp: '日本語', th: 'ภาษาไทย', it: 'Italiano' }

const phase = ref<Phase>('loading')
const token = ref('')
const signInError = ref<string | undefined>()
const submissions = ref<PendingSubmission[]>([])
const suggestions = ref<Suggestion[]>([])
const chosenLanguage = ref<Record<string, string>>({})
const notice = ref<string | undefined>()
const catalogue = ref<ModelOption[]>([])
const savedModel = ref('')
const chosenModel = ref('')
const openRouterConfigured = ref(true)
const settingsNotice = ref<string | undefined>()

const modelChoices = computed(() => {
  const options = catalogue.value.map((model) => ({ value: model.id, label: `${model.name} (${model.id})` }))
  return savedModel.value !== '' && !options.some((option) => option.value === savedModel.value)
    ? [{ value: savedModel.value, label: savedModel.value }, ...options]
    : options
})

const languagesOf = (submission: PendingSubmission): string[] => Object.keys(submission.recipe.languages)
const tabsOf = (submission: PendingSubmission) =>
  languagesOf(submission).map((language) => ({ value: language, label: LANGUAGE_LABELS[language] ?? language }))
const titleOf = (submission: PendingSubmission): string => Object.values(submission.recipe.languages)[0]?.title ?? submission.url

const loadList = async (): Promise<void> => {
  const list = await fetchPendingSubmissions()
  if (list === undefined) {
    phase.value = 'signin'
    return
  }
  submissions.value = list
  chosenLanguage.value = Object.fromEntries(list.map((item) => [item.id, languagesOf(item)[0] ?? 'en']))
  suggestions.value = await fetchSuggestions()
  phase.value = 'list'
}

const loadSettings = async (): Promise<void> => {
  const settings = await fetchAdminSettings()
  if (settings === undefined) return
  savedModel.value = settings.model
  chosenModel.value = settings.model
  openRouterConfigured.value = settings.openRouterConfigured
  catalogue.value = await fetchAdminModels()
}

const saveModel = async (): Promise<void> => {
  const failure = await saveAdminModel(chosenModel.value)
  settingsNotice.value = failure ?? t('adminModelSaved')
  if (failure === undefined) savedModel.value = chosenModel.value
}

const signIn = async (): Promise<void> => {
  signInError.value = await signInAsAdmin(token.value)
  token.value = ''
  if (signInError.value === undefined) await Promise.all([loadList(), loadSettings()])
}

const signOut = async (): Promise<void> => {
  await signOutAdmin()
  submissions.value = []
  suggestions.value = []
  settingsNotice.value = undefined
  phase.value = 'signin'
}

const decide = async (submission: PendingSubmission, decision: 'approve' | 'reject'): Promise<void> => {
  const failure = await decideSubmission(submission.id, decision)
  notice.value = failure ?? t(decision === 'approve' ? 'adminApproved' : 'adminRejected', { title: titleOf(submission) })
  if (failure === undefined) submissions.value = submissions.value.filter((item) => item.id !== submission.id)
}

// A visitor wrote the link and the command is pasted into a shell, so it must not close the quotes.
const commandFor = (suggestion: Suggestion): string => `pnpm add-recipe '${suggestion.url.split("'").join('%27')}'`

const dismiss = async (suggestion: Suggestion): Promise<void> => {
  const failure = await decideSubmission(suggestion.id, 'reject')
  notice.value = failure ?? t('adminRejected', { title: suggestion.url })
  if (failure === undefined) suggestions.value = suggestions.value.filter((item) => item.id !== suggestion.id)
}

onMounted(async () => {
  const session = await fetchAdminSession()
  if (!session.enabled) phase.value = 'disabled'
  else if (session.signedIn) await Promise.all([loadList(), loadSettings()])
  else phase.value = 'signin'
})
</script>

<template>
  <div class="admin-view">
    <h1 class="admin-view__title">{{ t('adminTitle') }}</h1>

    <p v-if="phase === 'loading'" role="status">{{ t('adminLoading') }}</p>

    <UiEmptyState
      v-else-if="phase === 'disabled'"
      icon="info"
      :title="t('adminOffTitle')"
      :description="t('adminOffDescription')"
    />

    <form v-else-if="phase === 'signin'" class="admin-view__signin" novalidate @submit.prevent="signIn">
      <UiInput v-model="token" type="password" :label="t('adminTokenLabel')" :error="signInError" />
      <UiButton type="submit" :disabled="token === ''">{{ t('adminSignIn') }}</UiButton>
    </form>

    <template v-else>
      <div class="admin-view__bar">
        <p v-if="notice" role="status">{{ notice }}</p>
        <UiButton variant="ghost" size="sm" @click="signOut">{{ t('adminSignOut') }}</UiButton>
      </div>

      <section v-if="savedModel !== ''" class="admin-view__settings">
        <h2 class="admin-view__settings-title">{{ t('adminModelTitle') }}</h2>
        <p class="admin-view__hint">{{ t('adminModelDescription') }}</p>
        <p v-if="!openRouterConfigured" class="admin-view__hint">{{ t('adminModelNoKey') }}</p>
        <UiSelect v-model="chosenModel" :label="t('adminModelLabel')" :options="modelChoices" />
        <div class="admin-view__actions">
          <UiButton :disabled="chosenModel === '' || chosenModel === savedModel" @click="saveModel">
            {{ t('adminModelSave') }}
          </UiButton>
          <p v-if="settingsNotice" role="status" class="admin-view__hint">{{ settingsNotice }}</p>
        </div>
      </section>

      <UiEmptyState v-if="submissions.length === 0" icon="check" :title="t('adminEmptyTitle')" />

      <article v-for="submission in submissions" :key="submission.id" class="admin-view__item">
        <header class="admin-view__header">
          <h2 class="admin-view__name">{{ titleOf(submission) }}</h2>
          <UiBadge v-if="!submission.translated" tone="highlight">{{ t('adminNotTranslated') }}</UiBadge>
          <UiBadge>{{ submission.recipe.difficulty }}</UiBadge>
        </header>
        <p class="admin-view__source">
          {{ t('adminSource') }}:
          <a :href="submission.url" target="_blank" rel="noopener noreferrer">{{ submission.url }}</a>
        </p>

        <UiTabs v-model="chosenLanguage[submission.id]" :items="tabsOf(submission)">
          <template v-for="language in languagesOf(submission)" :key="language" #[language]>
            <p v-if="submission.recipe.languages[language].description">{{ submission.recipe.languages[language].description }}</p>
            <h3 class="admin-view__section">{{ t('ingredients') }}</h3>
            <ul>
              <li v-for="(ingredient, index) in submission.recipe.languages[language].ingredients" :key="index">{{ ingredient }}</li>
            </ul>
            <h3 class="admin-view__section">{{ t('steps') }}</h3>
            <ol>
              <li v-for="(step, index) in submission.recipe.languages[language].steps" :key="index">{{ step.content }}</li>
            </ol>
          </template>
        </UiTabs>

        <div class="admin-view__actions">
          <UiButton @click="decide(submission, 'approve')">{{ t('adminApprove') }}</UiButton>
          <UiButton variant="danger" @click="decide(submission, 'reject')">{{ t('adminReject') }}</UiButton>
        </div>
      </article>

      <section v-if="suggestions.length > 0" class="admin-view__suggestions">
        <h2 class="admin-view__settings-title">{{ t('adminSuggestionsTitle') }}</h2>
        <p class="admin-view__hint">{{ t('adminSuggestionsHint') }}</p>
        <article v-for="suggestion in suggestions" :key="suggestion.id" class="admin-view__item">
          <a class="admin-view__source" :href="suggestion.url" target="_blank" rel="noopener noreferrer">{{ suggestion.url }}</a>
          <p class="admin-view__hint">{{ suggestion.reason }}</p>
          <code class="admin-view__command">{{ commandFor(suggestion) }}</code>
          <div class="admin-view__actions">
            <UiButton variant="danger" @click="dismiss(suggestion)">{{ t('adminDismiss') }}</UiButton>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>

<style scoped>
.admin-view {
  display: grid;
  gap: var(--space-6);
  max-width: 48rem;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
}

.admin-view__title {
  font: 700 var(--font-size-2xl, 1.75rem) / var(--font-line-snug) var(--font-family-display, var(--font-family-body));
}

.admin-view__signin {
  display: grid;
  gap: var(--space-4);
  justify-items: start;
}

.admin-view__bar,
.admin-view__header,
.admin-view__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.admin-view__bar {
  justify-content: space-between;
}

.admin-view__command {
  overflow-wrap: anywhere;
  user-select: all;
}

.admin-view__suggestions,
.admin-view__settings {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: var(--size-border) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.admin-view__suggestions {
  padding: 0;
  border: 0;
  background: none;
}

.admin-view__settings-title {
  font: 700 var(--font-size-lg, 1.25rem) / var(--font-line-snug) var(--font-family-body);
}

.admin-view__hint {
  color: var(--color-text-secondary);
  font: 400 var(--font-size-sm) / var(--font-line-snug) var(--font-family-body);
}

.admin-view__item {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  border: var(--size-border) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  background: var(--color-bg-surface);
}

.admin-view__name {
  font: 700 var(--font-size-lg, 1.25rem) / var(--font-line-snug) var(--font-family-body);
}

.admin-view__source {
  overflow-wrap: anywhere;
  color: var(--color-text-secondary);
}

.admin-view__section {
  margin-top: var(--space-3);
  font: 700 var(--font-size-md) / var(--font-line-snug) var(--font-family-body);
}

.admin-view ul,
.admin-view ol {
  padding-left: var(--space-5);
}
</style>
