<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import DealCard from '~/components/DealCard.vue';
import { 
  Flame, 
  Star, 
  Receipt, 
  Copy, 
  Check, 
  ArrowUpRight, 
  ShieldCheck, 
  Store, 
  MapPin, 
  Clock, 
  Eye, 
  Sparkles, 
  TrendingUp, 
  Info, 
  ZoomIn, 
  X 
} from 'lucide-vue-next';
import { Chart, registerables } from 'chart.js';

if (import.meta.client) {
  Chart.register(...registerables);
}

const route = useRoute();
const config = useRuntimeConfig();
const id = route.params.id as string;

const isEvidenceModalOpen = ref(false);

function openEvidenceModal() {
  isEvidenceModalOpen.value = true;
  if (import.meta.client) {
    document.body.style.overflow = 'hidden';
  }
}

function closeEvidenceModal() {
  isEvidenceModalOpen.value = false;
  if (import.meta.client) {
    document.body.style.overflow = '';
  }
}

const categoryMap: Record<string, string> = {
  'phu-kien-cong-nghe': 'Phụ Kiện & Cáp',
  'audio': 'Tai Nghe & Âm Thanh',
  'pc-laptop': 'Góc Setup & PC',
  'smart-home': 'Smart Home',
  'gaming': 'Gaming Hub',
  'thoi-trang-lifestyle': 'Thời Trang & Đời Sống',
};

function getCategoryName(slug?: string) {
  if (!slug) return 'Danh mục';
  return categoryMap[slug] || slug;
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isEvidenceModalOpen.value) {
    closeEvidenceModal();
  }
}

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('keydown', handleKeyDown);
  }
});

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', handleKeyDown);
    document.body.style.overflow = '';
  }
});

const copiedVoucher = ref(false);
const copiedUrl = ref(false);
const chartCanvasRef = ref<HTMLCanvasElement | null>(null);
const priceHistoryLoading = ref(false);
const priceHistoryData = ref<any>(null);
let chartInstance: Chart | null = null;

function copyDealUrl() {
  if (import.meta.client && deal.value) {
    const slug = deal.value.item_id || deal.value.id;
    const url = `${window.location.origin}/${slug}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        copiedUrl.value = true;
        setTimeout(() => {
          copiedUrl.value = false;
        }, 2000);
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      copiedUrl.value = true;
      setTimeout(() => {
        copiedUrl.value = false;
      }, 2000);
    }
  }
}

const { data, pending, error } = await useAsyncData(`shopee-deal-direct-${id}`, () =>
  $fetch<{ success: boolean; data: { deal: any; related: any[] } }>(
    `${config.public.apiUrl}/shopee-deals/${id}`
  )
);

const deal = computed(() => data.value?.data?.deal);
const relatedDeals = computed(() => data.value?.data?.related || []);

function formatPrice(val?: number) {
  if (!val && val !== 0) return '0 VNĐ';
  return new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';
}

function formatDate(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const discountPercent = computed(() => {
  if (!deal.value || !deal.value.original_price || deal.value.original_price <= deal.value.deal_price) return 0;
  return Math.round(((deal.value.original_price - deal.value.deal_price) / deal.value.original_price) * 100);
});

const savingsAmount = computed(() => {
  if (!deal.value || !deal.value.original_price || deal.value.original_price <= deal.value.deal_price) return 0;
  return deal.value.original_price - deal.value.deal_price;
});

const now = ref(Date.now());
let timerInterval: ReturnType<typeof setInterval> | null = null;

const targetExpiresTime = computed(() => {
  if (deal.value?.expires_at) {
    const t = new Date(deal.value.expires_at).getTime();
    if (!isNaN(t)) return t;
  }
  const baseTime = deal.value?.published_at 
    ? new Date(deal.value.published_at).getTime() 
    : (deal.value?.created_at ? new Date(deal.value.created_at).getTime() : 0);
  if (baseTime > 0) {
    return baseTime + 24 * 3600 * 1000;
  }
  return 0;
});

const isExpired = computed(() => {
  if (deal.value?.status === 'EXPIRED') return true;
  if (!targetExpiresTime.value) return false;
  return now.value >= targetExpiresTime.value;
});

const remainingTime = computed(() => {
  if (!targetExpiresTime.value) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 };
  }
  const diffMs = Math.max(0, targetExpiresTime.value - now.value);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalSeconds };
});

function copyVoucherCode(code: string) {
  if (typeof navigator !== 'undefined') {
    navigator.clipboard.writeText(code);
    copiedVoucher.value = true;
    setTimeout(() => {
      copiedVoucher.value = false;
    }, 2500);
  }
}

async function handleAffiliateClick() {
  if (deal.value?.id) {
    try {
      $fetch(`${config.public.apiUrl}/shopee-deals/${deal.value.id}/click`, { method: 'POST' });
    } catch (e) {}
  }
}

function renderPriceChart(history: Array<{ date: string; price: string | number }>) {
  if (!import.meta.client || !chartCanvasRef.value) return;

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const ctx = chartCanvasRef.value.getContext('2d');
  if (!ctx) return;

  const currentOriginalPrice = deal.value?.original_price || deal.value?.deal_price || 0;

  // Lọc chỉ lấy các ngày có giá hợp lệ (> 0), loại bỏ ngày chưa có dữ liệu hoặc giá bằng 0
  const validHistory = (history || []).filter(p => {
    const price = Number(p.price);
    return !isNaN(price) && price > 0 && p.date;
  });

  if (validHistory.length === 0) {
    chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['90 ngày trước', '45 ngày trước', 'Gần nhất'],
        datasets: [{
          data: [currentOriginalPrice, currentOriginalPrice, currentOriginalPrice],
          borderColor: '#94a3b8',
          borderDash: [5, 5],
          backgroundColor: 'transparent',
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { grid: { color: 'rgba(148, 163, 184, 0.1)' } }
        }
      }
    });
    return;
  }

  const sortedHistory = [...validHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const labels = sortedHistory.map(p => {
    const parts = p.date.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : p.date;
  });
  const dataPoints = sortedHistory.map(p => Number(p.price));

  const gradient = ctx.createLinearGradient(0, 0, 0, 260);
  gradient.addColorStop(0, 'rgba(249, 115, 22, 0.28)');
  gradient.addColorStop(1, 'rgba(249, 115, 22, 0.01)');

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Giá niêm yết của Shop',
        data: dataPoints,
        borderColor: '#f97316',
        backgroundColor: gradient,
        borderWidth: 2.5,
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#f97316',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 1.5,
        pointRadius: dataPoints.length > 20 ? 2 : 4,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#ea580c',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(24, 24, 27, 0.95)',
          titleColor: '#f4f4f5',
          bodyColor: '#fb923c',
          borderColor: 'rgba(249, 115, 22, 0.3)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 12,
          callbacks: {
            title: (items) => {
              if (items[0]) {
                const idx = items[0].dataIndex;
                return `Ngày: ${sortedHistory[idx]?.date || items[0].label}`;
              }
              return '';
            },
            label: (ctx) => ` Giá niêm yết: ${new Intl.NumberFormat('vi-VN').format(ctx.parsed.y)} VNĐ`
          }
        }
      },
      scales: {
        x: {
          grid: { 
            color: 'rgba(161, 161, 170, 0.12)' 
          },
          ticks: { 
            color: '#71717a', 
            maxTicksLimit: 7, 
            font: { size: 10, weight: 600 } 
          }
        },
        y: {
          grid: { 
            color: 'rgba(161, 161, 170, 0.12)' 
          },
          ticks: { 
            color: '#71717a', 
            font: { size: 10, weight: 600 }, 
            callback: (val) => {
              const n = Number(val);
              return n >= 1000 ? (n / 1000) + 'k' : n;
            }
          }
        }
      }
    }
  });
}

async function loadPriceHistory() {
  if (!deal.value) return;
  const itemId = deal.value.item_id;
  const shopId = deal.value.shop_id;
  if (!itemId && !shopId && !deal.value.affiliate_url) return;

  priceHistoryLoading.value = true;
  try {
    const res = await $fetch<any>(`${config.public.shopeeWorkerUrl}/api/soi-gia`, {
      params: {
        item_id: itemId || undefined,
        shop_id: shopId || undefined,
        url: deal.value.affiliate_url || undefined
      }
    });

    if (res.success && (res.data || res.productInfo)) {
      priceHistoryData.value = res.data || {
        ...res.productInfo,
        prices_history: res.prices_history || []
      };
      await nextTick();
      renderPriceChart(priceHistoryData.value.prices_history || []);
    }
  } catch (err) {
    console.warn('Could not fetch price history:', err);
  } finally {
    priceHistoryLoading.value = false;
  }
}

onMounted(async () => {
  timerInterval = setInterval(() => {
    now.value = Date.now();
  }, 1000);

  // Nếu deal đã có sẵn prices_history từ D1 (api.techdeal.io.vn), vẽ biểu đồ ngay tức thì
  if (deal.value?.prices_history && Array.isArray(deal.value.prices_history) && deal.value.prices_history.length > 0) {
    await nextTick();
    renderPriceChart(deal.value.prices_history);
  } else {
    // Fallback cho deal cũ chưa lưu prices_history trong DB D1
    loadPriceHistory();
  }
});

onBeforeUnmount(() => {
  if (timerInterval) clearInterval(timerInterval);
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});

useHead({
  title: computed(() => deal.value ? `${deal.value.title} — Giá Săn ${formatPrice(deal.value.deal_price)}` : 'Chi tiết deal Shopee'),
  meta: [
    { name: 'description', content: computed(() => deal.value ? `Săn deal ${deal.value.title} giá chỉ ${formatPrice(deal.value.deal_price)} (tiết kiệm ${formatPrice(savingsAmount.value)}). Có bill chứng minh và hướng dẫn áp mã.` : '') }
  ]
});
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    
    <!-- Loading skeleton -->
    <div v-if="pending" class="animate-pulse space-y-6">
      <div class="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/4"></div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div class="lg:col-span-5 aspect-square bg-zinc-200 dark:bg-zinc-800 rounded-3xl"></div>
        <div class="lg:col-span-7 space-y-4">
          <div class="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4"></div>
          <div class="h-20 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        </div>
      </div>
    </div>

    <!-- Error / Not found -->
    <div v-else-if="!deal || error" class="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 max-w-lg mx-auto">
      <div class="text-4xl mb-3">⚠️</div>
      <h2 class="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Deal không tồn tại hoặc đã hết hạn</h2>
      <p class="text-xs text-zinc-500 mb-6">Mã giảm giá có thể đã hết lượt hoặc deal đã được gỡ xuống.</p>
      <NuxtLink to="/" class="px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-500/20">
        Khám phá các deal khác
      </NuxtLink>
    </div>

    <!-- Main Detail Content -->
    <div v-else>
      
      <!-- Breadcrumb Bar + Copy Shortlink -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
        <nav class="flex items-center gap-1.5 sm:gap-2 text-xs text-zinc-500 overflow-hidden whitespace-nowrap">
          <NuxtLink to="/" class="hover:text-orange-500 shrink-0 whitespace-nowrap font-medium">Trang chủ</NuxtLink>
          <span class="shrink-0 text-zinc-400">/</span>
          <NuxtLink :to="`/?category=${deal.category_slug}`" class="hover:text-orange-500 shrink-0 whitespace-nowrap font-medium">
            {{ getCategoryName(deal.category_slug) }}
          </NuxtLink>
          <span class="shrink-0 text-zinc-400">/</span>
          <span class="text-zinc-800 dark:text-zinc-200 truncate font-semibold min-w-0 max-w-[200px] sm:max-w-xs">{{ deal.title }}</span>
        </nav>

        <button
          @click="copyDealUrl"
          class="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400 text-zinc-700 dark:text-zinc-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer shrink-0"
          title="Sao chép link rút gọn để chia sẻ"
        >
          <Check v-if="copiedUrl" class="w-3.5 h-3.5 text-emerald-500" />
          <Copy v-else class="w-3.5 h-3.5 text-orange-500" />
          <span>{{ copiedUrl ? 'Đã sao chép link rút gọn!' : 'Sao chép link deal' }}</span>
        </button>
      </div>

      <!-- Top Section: Dual-Image Left + Info Right -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
        
        <!-- Left: Product Image -->
        <div class="lg:col-span-5 space-y-3">
          <div :class="[
            'relative aspect-square w-full bg-white dark:bg-zinc-900 rounded-3xl border overflow-hidden shadow-sm flex items-center justify-center p-4 transition-all',
            isExpired 
              ? 'border-zinc-300 dark:border-zinc-800 grayscale contrast-90 opacity-85' 
              : 'border-zinc-200 dark:border-zinc-800'
          ]">
            <img 
              :src="deal.product_image_url || '/placeholder.svg'" 
              :alt="deal.title"
              :class="['w-full h-full object-contain rounded-2xl transition-all duration-500', isExpired ? 'grayscale' : '']"
            />

            <!-- Expired Badge or Discount Overlay Badge -->
            <div 
              v-if="isExpired"
              class="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-zinc-800/90 text-zinc-300 font-extrabold text-xs shadow-lg flex items-center gap-1.5 backdrop-blur-sm"
            >
              <Clock class="w-4 h-4 text-zinc-400" />
              <span>ĐÃ HẾT HẠN</span>
            </div>
            <div 
              v-else-if="discountPercent > 0"
              class="absolute top-4 left-4 px-3 py-1 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 text-white font-extrabold text-xs shadow-lg flex items-center gap-1.5"
            >
              <Flame class="w-4 h-4 animate-bounce" />
              <span>GIẢM {{ discountPercent }}%</span>
            </div>
          </div>
        </div>

        <!-- Right: Deal Info & Actions -->
        <div class="lg:col-span-7 space-y-6">
          
          <!-- Shop & Meta info -->
          <div class="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <div class="flex items-center gap-1.5 font-bold text-zinc-800 dark:text-zinc-200">
              <Store class="w-4 h-4 text-orange-500" />
              <span>{{ deal.shop_name || 'Gian hàng Shopee Mall' }}</span>
            </div>

            <div v-if="deal.shop_location" class="flex items-center gap-1">
              <MapPin class="w-3.5 h-3.5 text-zinc-400" />
              <span>{{ deal.shop_location }}</span>
            </div>

            <div class="flex items-center gap-1 text-amber-500 font-bold ml-auto" :class="{ 'opacity-70': isExpired }">
              <Star class="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{{ deal.rating_star || '5.0' }}</span>
              <span class="text-zinc-400 font-normal">({{ deal.historical_sold }} đã bán)</span>
            </div>
          </div>

          <!-- Title -->
          <h1 :class="[
            'text-xl sm:text-2xl md:text-3xl font-black leading-snug transition-colors',
            isExpired ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-900 dark:text-white'
          ]">
            {{ deal.title }}
          </h1>

          <!-- Expiration Countdown Pill -->
          <div 
            v-if="isExpired" 
            class="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 font-bold text-xs"
          >
            <Clock class="w-4 h-4 text-zinc-500" />
            <span class="tracking-wide">⚠️ DEAL ĐÃ KẾT THÚC HOẶC HẾT HẠN ÁP MÃ</span>
          </div>

          <div 
            v-else-if="targetExpiresTime > 0" 
            class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-red-500/10 via-orange-500/10 to-amber-500/10 border border-red-500/30 shadow-sm"
          >
            <div class="flex items-center gap-2">
              <span class="relative flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <span class="text-xs font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400">
                Ưu Đãi Kết Thúc Sau:
              </span>
            </div>

            <div class="flex items-center gap-1 font-mono font-black text-sm tracking-wider text-red-600 dark:text-red-400">
              <span v-if="remainingTime.days > 0" class="px-2 py-0.5 rounded-lg bg-red-500/15 border border-red-500/20 text-xs sm:text-sm font-bold">{{ remainingTime.days }} ngày</span>
              <span class="px-2 py-0.5 rounded-lg bg-red-500/15 border border-red-500/20">{{ String(remainingTime.hours).padStart(2, '0') }}</span>
              <span>:</span>
              <span class="px-2 py-0.5 rounded-lg bg-red-500/15 border border-red-500/20">{{ String(remainingTime.minutes).padStart(2, '0') }}</span>
              <span>:</span>
              <span class="px-2 py-0.5 rounded-lg bg-red-500/15 border border-red-500/20">{{ String(remainingTime.seconds).padStart(2, '0') }}</span>
            </div>
          </div>

          <!-- Transparent Pricing Block -->
          <div :class="[
            'border rounded-3xl p-6 space-y-4 transition-all',
            isExpired 
              ? 'bg-zinc-100/80 dark:bg-zinc-900/60 border-zinc-300 dark:border-zinc-800' 
              : 'bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent border-orange-200 dark:border-orange-900/50'
          ]">
            
            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
              <div>
                <div :class="[
                  'text-xs font-bold uppercase tracking-wider flex items-center gap-1',
                  isExpired ? 'text-zinc-400' : 'text-orange-600 dark:text-orange-400'
                ]">
                  <Clock v-if="isExpired" class="w-4 h-4 text-zinc-400" />
                  <Flame v-else class="w-4 h-4" />
                  <span>{{ isExpired ? 'Giá Lúc Có Ưu Đãi (Đã Hết Hạn):' : 'Giá Săn Sale (Sau Khi Áp Mã):' }}</span>
                </div>
                <div :class="[
                  'text-3xl sm:text-4xl font-black tracking-tight mt-1',
                  isExpired ? 'text-zinc-500 dark:text-zinc-400 line-through' : 'text-red-600 dark:text-red-400'
                ]">
                  {{ formatPrice(deal.deal_price) }}
                </div>
              </div>

              <div class="text-left sm:text-right space-y-1.5 sm:self-center">
                <div class="text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
                  Giá shop ngày thường: <span class="line-through font-bold text-zinc-700 dark:text-zinc-300">{{ formatPrice(deal.original_price) }}</span>
                </div>
                <div v-if="savingsAmount > 0" :class="['text-sm sm:text-base font-bold', isExpired ? 'text-zinc-400' : 'text-emerald-600 dark:text-emerald-400']">
                  Tiết kiệm được: <span :class="['font-extrabold text-base sm:text-lg', isExpired ? 'text-zinc-400 line-through' : 'text-emerald-600 dark:text-emerald-400']">{{ formatPrice(savingsAmount) }}</span>
                </div>
              </div>
            </div>

            <!-- Reference 30 Days Price Bar (if available) -->
            <div v-if="deal.avg_price_30d" class="pt-4 border-t border-zinc-200/60 dark:border-zinc-800 text-xs">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-zinc-500 mb-1">
                <span>Giá TB 30 ngày qua: <strong class="text-zinc-800 dark:text-zinc-200">{{ formatPrice(deal.avg_price_30d) }}</strong></span>
                <span class="text-emerald-600 dark:text-emerald-400 font-bold">✓ Đã kiểm tra độ tin cậy</span>
              </div>
            </div>

          </div>

          <!-- Voucher Guide & Voucher Code Box -->
          <div v-if="deal.voucher_code || deal.voucher_guide" class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 space-y-3.5 shadow-sm">
            <h3 class="font-bold text-sm sm:text-base text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
              <Sparkles class="w-4 h-4 text-amber-500" />
              <span>Mẹo Săn Sale & Áp Mã Giảm Giá:</span>
            </h3>

            <!-- Guide Text -->
            <div v-if="deal.voucher_guide" class="bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-700/60 p-3 sm:p-3.5 rounded-xl">
              <p class="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
                {{ deal.voucher_guide }}
              </p>
            </div>

            <!-- 1-Click Copy Voucher Button -->
            <div v-if="deal.voucher_code" class="flex items-center gap-3 bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/60 rounded-xl p-3">
              <div class="flex-1 font-mono font-bold text-base text-orange-600 dark:text-orange-400 tracking-wider">
                {{ deal.voucher_code }}
              </div>
              <button
                @click="copyVoucherCode(deal.voucher_code)"
                class="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Check v-if="copiedVoucher" class="w-4 h-4" />
                <Copy v-else class="w-4 h-4" />
                <span>{{ copiedVoucher ? 'Đã Copy Mã!' : 'Copy Mã' }}</span>
              </button>
            </div>
          </div>

          <!-- Admin Note (if any) -->
          <div v-if="deal.admin_note" class="text-xs text-zinc-500 dark:text-zinc-400 italic bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800">
            💬 <strong>Nhận xét từ Admin:</strong> {{ deal.admin_note }}
          </div>

          <!-- Big Main CTA Button: Buy on Shopee -->
          <div class="pt-2">
            <a
              :href="deal.affiliate_url"
              target="_blank"
              rel="noopener nofollow"
              @click="handleAffiliateClick"
              :class="[
                'w-full py-4 px-6 rounded-2xl text-white font-black text-base sm:text-lg shadow-xl transition-all flex items-center justify-between gap-3',
                isExpired 
                  ? 'bg-zinc-600 hover:bg-zinc-700 shadow-zinc-600/20' 
                  : 'bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-[1.01]'
              ]"
            >
              <span v-if="isExpired" class="text-left">
                XEM SẢN PHẨM TẠI SHOPEE <br class="sm:hidden" />
                <span>(ĐÃ HẾT HẠN)</span>
              </span>
              <span v-else class="text-left">
                MUA NGAY TẠI SHOPEE <br class="sm:hidden" />
                <span>(GIÁ {{ formatPrice(deal.deal_price) }})</span>
              </span>
              <div class="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <ArrowUpRight class="w-5 h-5 text-white" />
              </div>
            </a>

          </div>

          <!-- Meta Footnote -->
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <div class="flex items-center gap-2">
              <div class="flex items-center gap-1">
                <Clock class="w-3.5 h-3.5 text-zinc-400" />
                <span>Cập nhật: {{ formatDate(deal.published_at) }}</span>
              </div>
              
              <!-- Small Copy Shortlink Button -->
              <button
                @click="copyDealUrl"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 text-zinc-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 text-[10px] font-semibold transition-all cursor-pointer shadow-2xs"
                title="Sao chép link rút gọn deal"
              >
                <Check v-if="copiedUrl" class="w-3 h-3 text-emerald-500" />
                <Copy v-else class="w-3 h-3 text-orange-500" />
                <span>{{ copiedUrl ? 'Đã chép' : 'Sao chép' }}</span>
              </button>
            </div>

            <div class="flex items-center gap-1">
              <Eye class="w-3.5 h-3.5" />
              <span>{{ deal.view_count || 1 }} lượt xem</span>
            </div>
          </div>

        </div>

      </div>

      <!-- Section: Ảnh Minh Chứng Săn Sale -->
      <section v-if="deal.evidence_image_url" class="mb-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <Receipt class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                Ảnh Minh Chứng Săn Deal
              </h3>
            </div>
          </div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold self-start sm:self-auto">
            <ShieldCheck class="w-4 h-4" />
            <span>Đã xác thực</span>
          </div>
        </div>

        <div 
          @click="openEvidenceModal"
          class="relative group cursor-pointer flex justify-center bg-transparent sm:bg-zinc-50 dark:sm:bg-zinc-950/60 rounded-2xl p-0 sm:p-6 border-0 sm:border border-zinc-100 dark:border-zinc-800/80 overflow-hidden"
          title="Bấm để phóng to ảnh minh chứng"
        >
          <img 
            :src="deal.evidence_image_url" 
            alt="Ảnh minh chứng bill săn sale" 
            class="max-h-[600px] w-full sm:w-auto max-w-full rounded-2xl object-contain shadow-md border border-zinc-200/60 dark:border-zinc-800 group-hover:scale-[1.01] transition-transform duration-300"
          />

          <!-- Desktop Hover Overlay -->
          <div class="hidden sm:flex absolute inset-0 bg-black/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-200 items-center justify-center gap-2 rounded-2xl">
            <div class="px-4 py-2.5 rounded-xl bg-black/80 backdrop-blur-md text-white font-bold text-xs flex items-center gap-2 shadow-2xl border border-white/20 scale-95 group-hover:scale-100 transition-transform">
              <ZoomIn class="w-4 h-4 text-orange-400" />
              <span>Bấm để phóng to ảnh</span>
            </div>
          </div>

          <!-- Mobile Floating Zoom Button (Always visible on mobile top-right) -->
          <button
            type="button"
            @click.stop="openEvidenceModal"
            class="sm:hidden absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1.5 shadow-xl border border-white/20 active:scale-95 cursor-pointer"
            aria-label="Phóng to ảnh minh chứng"
          >
            <ZoomIn class="w-3.5 h-3.5 text-orange-400" />
            <span>Phóng to</span>
          </button>
        </div>
      </section>

      <!-- Section: Lịch Sử Giá Niêm Yết 90 Ngày -->
      <section class="mb-12 space-y-6">
        <!-- STATS & INSIGHTS CARD -->
        <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center font-bold">
                <TrendingUp class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                  Lịch Sử Giá Niêm Yết 90 Ngày
                </h3>
              </div>
            </div>

            <div v-if="priceHistoryData?.prices_history" class="flex items-center gap-2">
              <span class="text-xs font-bold font-mono px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800/50">
                {{ priceHistoryData.prices_history.length }} điểm dữ liệu
              </span>
            </div>
          </div>

          <!-- 4 Stats Grid -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div class="bg-orange-50/60 dark:bg-orange-950/30 border border-orange-200/80 dark:border-orange-900/40 rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-orange-600 dark:text-orange-400 font-bold block mb-1">Giá Shop Hiện Tại</span>
              <div class="text-base sm:text-lg font-black text-red-600 dark:text-red-400 font-mono">
                {{ formatPrice(priceHistoryData?.price || deal.original_price || deal.deal_price) }}
              </div>
            </div>

            <div class="bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/40 rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold block mb-1">Đáy 90 Ngày</span>
              <div class="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                {{ formatPrice(priceHistoryData?.minPrice || deal.deal_price || deal.original_price) }}
              </div>
            </div>

            <div class="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-zinc-500 dark:text-zinc-400 font-bold block mb-1">Đỉnh 90 Ngày</span>
              <div class="text-base sm:text-lg font-black text-zinc-800 dark:text-zinc-200 font-mono">
                {{ formatPrice(priceHistoryData?.maxPrice || deal.original_price || deal.deal_price) }}
              </div>
            </div>

            <div class="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3.5 text-center">
              <span class="text-[11px] text-zinc-500 dark:text-zinc-400 font-bold block mb-1">Trung Bình 90 Ngày</span>
              <div class="text-base sm:text-lg font-black text-zinc-800 dark:text-zinc-200 font-mono">
                {{ formatPrice(priceHistoryData?.avgPrice || deal.avg_price_30d || deal.original_price) }}
              </div>
            </div>
          </div>

          <!-- Assessment Advice (if available) -->
          <div v-if="priceHistoryData?.assessment" class="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/80 text-xs leading-relaxed space-y-1.5">
            <div class="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Info class="w-4 h-4 text-orange-500" />
              <span>Đánh giá từ KÈO NGON:</span>
            </div>
            <p class="text-zinc-600 dark:text-zinc-400">
              {{ priceHistoryData.assessment }}
            </p>
          </div>

          <!-- Chart Canvas -->
          <div class="pt-2">
            <div class="h-64 sm:h-72 w-full relative">
              <canvas ref="chartCanvasRef"></canvas>
            </div>
          </div>
        </div>
      </section>

      <!-- Bottom Related Deals -->
      <section v-if="relatedDeals.length > 0" class="pt-12 border-t border-zinc-200 dark:border-zinc-800">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg sm:text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <Flame class="w-5 h-5 text-orange-500" />
            <span>Kèo Ngon Cùng Danh Mục</span>
          </h2>
          <NuxtLink :to="`/?category=${deal.category_slug}`" class="text-xs font-bold text-orange-500 hover:underline">
            Xem thêm →
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
          <DealCard 
            v-for="rel in relatedDeals" 
            :key="rel.id" 
            :deal="rel" 
          />
        </div>
      </section>

    </div>

    <!-- Evidence Image Lightbox Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div 
          v-if="isEvidenceModalOpen" 
          class="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          @click.self="closeEvidenceModal"
        >
          <!-- Close Button -->
          <button 
            @click="closeEvidenceModal" 
            class="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-white flex items-center justify-center transition-transform hover:scale-110 active:scale-95 border border-zinc-700/60 shadow-xl cursor-pointer z-10"
            title="Đóng (Esc)"
          >
            <X class="w-6 h-6" />
          </button>

          <!-- Lightbox Content Container -->
          <div class="relative max-w-5xl max-h-[90vh] flex flex-col items-center justify-center">
            <img 
              :src="deal.evidence_image_url" 
              alt="Ảnh minh chứng bill săn sale phóng to" 
              class="max-h-[85vh] max-w-full w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
              @click.stop
            />
            <p class="text-xs text-zinc-400 mt-3 font-medium text-center hidden sm:block">
              Nhấn phím <kbd class="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px]">Esc</kbd> hoặc bấm ra ngoài để đóng
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>
