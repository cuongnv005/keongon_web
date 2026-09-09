<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { onClickOutside } from '@vueuse/core';
import { useAuthStore } from '~/stores/auth';
import { useTheme } from '~/composables/useTheme';
import { 
  Flame, 
  Search, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  User as UserIcon, 
  LogOut, 
  Sparkles, 
  ShieldCheck, 
  Layers 
} from 'lucide-vue-next';

const authStore = useAuthStore();
const { isDark, toggleTheme } = useTheme();
const searchQuery = ref('');
const isMobileMenuOpen = ref(false);
const isUserMenuOpen = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);
const router = useRouter();

onClickOutside(userMenuRef, () => {
  isUserMenuOpen.value = false;
});

onMounted(() => {
  authStore.initAuth();
});

function handleSearch() {
  if (searchQuery.value.trim()) {
    router.push({ path: '/', query: { q: searchQuery.value.trim() } });
    isMobileMenuOpen.value = false;
  }
}

function handleLogout() {
  authStore.logout();
  isUserMenuOpen.value = false;
  router.push('/');
}
</script>

<template>
  <header class="sticky top-0 z-50 glass border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-4">
        
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2.5 group">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-400 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Flame class="w-6 h-6 animate-pulse" />
          </div>
          <span class="font-extrabold text-xl tracking-tight bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            KÈO NGON
          </span>
        </NuxtLink>

        <!-- Desktop Nav -->
        <nav class="hidden md:flex items-center gap-6 font-medium text-sm">
          <NuxtLink 
            to="/" 
            class="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
            active-class="text-orange-600 dark:text-orange-400 font-bold"
          >
            <Flame class="w-4 h-4 text-orange-500" />
            <span>Săn Deal Hot</span>
          </NuxtLink>

          <NuxtLink 
            to="/soi-gia" 
            class="flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
            active-class="text-orange-600 dark:text-orange-400 font-bold"
          >
            <Sparkles class="w-4 h-4 text-amber-500" />
            <span>Soi Giá Shopee</span>
          </NuxtLink>

          <NuxtLink 
            v-if="authStore.isAdmin"
            to="/admin/deals" 
            class="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 font-bold text-xs hover:bg-orange-200 dark:hover:bg-orange-900 transition-colors border border-orange-200 dark:border-orange-800"
          >
            <ShieldCheck class="w-3.5 h-3.5" />
            <span>Quản Trị Deal</span>
          </NuxtLink>

          <a 
            href="https://techdeal.io.vn" 
            target="_blank" 
            rel="noopener"
            class="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors text-xs"
          >
            <Layers class="w-3.5 h-3.5" />
            <span>TechDeal Blog</span>
          </a>
        </nav>

        <!-- Search Bar (Desktop) -->
        <div class="hidden lg:flex items-center flex-1 max-w-xs relative">
          <form @submit.prevent="handleSearch" class="w-full">
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="Tìm deal phụ kiện, tai nghe, loa..." 
              class="w-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-full pl-9 pr-4 py-1.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
            />
            <Search class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>
        </div>

        <!-- Right Action Items -->
        <div class="flex items-center gap-3">
          <!-- Theme Toggle -->
          <button 
            @click="toggleTheme" 
            class="w-9 h-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            title="Đổi giao diện"
          >
            <Sun v-if="isDark" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4 text-zinc-600" />
          </button>

          <!-- User Menu -->
          <div v-if="authStore.isAuthenticated" ref="userMenuRef" class="relative">
            <button 
              @click="isUserMenuOpen = !isUserMenuOpen"
              class="flex items-center gap-2 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700 cursor-pointer"
            >
              <div class="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-950/80 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800/60 flex items-center justify-center font-bold text-xs overflow-hidden shadow-sm">
                <img 
                  v-if="authStore.user?.avatar_url" 
                  :src="authStore.user.avatar_url" 
                  :alt="authStore.user?.full_name || authStore.user?.username || 'Avatar'" 
                  class="w-full h-full object-cover"
                />
                <span v-else>
                  {{ (authStore.user?.full_name || authStore.user?.username || 'U').charAt(0).toUpperCase() }}
                </span>
              </div>
            </button>

            <!-- Dropdown -->
            <div 
              v-if="isUserMenuOpen"
              class="absolute right-0 mt-2 w-56 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200/90 dark:border-zinc-800 py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150"
            >
              <div class="px-3.5 py-2.5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-950/80 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800/60 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                  <img 
                    v-if="authStore.user?.avatar_url" 
                    :src="authStore.user.avatar_url" 
                    :alt="authStore.user?.full_name || authStore.user?.username || 'Avatar'" 
                    class="w-full h-full object-cover"
                  />
                  <span v-else>
                    {{ (authStore.user?.full_name || authStore.user?.username || 'U').charAt(0).toUpperCase() }}
                  </span>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {{ authStore.user?.full_name || authStore.user?.username || 'Người dùng' }}
                  </p>
                  <p v-if="authStore.user?.full_name && authStore.user?.username" class="text-zinc-400 dark:text-zinc-500 truncate text-[11px]">
                    @{{ authStore.user?.username }}
                  </p>
                  <p v-else-if="authStore.user?.email" class="text-zinc-400 dark:text-zinc-500 truncate text-[11px]">
                    {{ authStore.user?.email }}
                  </p>
                  <span v-if="authStore.isAdmin" class="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 text-[9px] font-extrabold uppercase">
                    {{ authStore.user?.role }}
                  </span>
                </div>
              </div>

              <div class="py-1">
                <NuxtLink 
                  v-if="authStore.isAdmin"
                  to="/admin/deals"
                  @click="isUserMenuOpen = false"
                  class="w-full text-left px-3.5 py-2 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 flex items-center gap-2 font-semibold transition-colors"
                >
                  <ShieldCheck class="w-3.5 h-3.5" />
                  <span>Quản trị deal Shopee</span>
                </NuxtLink>

                <a 
                  :href="authStore.user?.id ? `https://techdeal.io.vn/user/${authStore.user.id}` : 'https://techdeal.io.vn'" 
                  target="_blank" 
                  rel="noopener"
                  class="w-full text-left px-3.5 py-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 flex items-center gap-2 transition-colors"
                >
                  <UserIcon class="w-3.5 h-3.5" />
                  <span>Hồ sơ TechDeal</span>
                </a>

                <button 
                  @click="handleLogout"
                  class="w-full text-left px-3.5 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-2 font-medium cursor-pointer transition-colors"
                >
                  <LogOut class="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Login / Register Buttons -->
          <div v-else class="hidden sm:flex items-center gap-2">
            <NuxtLink 
              to="/login"
              class="px-3.5 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-orange-500 transition-colors"
            >
              Đăng nhập
            </NuxtLink>
            <NuxtLink 
              to="/register"
              class="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-500/20 transition-all hover:shadow"
            >
              Đăng ký
            </NuxtLink>
          </div>

          <!-- Mobile Menu Button -->
          <button 
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            class="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X v-if="isMobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>

      </div>
    </div>

    <!-- Mobile Nav Drawer -->
    <div 
      v-if="isMobileMenuOpen" 
      class="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 pt-3 pb-6 space-y-3"
    >
      <form @submit.prevent="handleSearch" class="relative">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Tìm kiếm deal hot..." 
          class="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg pl-9 pr-4 py-2 text-xs text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
        />
        <Search class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </form>

      <div class="space-y-1 text-sm font-medium">
        <NuxtLink 
          to="/" 
          @click="isMobileMenuOpen = false"
          class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Flame class="w-4 h-4 text-orange-500" />
          <span>Săn Deal Hot</span>
        </NuxtLink>

        <NuxtLink 
          to="/soi-gia" 
          @click="isMobileMenuOpen = false"
          class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Sparkles class="w-4 h-4 text-amber-500" />
          <span>Soi Giá Shopee</span>
        </NuxtLink>

        <a 
          href="https://techdeal.io.vn" 
          target="_blank" 
          rel="noopener"
          class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs"
        >
          <Layers class="w-4 h-4" />
          <span>Trang chủ TechDeal Blog</span>
        </a>
      </div>

      <div v-if="!authStore.isAuthenticated" class="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex gap-2">
        <NuxtLink 
          to="/login"
          @click="isMobileMenuOpen = false"
          class="flex-1 py-2 text-center text-xs font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 rounded-lg"
        >
          Đăng nhập
        </NuxtLink>
        <NuxtLink 
          to="/register"
          @click="isMobileMenuOpen = false"
          class="flex-1 py-2 text-center text-xs font-semibold bg-orange-500 text-white rounded-lg"
        >
          Đăng ký
        </NuxtLink>
      </div>

      <div v-else class="pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
        <div class="flex items-center justify-between gap-3 px-1 py-1">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800 flex items-center justify-center font-bold text-xs overflow-hidden shrink-0">
              <img 
                v-if="authStore.user?.avatar_url" 
                :src="authStore.user.avatar_url" 
                :alt="authStore.user?.full_name || authStore.user?.username || 'Avatar'" 
                class="w-full h-full object-cover"
              />
              <span v-else>
                {{ (authStore.user?.full_name || authStore.user?.username || 'U').charAt(0).toUpperCase() }}
              </span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-bold text-xs text-zinc-900 dark:text-white truncate">
                {{ authStore.user?.full_name || authStore.user?.username }}
              </p>
              <p class="text-[11px] text-zinc-500 truncate">
                {{ authStore.user?.email || ('@' + authStore.user?.username) }}
              </p>
            </div>
          </div>

          <a 
            :href="authStore.user?.id ? `https://techdeal.io.vn/user/${authStore.user.id}` : 'https://techdeal.io.vn'" 
            target="_blank" 
            rel="noopener"
            class="px-2.5 py-1 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 rounded-lg hover:text-orange-500 transition-colors"
          >
            Hồ sơ
          </a>
        </div>

        <button 
          @click="handleLogout"
          class="w-full py-2 px-3 text-center text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut class="w-3.5 h-3.5" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  </header>
</template>
