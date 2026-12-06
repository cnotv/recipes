import { ref, watch } from 'vue'

const CUISINES_STORAGE_KEY = 'preferred-cuisines'

const readSavedCuisines = (): string[] => {
  if (typeof window === 'undefined') return []
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(CUISINES_STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((name): name is string => typeof name === 'string') : []
  } catch {
    return []
  }
}

const selectedCuisines = ref<string[]>(readSavedCuisines())

watch(selectedCuisines, (cuisines) => {
  if (typeof window !== 'undefined') localStorage.setItem(CUISINES_STORAGE_KEY, JSON.stringify(cuisines))
})

/** The cuisines the reader filtered by last time; empty means all. */
export const useCuisinePreference = () => ({ selectedCuisines })
