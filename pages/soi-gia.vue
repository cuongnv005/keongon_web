<script setup lang="ts">
import { ref, nextTick, onBeforeUnmount } from 'vue';
import { 
  Sparkles, 
  Search, 
  ArrowRight, 
  TrendingUp, 
  ExternalLink, 
  Store, 
  Star, 
  Info,
  Copy,
  Check,
  Flame
} from 'lucide-vue-next';
import { Chart, registerables } from 'chart.js';

if (import.meta.client) {
  Chart.register(...registerables);
}

const config = useRuntimeConfig();
const inputLink = ref('');
const loading = ref(false);
const errorMsg = ref('');
const result = ref<any>(null);
const chartCanvasRef = ref<HTMLCanvasElement | null>(null);
const copied = ref(false);
let chartInstance: Chart | null = null;

function formatPrice(val?: number) {
  if (!val && val !== 0) return '0 VNĐ';
  return new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';
}

function copyCleanLink() {
  const linkToCopy = result.value?.clean_product_url || result.value?.productLink || inputLink.value;
  if (!linkToCopy) return;
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(linkToCopy);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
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

  // Lọc chỉ lấy các ngày có giá hợp lệ (> 0), loại bỏ ngày chưa có dữ liệu hoặc giá bằng 0
  const validHistory = (history || []).filter(p => {
    const price = Number(p.price);
    return !isNaN(price) && price > 0 && p.date;
  });

  if (validHistory.length === 0) {
    // Render placeholder chart
    chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['90 ngày trước', '45 ngày trước', 'Gần nhất'],
        datasets: [{
          data: [result.value?.price || 0, result.value?.price || 0, result.value?.price || 0],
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

  // Create gradient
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

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});

async function handleCheckPrice() {
  const url = inputLink.value.trim();
  if (!url) {
    errorMsg.value = 'Vui lòng dán link sản phẩm Shopee!';
    return;
  }

  errorMsg.value = '';
  loading.value = true;
  result.value = null;

  // Frontend helper: bóc tách item_id nếu có thể
  let extractedItemId: string | undefined = undefined;
  const match1 = url.match(/-i\.(\d+)\.(\d+)/);
  if (match1) extractedItemId = match1[2];
  const match2 = url.match(/shopee\.vn\/product\/(\d+)\/(\d+)/);
  if (match2) extractedItemId = match2[2];
  if (/^\d{8,}$/.test(url)) extractedItemId = url;

  try {
    const res = await $fetch<any>(`${config.public.shopeeWorkerUrl}/api/soi-gia`, {
      params: { 
        url,
        link: url,
        item_id: extractedItemId
      }
    });

    if (res.success && (res.data || res.productInfo)) {
      result.value = res.data || {
        ...res.productInfo,
        name: res.productInfo.productName || res.productInfo.name,
        image: res.productInfo.imageUrl || res.productInfo.image,
        price: res.productInfo.price,
        item_id: res.productInfo.itemId,
        shop_id: res.productInfo.shopId,
        shopName: res.productInfo.shopName,
        rating: res.productInfo.rating,
        clean_product_url: res.clean_product_url,
        affiliate_url: res.affiliate_url,
        prices_history: res.prices_history || []
      };

      await nextTick();
      const history = result.value.prices_history || [];
      renderPriceChart(history);
    } else {
      errorMsg.value = res.error || 'Không thể lấy thông tin sản phẩm từ link này.';
    }
  } catch (err: any) {
    errorMsg.value = err.data?.error || err.message || 'Lỗi khi kết nối tới máy chủ soi giá.';
  } finally {
    loading.value = false;
  }
}

useHead({
  title: 'Công Cụ Soi Giá Shopee — Kiểm Tra Giá Thật / Ảo Lịch Sử 90 Ngày',
  meta: [
    { name: 'description', content: 'Dán link sản phẩm Shopee bất kỳ để kiểm tra lịch sử giá 90 ngày, phát hiện shop thổi giá trước ngày sale.' }
  ]
});
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    
    <!-- Header Section -->
    <div class="text-center max-w-2xl mx-auto mb-10">
      <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-orange-600 dark:text-orange-400 font-bold text-xs mb-4">
        <Sparkles class="w-3.5 h-3.5 text-amber-500" />
        <span>Công Cụ Soi Giá Minh Bạch 100%</span>
      </div>
      <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-zinc-900 dark:text-white tracking-tight mb-3">
        Soi Giá Shopee <span class="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">Lịch Sử 90 Ngày</span>
      </h1>
      <p class="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
        Dán link sản phẩm Shopee vào đây để kiểm tra giá niêm yết thật, biểu đồ lịch sử 90 ngày qua và phát hiện shop có thổi giá ảo trước ngày sale hay không.
      </p>
    </div>

    <!-- Input Form Card -->
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-orange-500/5 mb-8">
      <form @submit.prevent="handleCheckPrice" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
            Nhập hoặc Dán Link Sản Phẩm Shopee:
          </label>
          <div class="relative">
            <input 
              v-model="inputLink"
              type="text"
              placeholder="https://shopee.vn/... hoặc https://s.shopee.vn/..."
              class="w-full bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-2xl pl-4 pr-12 py-3.5 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all font-mono"
            />
            <Search class="w-5 h-5 text-zinc-400 absolute right-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div v-if="errorMsg" class="text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
          {{ errorMsg }}
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Đang soi giá & tải biểu đồ 90 ngày...</span>
          <span v-else class="flex items-center gap-2">
            <span>Bắt Đầu Soi Giá Sản Phẩm</span>
            <ArrowRight class="w-4 h-4" />
          </span>
        </button>
      </form>
    </div>

    <!-- Result Dashboard Section -->
    <div v-if="result" class="space-y-6 animate-fade-in">
      
      <!-- Product Card & Quick Details -->
      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-orange-500/5 space-y-6">
        
        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <h2 class="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Sparkles class="w-5 h-5 text-amber-500" />
            <span>Kết Quả Tra Cứu Sản Phẩm</span>
          </h2>
        </div>

        <!-- Product Brief -->
        <div class="flex flex-col sm:flex-row gap-5 items-start">
          <img 
            :src="result.image || result.product_image_url || '/placeholder.svg'" 
            :alt="result.name || result.title"
            class="w-full sm:w-28 h-44 sm:h-28 object-contain sm:object-cover rounded-2xl bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700 shadow-sm"
          />
          <div class="space-y-3 sm:space-y-3.5 flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap text-xs sm:text-sm">
              <span class="inline-flex items-center gap-1.5 font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700">
                <Store class="w-3.5 h-3.5 text-orange-500" />
                <span>{{ result.shopName || result.shop_name || 'Shopee Shop' }}</span>
              </span>
              <span v-if="result.rating" class="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-lg border border-amber-200 dark:border-amber-900/50">
                <Star class="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{{ result.rating }}</span>
              </span>
              <span v-if="result.sales" class="text-zinc-500 dark:text-zinc-400 font-medium">
                Đã bán: <strong class="text-zinc-800 dark:text-zinc-200">{{ new Intl.NumberFormat('vi-VN').format(result.sales) }}</strong>
              </span>
            </div>

            <h3 class="font-bold text-base sm:text-lg text-zinc-900 dark:text-white leading-snug">
              {{ result.name || result.title }}
            </h3>
          </div>
        </div>

        <!-- 4-Box Price Benchmark Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div class="bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/50 rounded-2xl p-3.5 text-center">
            <span class="text-xs text-orange-600 dark:text-orange-400 font-bold block mb-1">Giá Shop Hiện Tại</span>
            <div class="text-base sm:text-lg font-black text-red-600 dark:text-red-400 font-mono">
              {{ formatPrice(result.price || result.deal_price) }}
            </div>
          </div>

          <div class="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl p-3.5 text-center">
            <span class="text-xs text-emerald-600 dark:text-emerald-400 font-bold block mb-1">Đáy 90 Ngày</span>
            <div class="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {{ formatPrice(result.minPrice || result.price) }}
            </div>
          </div>

          <div class="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3.5 text-center">
            <span class="text-xs text-zinc-500 dark:text-zinc-400 font-bold block mb-1">Đỉnh 90 Ngày</span>
            <div class="text-base sm:text-lg font-black text-zinc-800 dark:text-zinc-200 font-mono">
              {{ formatPrice(result.maxPrice || result.price) }}
            </div>
          </div>

          <div class="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl p-3.5 text-center">
            <span class="text-xs text-zinc-500 dark:text-zinc-400 font-bold block mb-1">Trung Bình 90 Ngày</span>
            <div class="text-base sm:text-lg font-black text-zinc-800 dark:text-zinc-200 font-mono">
              {{ formatPrice(result.avgPrice || result.price) }}
            </div>
          </div>
        </div>

        <!-- Assessment Advice -->
        <div class="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-700/80 text-xs sm:text-sm leading-relaxed space-y-1.5">
          <div class="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Info class="w-4 h-4 text-orange-500" />
            <span>Đánh giá từ KÈO NGON:</span>
          </div>
          <p class="text-zinc-600 dark:text-zinc-400">
            {{ result.assessment }}
          </p>
        </div>

      </div>

      <!-- PRICE HISTORY CHART CONTAINER -->
      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-orange-500/5 space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
              <TrendingUp class="w-5 h-5 text-orange-500" />
              <span>Lịch Sử Giá Niêm Yết 90 Ngày</span>
            </h3>
            <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Theo dõi biến động giá để xem Shop có nâng giá ảo trước khi tung voucher không
            </p>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800/50">
              {{ result.prices_history?.length || 0 }} điểm dữ liệu
            </span>
          </div>
        </div>

        <!-- Chart Canvas -->
        <div class="h-64 sm:h-72 w-full relative pt-2">
          <canvas ref="chartCanvasRef"></canvas>
        </div>
      </div>

      <!-- ACTION BUTTONS -->
      <div class="flex flex-col sm:flex-row gap-3">
        <button
          @click="copyCleanLink"
          class="flex-1 py-3.5 px-5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Check v-if="copied" class="w-4 h-4 text-emerald-500" />
          <Copy v-else class="w-4 h-4 text-zinc-500" />
          <span>{{ copied ? 'Đã Copy Link Sạch!' : 'Copy Link Gốc Sản Phẩm' }}</span>
        </button>

        <a 
          :href="result.affiliate_url || result.affiliateUrl || result.clean_product_url || inputLink"
          target="_blank"
          rel="noopener nofollow"
          class="flex-[2] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2"
        >
          <Flame class="w-4 h-4" />
          <span>Mở Sản Phẩm Tại Shopee Để Mua</span>
          <ExternalLink class="w-4 h-4" />
        </a>
      </div>

    </div>

  </div>
</template>
