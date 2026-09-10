<script setup lang="ts">
import { computed } from 'vue';
import { Flame, Star, ArrowUpRight, Sparkles, Clock } from 'lucide-vue-next';

interface Deal {
  id: string;
  item_id: string;
  title: string;
  category_slug: string;
  product_image_url: string;
  evidence_image_url?: string;
  deal_price: number;
  original_price: number;
  avg_price_30d?: number;
  rating_star: number;
  historical_sold: number;
  shop_name: string;
  shop_location?: string;
  voucher_code?: string;
  voucher_guide?: string;
  affiliate_url: string;
  view_count?: number;
  click_count?: number;
  is_featured?: number;
  status?: string;
  expires_at?: string;
  published_at?: string;
}

const props = defineProps<{
  deal: Deal;
}>();

function formatPrice(val?: number) {
  if (!val && val !== 0) return '0 VNĐ';
  return new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';
}

function formatSold(val?: number) {
  if (!val) return '0';
  if (val >= 1000) {
    return (val / 1000).toFixed(1).replace('.0', '') + 'k';
  }
  return String(val);
}

const isExpired = computed(() => {
  if (props.deal.status === 'EXPIRED') return true;
  if (props.deal.expires_at) {
    const t = new Date(props.deal.expires_at).getTime();
    if (!isNaN(t) && t <= Date.now()) return true;
  }
  return false;
});

const discountPercent = computed(() => {
  if (!props.deal.original_price || props.deal.original_price <= props.deal.deal_price) return 0;
  return Math.round(((props.deal.original_price - props.deal.deal_price) / props.deal.original_price) * 100);
});

const config = useRuntimeConfig();

async function handleAffiliateClick() {
  try {
    $fetch(`${config.public.apiUrl}/shopee-deals/${props.deal.id}/click`, { method: 'POST' });
  } catch (e) {}
}
</script>

<template>
  <div class="group relative bg-white dark:bg-zinc-900/90 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 hover:border-orange-500/50 dark:hover:border-orange-500/50 shadow-sm hover:shadow-xl hover:shadow-orange-500/10 transition-all duration-300 flex flex-col overflow-hidden">
    
    <!-- Top Image Container -->
    <div class="relative aspect-square w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
      <NuxtLink :to="`/deals/${deal.id}`" class="block w-full h-full">
        <img 
          :src="deal.product_image_url || '/placeholder.svg'" 
          :alt="deal.title"
          loading="lazy"
          :class="[
            'w-full h-full object-cover transition-all duration-500 ease-out',
            isExpired 
              ? 'grayscale contrast-90 group-hover:scale-105' 
              : 'group-hover:scale-105'
          ]"
        />
      </NuxtLink>

      <!-- Expired Badge or Discount Badge -->
      <div 
        v-if="isExpired"
        class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-red-600 text-white font-extrabold text-xs shadow-md shadow-red-500/20 flex items-center gap-1"
      >
        <Clock class="w-3.5 h-3.5" />
        <span>HẾT HẠN</span>
      </div>
      <div 
        v-else-if="discountPercent > 0"
        class="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-gradient-to-r from-orange-600 to-red-600 text-white font-extrabold text-xs shadow-md shadow-red-500/20 flex items-center gap-1"
      >
        <Flame class="w-3.5 h-3.5 animate-bounce" />
        <span>-{{ discountPercent }}%</span>
      </div>

      <!-- Featured Pill (Only if not expired) -->
      <div 
        v-if="!isExpired && deal.is_featured"
        class="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-amber-500 text-zinc-950 font-extrabold text-xs flex items-center gap-1 shadow-sm"
      >
        <Sparkles class="w-3.5 h-3.5" />
        <span>HOT DEAL</span>
      </div>
    </div>

    <!-- Body Content -->
    <div class="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
      
      <div>
        <!-- Shop Info & Rating -->
        <div class="flex items-center justify-between text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 mb-2">
          <span :class="['truncate max-w-[150px] font-medium', isExpired ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-700 dark:text-zinc-300']">
            {{ deal.shop_name || 'Shopee Mall' }}
          </span>
          <div class="flex items-center gap-1 text-amber-500 font-semibold shrink-0" :class="{ 'opacity-60': isExpired }">
            <Star class="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{{ deal.rating_star || '5.0' }}</span>
            <span class="text-zinc-400 font-normal">({{ formatSold(deal.historical_sold) }})</span>
          </div>
        </div>

        <!-- Title -->
        <NuxtLink :to="`/deals/${deal.id}`" class="block">
          <h3 :class="[
            'font-bold text-sm line-clamp-2 leading-snug transition-colors',
            isExpired 
              ? 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-600 dark:group-hover:text-zinc-300' 
              : 'text-zinc-800 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400'
          ]">
            {{ deal.title }}
          </h3>
        </NuxtLink>

        <!-- Voucher Code Pill (if any) -->
        <div v-if="deal.voucher_code" class="mt-2">
          <span :class="[
            'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border truncate max-w-full',
            isExpired
              ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 border-zinc-200 dark:border-zinc-700 line-through'
              : 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-900/50'
          ]">
            🏷️ Mã: {{ deal.voucher_code }}
          </span>
        </div>
      </div>

      <!-- Pricing & Actions -->
      <div class="pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
        <div class="flex items-baseline justify-between gap-2 mb-2.5">
          <div>
            <div :class="['text-[10px] uppercase font-bold', isExpired ? 'text-zinc-400' : 'text-orange-600 dark:text-orange-400']">
              {{ isExpired ? 'Giá lúc ưu đãi:' : 'Giá sau áp mã:' }}
            </div>
            <div :class="[
              'text-base sm:text-lg font-black tracking-tight',
              isExpired ? 'text-zinc-400 dark:text-zinc-500 line-through' : 'text-red-600 dark:text-red-400'
            ]">
              {{ formatPrice(deal.deal_price) }}
            </div>
          </div>
          <div v-if="deal.original_price > deal.deal_price" class="text-right">
            <div class="text-[10px] text-zinc-400">Giá gốc shop:</div>
            <div class="text-xs text-zinc-400 line-through">
              {{ formatPrice(deal.original_price) }}
            </div>
          </div>
        </div>

        <!-- Action CTA Buttons -->
        <div class="grid grid-cols-2 gap-2.5 sm:gap-3">
          <NuxtLink 
            :to="`/deals/${deal.id}`"
            class="py-2 sm:py-2.5 px-3 rounded-xl text-center text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Chi tiết</span>
          </NuxtLink>

          <a 
            :href="deal.affiliate_url"
            target="_blank"
            rel="noopener nofollow"
            @click="handleAffiliateClick"
            class="py-2 sm:py-2.5 px-3 rounded-xl text-center text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm shadow-orange-500/20 transition-all flex items-center justify-center gap-1.5"
          >
            <span>{{ isExpired ? 'Hết hạn' : 'Mua ngay' }}</span>
            <ArrowUpRight class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

    </div>

  </div>
</template>

