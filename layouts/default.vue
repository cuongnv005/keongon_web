<script setup lang="ts">
import Header from '~/components/Header.vue';
import Footer from '~/components/Footer.vue';
</script>

<template>
  <div class="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#0c0c0e] text-zinc-800 dark:text-zinc-100 font-sans transition-colors duration-200">
    <Header />
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
  </div>
</template>
