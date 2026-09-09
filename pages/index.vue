<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DealCard from '~/components/DealCard.vue';
import { 
  Sparkles, 
  SlidersHorizontal, 
  Search, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Zap 
} from 'lucide-vue-next';

const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();

// State
const selectedCategory = ref((route.query.category as string) || 'all');
const selectedSort = ref((route.query.sort as string) || 'newest');
const selectedPriceRange = ref((route.query.price_range as string) || 'all');
const searchQuery = ref((route.query.q as string) || '');
const currentPage = ref(parseInt((route.query.page as string) || '1', 10));

const categories = [
  { slug: 'all', name: 'Tất Cả Deal', icon: '🔥' },
  { slug: 'phu-kien-cong-nghe', name: 'Phụ Kiện & Cáp', icon: '🔌' },
  { slug: 'audio', name: 'Tai Nghe & Âm Thanh', icon: '🎧' },
  { slug: 'pc-laptop', name: 'Góc Setup & PC', icon: '💻' },
  { slug: 'smart-home', name: 'Smart Home', icon: '🏠' },
  { slug: 'gaming', name: 'Gaming Hub', icon: '🎮' },
  { slug: 'thoi-trang-lifestyle', name: 'Thời Trang & Đời Sống', icon: '👕' },
];

const priceRanges = [
  { id: 'all', label: 'Tất cả giá' },
  { id: 'under_50k', label: '< 50K', min: 0, max: 50000 },
  { id: '50k_200k', label: '50K - 200K', min: 50000, max: 200000 },
  { id: '200k_500k', label: '200K - 500K', min: 200000, max: 500000 },
  { id: 'over_500k', label: '> 500K', min: 500000, max: undefined },
];

// Fetch Deals
const { data, pending, refresh } = await useAsyncData(
  'shopee-deals-list',
  () => {
    let minPrice: number | undefined;
    let maxPrice: number | undefined;
    
    const matchedRange = priceRanges.find(p => p.id === selectedPriceRange.value);
    if (matchedRange && matchedRange.id !== 'all') {
      minPrice = matchedRange.min;
      maxPrice = matchedRange.max;
    }

    return $fetch<{ success: boolean; data: { items: any[]; pagination: { page: number; limit: number; total: number; total_pages: number } } }>(
      `${config.public.apiUrl}/shopee-deals`,
      {
        params: {
          page: currentPage.value,
          limit: 12,
          category: selectedCategory.value !== 'all' ? selectedCategory.value : undefined,
          sort: selectedSort.value,
          min_price: minPrice,
          max_price: maxPrice,
          search: searchQuery.value || undefined,
        }
      }
    );
  },
  { watch: [selectedCategory, selectedSort, selectedPriceRange, currentPage, searchQuery] }
);

const deals = computed(() => data.value?.data?.items || []);
const pagination = computed(() => data.value?.data?.pagination || { page: 1, total_pages: 1, total: 0 });

watch(() => route.query.page, (newPage) => {
  if (newPage) {
    currentPage.value = parseInt(newPage as string, 10) || 1;
  }
});

const displayedPages = computed(() => {
  const total = pagination.value.total_pages;
  const current = currentPage.value;
  if (total <= 6) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, '...', total];
  }
  if (current >= total - 2) {
    return [1, '...', total - 3, total - 2, total - 1, total];
  }
  return [1, '...', current - 1, current, current + 1, '...', total];
});

function updateFilters() {
  router.push({
    path: '/',
    query: {
      ...(selectedCategory.value !== 'all' ? { category: selectedCategory.value } : {}),
      ...(selectedSort.value !== 'newest' ? { sort: selectedSort.value } : {}),
      ...(selectedPriceRange.value !== 'all' ? { price_range: selectedPriceRange.value } : {}),
      ...(searchQuery.value ? { q: searchQuery.value } : {}),
      ...(currentPage.value > 1 ? { page: currentPage.value } : {}),
    }
  });
}

function selectCategory(slug: string) {
  selectedCategory.value = slug;
  currentPage.value = 1;
  updateFilters();
}

function selectPrice(rangeId: string) {
  selectedPriceRange.value = rangeId;
  currentPage.value = 1;
  updateFilters();
}

function selectSort(sortKey: string) {
  selectedSort.value = sortKey;
  currentPage.value = 1;
  updateFilters();
}

function goToPage(p: number | string) {
  if (typeof p !== 'number') return;
  if (p >= 1 && p <= pagination.value.total_pages) {
    currentPage.value = p;
    updateFilters();
    window.scrollTo({ top: 400, behavior: 'smooth' });
  }
}

useHead({
  title: 'KÈO NGON — Săn Deal Shopee Giá Thực Tế Có Bill Sale',
  meta: [
    { name: 'description', content: 'Tổng hợp deal Shopee giá sau áp mã siêu rẻ, được kiểm duyệt bằng chứng bill mua hàng thực tế và soi giá lịch sử 30 ngày.' }
  ]
});
</script>

<template>
  <div>
    <!-- Hero Banner Section -->
    <section class="relative overflow-hidden bg-gradient-to-b from-orange-500/10 via-amber-500/5 to-transparent pt-10 pb-12 border-b border-zinc-200/60 dark:border-zinc-800/60">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        
        <!-- Pill Tag -->
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/80 text-orange-700 dark:text-orange-400 font-bold text-xs mb-4 shadow-sm">
          <Zap class="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
          <span>Deal Thật — Giá Sau Mã — Xác minh tin cậy</span>
        </div>

        <!-- Headline -->
        <h1 class="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-900 dark:text-white max-w-3xl mx-auto leading-tight mb-8">
          Săn Kèo Shopee <span class="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">Cực Rẻ</span> <br />
          Không Lo Thổi Giá
        </h1>

        <!-- Quick Features Bar -->
        <div class="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
          <div class="flex items-center gap-1.5">
            <ShieldCheck class="w-4 h-4 text-emerald-500" />
            <span>Xác minh độ tin cậy</span>
          </div>
          <div class="flex items-center gap-1.5">
            <Sparkles class="w-4 h-4 text-amber-500" />
            <span>Soi Lịch Sử Giá 30 Ngày</span>
          </div>
        </div>

      </div>
    </section>

    <!-- Controls Container (Categories & Filters) -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      
      <!-- Category Tabs (Horizontal Scrollable) -->
      <div class="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        <button
          v-for="cat in categories"
          :key="cat.slug"
          @click="selectCategory(cat.slug)"
          :class="[
            'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer',
            selectedCategory === cat.slug
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/20'
              : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-orange-300 dark:hover:border-zinc-700'
          ]"
        >
          <span>{{ cat.icon }}</span>
          <span>{{ cat.name }}</span>
        </button>
      </div>

      <!-- Filters & Sorting Bar -->
      <div class="bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 mb-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        <!-- Price Range Filter Pills -->
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1 flex items-center gap-1">
            <SlidersHorizontal class="w-3.5 h-3.5" />
            <span>Mức giá:</span>
          </span>
          <button
            v-for="p in priceRanges"
            :key="p.id"
            @click="selectPrice(p.id)"
            :class="[
              'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              selectedPriceRange === p.id
                ? 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-800'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            ]"
          >
            {{ p.label }}
          </button>
        </div>

        <!-- Sort Selection -->
        <div class="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
          <span class="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
            <ArrowUpDown class="w-3.5 h-3.5" />
            <span>Sắp xếp:</span>
          </span>
          <select
            v-model="selectedSort"
            @change="selectSort(selectedSort)"
            class="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none focus:border-orange-500"
          >
            <option value="newest">🔥 Mới Nhất</option>
            <option value="discount">⚡ Giảm Giá Sâu Nhất</option>
            <option value="price_asc">💵 Giá Thấp Đến Cao</option>
            <option value="price_desc">💎 Giá Cao Đến Thấp</option>
            <option value="popular">⭐ Phổ Biến Nhất</option>
          </select>
        </div>

      </div>

      <!-- Active Search Notice -->
      <div v-if="searchQuery" class="mb-6 flex items-center justify-between bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/50 rounded-xl px-4 py-2 text-xs">
        <span class="text-zinc-700 dark:text-zinc-300">
          Kết quả tìm kiếm cho: <strong class="text-orange-600 dark:text-orange-400">"{{ searchQuery }}"</strong>
        </span>
        <button 
          @click="searchQuery = ''; updateFilters();"
          class="text-orange-600 dark:text-orange-400 font-bold hover:underline"
        >
          Xóa tìm kiếm
        </button>
      </div>

    </div>

    <!-- Deals Container (Compact 4-column grid) -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">

      <!-- Deal Grid -->
      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
        <div v-for="i in 12" :key="i" class="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 animate-pulse space-y-4">
          <div class="aspect-square bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div>
          <div class="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4"></div>
          <div class="h-6 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2"></div>
        </div>
      </div>

      <div v-else-if="deals.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
        <DealCard 
          v-for="deal in deals" 
          :key="deal.id" 
          :deal="deal" 
        />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-16 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 max-w-md mx-auto">
        <div class="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-500 flex items-center justify-center mx-auto mb-4 text-2xl">
          🔍
        </div>
        <h3 class="font-bold text-lg text-zinc-900 dark:text-zinc-100 mb-2">Không tìm thấy deal phù hợp</h3>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
          Thử thay đổi bộ lọc giá, chọn danh mục khác hoặc dán link vào công cụ Soi Giá để kiểm tra nhé!
        </p>
        <button 
          @click="selectedCategory = 'all'; selectedPriceRange = 'all'; searchQuery = ''; updateFilters();"
          class="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 transition-all"
        >
          Xem tất cả deal
        </button>
      </div>

      <!-- Pagination Controls -->
      <div v-if="pagination.total_pages > 1" class="mt-12 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <!-- Previous Page Button -->
        <button 
          @click="goToPage(currentPage - 1)"
          :disabled="currentPage <= 1"
          class="p-2 sm:px-3 sm:py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-orange-500 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
          title="Trang trước"
        >
          <ChevronLeft class="w-4 h-4" />
          <span class="hidden sm:inline">Trước</span>
        </button>

        <!-- Numbered Page Buttons -->
        <template v-for="(p, idx) in displayedPages" :key="idx">
          <span 
            v-if="p === '...'" 
            class="px-2 py-1.5 text-xs text-zinc-400 font-bold"
          >
            ...
          </span>
          <button
            v-else
            @click="goToPage(p)"
            :class="[
              'min-w-[36px] h-9 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center',
              currentPage === p
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
                : 'border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-orange-400 hover:text-orange-500 dark:hover:border-zinc-700'
            ]"
          >
            {{ p }}
          </button>
        </template>

        <!-- Next Page Button -->
        <button 
          @click="goToPage(currentPage + 1)"
          :disabled="currentPage >= pagination.total_pages"
          class="p-2 sm:px-3 sm:py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-orange-500 transition-colors flex items-center gap-1 text-xs font-semibold cursor-pointer"
          title="Trang sau"
        >
          <span class="hidden sm:inline">Sau</span>
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>

    </div>
  </div>
</template>
