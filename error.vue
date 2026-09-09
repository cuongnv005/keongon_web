<script setup lang="ts">
import type { NuxtError } from '#app';
import { Flame, Home, ArrowLeft } from 'lucide-vue-next';

const props = defineProps<{
  error: NuxtError;
}>();

const handleError = () => clearError({ redirect: '/' });
</script>

<template>
  <div class="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 text-center">
    <div class="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl shadow-orange-500/5 space-y-6">
      
      <div class="w-16 h-16 rounded-3xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-400 flex items-center justify-center text-white mx-auto shadow-lg shadow-orange-500/25">
        <Flame class="w-9 h-9" />
      </div>

      <div class="space-y-2">
        <div class="inline-block px-3 py-1 bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 font-extrabold text-xs rounded-full">
          MÃ LỖI: {{ error?.statusCode || 404 }}
        </div>
        <h1 class="text-2xl font-black text-zinc-900 dark:text-white">
          {{ error?.statusCode === 404 ? 'Không tìm thấy trang này' : 'Đã có lỗi xảy ra' }}
        </h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
          {{ error?.message || 'Trang bạn đang truy cập không tồn tại hoặc đã được chuyển sang địa chỉ khác.' }}
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          @click="handleError"
          class="flex-1 py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Home class="w-4 h-4" />
          <span>Về Trang Chủ</span>
        </button>
      </div>

    </div>
  </div>
</template>
