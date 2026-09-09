import { ref } from 'vue';

const isDark = ref(false);

export function useTheme() {
  function initTheme() {
    if (import.meta.client) {
      const savedTheme = localStorage.getItem('keongon_theme');
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        isDark.value = true;
        document.documentElement.classList.add('dark');
      } else {
        isDark.value = false;
        document.documentElement.classList.remove('dark');
      }
    }
  }

  function toggleTheme() {
    isDark.value = !isDark.value;
    if (import.meta.client) {
      if (isDark.value) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('keongon_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('keongon_theme', 'light');
      }
    }
  }

  return {
    isDark,
    initTheme,
    toggleTheme,
  };
}
