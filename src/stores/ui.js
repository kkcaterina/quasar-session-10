import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { Dark } from 'quasar'

export const useUiStore = defineStore('ui', () => {
  const themeMode = useLocalStorage('theme-mode', 'auto')
  const isDark = ref(false)

  function applyTheme() {
    const mode = themeMode.value
    if (mode === 'dark') {
      Dark.set(true)
      isDark.value = true
    } else if (mode === 'light') {
      Dark.set(false)
      isDark.value = false
    } else {
      Dark.set('auto')
      isDark.value = Dark.isActive
    }
  }

  function setThemeMode(mode) {
    if (!['auto', 'light', 'dark'].includes(mode)) return
    themeMode.value = mode
    applyTheme()
  }

  return { themeMode, isDark, applyTheme, setThemeMode }
})