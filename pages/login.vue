<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '~/stores/auth';
import { Flame, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();

const username = ref('');
const password = ref('');
const showPassword = ref(false);
const errorMsg = ref('');
const loading = ref(false);

async function handleLogin() {
  if (!username.value || !password.value) {
    errorMsg.value = 'Vui lòng nhập đầy đủ tên đăng nhập / email và mật khẩu!';
    return;
  }

  errorMsg.value = '';
  loading.value = true;

  const res = await authStore.login(username.value.trim(), password.value);
  loading.value = false;

  if (res.success) {
    if (authStore.isAdmin) {
      await navigateTo('/admin/deals');
    } else {
      await navigateTo('/');
    }
  } else {
    errorMsg.value = res.message || 'Đăng nhập không thành công. Vui lòng kiểm tra lại tài khoản!';
  }
}

useHead({
  title: 'Đăng Nhập Tài Khoản — KÈO NGON & TechDeal',
});
</script>

<template>
  <div class="min-h-[75vh] flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl shadow-orange-500/5 space-y-6">
      
      <!-- Brand & Header -->
      <div class="text-center space-y-2">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-400 flex items-center justify-center text-white mx-auto shadow-md shadow-orange-500/20">
          <Flame class="w-7 h-7" />
        </div>
        <h1 class="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">Đăng Nhập</h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400">
          Sử dụng chung tài khoản với hệ thống <strong class="text-orange-600 dark:text-orange-400">TechDeal.io.vn</strong>
        </p>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleLogin" class="space-y-4">
        
        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Email hoặc Tên đăng nhập
          </label>
          <div class="relative">
            <input 
              v-model="username"
              type="text"
              placeholder="nhap-email@example.com"
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
              required
            />
            <User class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Mật khẩu
          </label>
          <div class="relative">
            <input 
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••"
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
              required
            />
            <Lock class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              tabindex="-1"
            >
              <EyeOff v-if="showPassword" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div v-if="errorMsg" class="text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
          {{ errorMsg }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <span v-if="loading">Đang đăng nhập...</span>
          <span v-else class="flex items-center gap-1.5">
            <span>Đăng Nhập</span>
            <ArrowRight class="w-4 h-4" />
          </span>
        </button>

      </form>

      <!-- Switch to Register -->
      <div class="text-center text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        Chưa có tài khoản? 
        <NuxtLink to="/register" class="text-orange-500 font-bold hover:underline ml-1">
          Đăng ký tài khoản mới
        </NuxtLink>
      </div>

    </div>
  </div>
</template>
