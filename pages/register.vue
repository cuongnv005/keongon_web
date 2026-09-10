<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '~/stores/auth';
import { Flame, Lock, User, Mail, ArrowRight, Eye, EyeOff } from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const config = useRuntimeConfig();

const username = ref('');
const email = ref('');
const password = ref('');
const showPassword = ref(false);
const fullName = ref('');
const errorMsg = ref('');
const loading = ref(false);

async function handleRegister() {
  if (!username.value || !email.value || !password.value) {
    errorMsg.value = 'Vui lòng điền đầy đủ các thông tin bắt buộc!';
    return;
  }

  errorMsg.value = '';
  loading.value = true;

  const res = await authStore.register({
    username: username.value.trim(),
    email: email.value.trim(),
    password: password.value,
    full_name: fullName.value.trim() || undefined,
  });

  loading.value = false;

  if (res.success) {
    await navigateTo('/');
  } else {
    errorMsg.value = res.message || 'Đăng ký không thành công. Tên đăng nhập hoặc email có thể đã tồn tại.';
  }
}

async function handleGoogleCredential(response: any) {
  const idToken = response.credential;
  if (!idToken) return;

  loading.value = true;
  errorMsg.value = '';

  const res = await authStore.loginWithGoogle(idToken);
  loading.value = false;

  if (res.success) {
    if (authStore.isAdmin) {
      await navigateTo('/admin/deals');
    } else {
      await navigateTo('/');
    }
  } else {
    errorMsg.value = res.message || 'Đăng nhập Google thất bại. Vui lòng thử lại!';
  }
}

onMounted(() => {
  // 1. Kiểm tra nếu backend redirect về kèm token
  const token = route.query.token as string;
  const userId = route.query.userId as string;
  const usernameParam = route.query.username as string;
  const roleParam = (route.query.role as string) || 'user';
  const emailParam = (route.query.email as string) || '';

  if (token && userId && usernameParam) {
    try {
      const decodedUsername = decodeURIComponent(usernameParam).replace(/\+/g, ' ');
      authStore.setAuth(token, {
        id: userId,
        username: decodedUsername,
        email: emailParam,
        role: roleParam,
      });
      navigateTo(authStore.isAdmin ? '/admin/deals' : '/');
      return;
    } catch (e) {
      console.error('Lỗi xử lý Google token từ URL:', e);
    }
  }

  // 2. Load Google Identity Services SDK
  if (import.meta.client) {
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    const initGoogle = () => {
      const g = (window as any).google;
      if (g && config.public.googleClientId) {
        g.accounts.id.initialize({
          client_id: config.public.googleClientId,
          callback: handleGoogleCredential,
          auto_select: false,
        });

        const btnEl = document.getElementById('google-btn-container');
        if (btnEl) {
          const parentWidth = btnEl.offsetWidth || btnEl.clientWidth || 340;
          g.accounts.id.renderButton(btnEl, {
            theme: 'outline',
            size: 'large',
            width: Math.max(200, Math.min(380, parentWidth)),
            text: 'signup_with',
            shape: 'rectangular',
            logo_alignment: 'left',
          });
        }
      }
    };

    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogle;
      document.head.appendChild(script);
    } else {
      initGoogle();
    }
  }
});

useHead({
  title: 'Đăng Ký Tài Khoản — KÈO NGON & TechDeal',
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
        <h1 class="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">Tạo Tài Khoản Mới</h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400">
          Dùng chung cho cả hệ sinh thái <strong class="text-orange-600 dark:text-orange-400">TechDeal</strong>
        </p>
      </div>

      <!-- Google Sign-In Button -->
      <div class="space-y-3">
        <div id="google-btn-container" class="w-full flex justify-center min-h-[44px]"></div>

        <!-- Divider -->
        <div class="relative flex items-center justify-center">
          <div class="border-t border-zinc-200 dark:border-zinc-800 w-full"></div>
          <span class="bg-white dark:bg-zinc-900 px-3 text-[11px] font-bold uppercase tracking-wider text-zinc-400 absolute">
            hoặc đăng ký bằng email
          </span>
        </div>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleRegister" class="space-y-4">
        
        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Tên người dùng (Username) *
          </label>
          <div class="relative">
            <input 
              v-model="username"
              type="text"
              placeholder="nhap-username"
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
              required
            />
            <User class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Địa chỉ Email *
          </label>
          <div class="relative">
            <input 
              v-model="email"
              type="email"
              placeholder="email@example.com"
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
              required
            />
            <Mail class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
            Mật khẩu *
          </label>
          <div class="relative">
            <input 
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Ít nhất 6 ký tự"
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-10 pr-10 py-2.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
              required
            />
            <Lock class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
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
          <span v-if="loading">Đang tạo tài khoản...</span>
          <span v-else class="flex items-center gap-1.5">
            <span>Đăng Ký Ngay</span>
            <ArrowRight class="w-4 h-4" />
          </span>
        </button>

      </form>

      <!-- Switch to Login -->
      <div class="text-center text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
        Đã có tài khoản? 
        <NuxtLink to="/login" class="text-orange-500 font-bold hover:underline ml-1">
          Đăng nhập tại đây
        </NuxtLink>
      </div>

    </div>
  </div>
</template>

