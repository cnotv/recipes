import { ref } from 'vue'

// Shared by the header, which holds the box, and the home page, which lists the matches.
const searchText = ref('')
const searchOpen = ref(false)

export const useRecipeSearch = () => {
  const openSearch = () => {
    searchOpen.value = true
  }
  const closeSearch = () => {
    searchOpen.value = false
    searchText.value = ''
  }
  return { searchText, searchOpen, openSearch, closeSearch }
}
