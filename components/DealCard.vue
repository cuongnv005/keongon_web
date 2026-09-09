<script setup lang="ts">
import { computed } from 'vue';
import { Flame, Star, ShoppingBag, Receipt, ArrowUpRight, Sparkles } from 'lucide-vue-next';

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
    <div class="relative h-48 sm:h-auto sm:aspect-square w-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
      <NuxtLink :to="`/deals/${deal.id}`" class="block w-full h-full">
        <img 
          :src="deal.product_image_url || '/placeholder.svg'" 
          :alt="deal.title"
          loading="lazy"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      </NuxtLink>

      <!-- Discount Badge -->
      <div 
        v-if="discountPercent > 0"
        class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-gradient-to-r from-orange-600 to-red-600 text-white font-extrabold text-[11px] shadow-md shadow-red-500/20 flex items-center gap-1"
      >
        <Flame class="w-3 h-3 animate-bounce" />
        <span>-{{ discountPercent }}%</span>
      </div>

      <!-- Evidence Icon Badge -->
      <div 
        v-if="deal.evidence_image_url"
        class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-zinc-900/80 backdrop-blur-sm text-amber-300 font-semibold text-[10px] flex items-center gap-1 border border-zinc-700/50"
        title="Đã đối chiếu bill giảm giá thực tế"
      >
        <Receipt class="w-3 h-3 text-amber-400" />
        <span>Có Bill Sale</span>
      </div>

      <!-- Featured Pill -->
      <div 
        v-if="deal.is_featured"
        class="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-amber-500 text-zinc-950 font-extrabold text-[10px] flex items-center gap-0.5 shadow-sm"
      >
        <Sparkles class="w-3 h-3" />
        <span>HOT DEAL</span>
      </div>
    </div>

    <!-- Body Content -->
    <div class="p-4 flex-1 flex flex-col justify-between gap-3">
      
      <div>
        <!-- Shop Info & Rating -->
        <div class="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1.5">
          <span class="truncate max-w-[140px] font-medium text-zinc-700 dark:text-zinc-300">
            🏪 {{ deal.shop_name || 'Shopee Mall' }}
          </span>
          <div class="flex items-center gap-1 text-amber-500 font-semibold shrink-0">
            <Star class="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{{ deal.rating_star || '5.0' }}</span>
            <span class="text-zinc-400 font-normal">({{ formatSold(deal.historical_sold) }})</span>
          </div>
        </div>

        <!-- Title -->
        <NuxtLink :to="`/deals/${deal.id}`" class="block">
          <h3 class="font-bold text-xs sm:text-sm text-zinc-800 dark:text-zinc-100 line-clamp-2 leading-snug group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
            {{ deal.title }}
          </h3>
        </NuxtLink>

        <!-- Voucher Tip Pill (if any) -->
        <div v-if="deal.voucher_code || deal.voucher_guide" class="mt-2">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 text-[10px] font-semibold border border-orange-200 dark:border-orange-900/50 truncate max-w-full">
            🏷️ {{ deal.voucher_code ? `Mã: ${deal.voucher_code}` : deal.voucher_guide }}
          </span>
        </div>
      </div>

      <!-- Pricing & Actions -->
      <div class="pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
        <div class="flex items-baseline justify-between gap-2 mb-2.5">
          <div>
            <div class="text-[10px] uppercase font-bold text-orange-600 dark:text-orange-400">
              Giá sau áp mã:
            </div>
            <div class="text-base sm:text-lg font-black tracking-tight text-red-600 dark:text-red-400">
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
        <div class="grid grid-cols-2 gap-2">
          <NuxtLink 
            :to="`/deals/${deal.id}`"
            class="py-1.5 px-2 rounded-lg text-center text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-1"
          >
            <span>Chi tiết</span>
          </NuxtLink>

          <a 
            :href="deal.affiliate_url"
            target="_blank"
            rel="noopener nofollow"
            @click="handleAffiliateClick"
            class="py-1.5 px-2 rounded-lg text-center text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-sm shadow-orange-500/20 transition-all flex items-center justify-center gap-1"
          >
            <span>Mua ngay</span>
            <ArrowUpRight class="w-3 h-3" />
          </a>
        </div>
      </div>

    </div>

  </div>
</template>
