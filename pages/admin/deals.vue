<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '~/stores/auth';
import { 
  ShieldCheck, 
  Flame, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ExternalLink, 
  TrendingUp, 
  Layers, 
  RefreshCw, 
  X, 
  Check,
  Clock,
  Copy,
  Link2
} from 'lucide-vue-next';

const authStore = useAuthStore();
const router = useRouter();
const config = useRuntimeConfig();

const copiedId = ref<string | null>(null);
function copyShortUrl(d: any) {
  if (import.meta.client) {
    const slug = d.item_id || d.id;
    const shortUrl = `${window.location.origin}/${slug}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shortUrl).then(() => {
        copiedId.value = d.id;
        setTimeout(() => {
          copiedId.value = null;
        }, 2000);
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = shortUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      copiedId.value = d.id;
      setTimeout(() => {
        copiedId.value = null;
      }, 2000);
    }
  }
}

// Guard check
onMounted(() => {
  authStore.initAuth();
  if (!authStore.isAuthenticated || !authStore.isAdmin) {
    router.push('/login');
    return;
  }
  fetchStats();
  fetchDeals();
});

// State
const stats = ref<any>({});
const deals = ref<any[]>([]);
const pagination = ref({ page: 1, limit: 20, total: 0, total_pages: 1 });
const loading = ref(false);

const filterStatus = ref('all');
const filterCategory = ref('all');
const searchQuery = ref('');

// Modal state
const isModalOpen = ref(false);
const isEditing = ref(false);
const modalLoading = ref(false);
const modalError = ref('');
const expirePreset = ref('24');
const customExpireAt = ref('');

const formDeal = ref({
  id: '',
  title: '',
  item_id: '',
  shop_id: '',
  category_slug: 'phu-kien-cong-nghe',
  product_image_url: '',
  evidence_image_url: '',
  deal_price: 0,
  original_price: 0,
  avg_price_30d: 0,
  rating_star: 5.0,
  historical_sold: 0,
  shop_name: '',
  shop_location: '',
  voucher_code: '',
  voucher_guide: '',
  admin_note: '',
  affiliate_url: '',
  status: 'ACTIVE',
  is_featured: 0,
  expires_at: '',
});

function onPresetChange() {
  if (expirePreset.value === 'custom') {
    if (!customExpireAt.value) {
      const d = new Date(Date.now() + 24 * 3600 * 1000);
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      customExpireAt.value = d.toISOString().slice(0, 16);
    }
  } else {
    const hours = Number(expirePreset.value) || 24;
    const d = new Date(Date.now() + hours * 3600 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    customExpireAt.value = d.toISOString().slice(0, 16);
  }
}

const categories = [
  { slug: 'phu-kien-cong-nghe', name: 'Phụ Kiện & Cáp Sạc' },
  { slug: 'audio', name: 'Tai Nghe & Âm Thanh' },
  { slug: 'pc-laptop', name: 'Góc Setup & Máy Tính' },
  { slug: 'smart-home', name: 'Smart Home & Gia Dụng' },
  { slug: 'gaming', name: 'Thiết Bị Gaming' },
  { slug: 'thoi-trang-lifestyle', name: 'Thời Trang & Đời Sống' },
  { slug: 'other', name: 'Deal Tổng Hợp' },
];

function formatPrice(val?: number) {
  if (!val && val !== 0) return '0 VNĐ';
  return new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';
}

function formatCurrencyString(val: number | string | undefined | null): string {
  if (val === undefined || val === null || val === '') return '';
  const num = typeof val === 'number' ? val : parseInt(String(val).replace(/\D/g, ''), 10);
  if (isNaN(num) || num === 0) return '';
  return new Intl.NumberFormat('vi-VN').format(num);
}

function handlePriceInput(field: 'deal_price' | 'original_price', event: Event) {
  const input = event.target as HTMLInputElement;
  const raw = input.value.replace(/\D/g, '');
  const num = raw ? parseInt(raw, 10) : 0;
  formDeal.value[field] = num;
  input.value = num > 0 ? new Intl.NumberFormat('vi-VN').format(num) : '';
}

async function fetchStats() {
  try {
    const res = await $fetch<any>(`${config.public.apiUrl}/admin/shopee-deals/stats`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    });
    if (res.success) {
      stats.value = res.data;
    }
  } catch (e) {}
}

async function fetchDeals() {
  loading.value = true;
  try {
    const res = await $fetch<any>(`${config.public.apiUrl}/admin/shopee-deals`, {
      headers: { Authorization: `Bearer ${authStore.token}` },
      params: {
        page: pagination.value.page,
        limit: pagination.value.limit,
        status: filterStatus.value !== 'all' ? filterStatus.value : undefined,
        category: filterCategory.value !== 'all' ? filterCategory.value : undefined,
        search: searchQuery.value || undefined,
      }
    });

    if (res.success) {
      deals.value = res.data.items || [];
      pagination.value = res.data.pagination;
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  isEditing.value = false;
  modalError.value = '';
  formDeal.value = {
    id: '',
    title: '',
    item_id: '',
    shop_id: '',
    category_slug: 'phu-kien-cong-nghe',
    product_image_url: '',
    evidence_image_url: '',
    deal_price: 0,
    original_price: 0,
    avg_price_30d: 0,
    rating_star: 5.0,
    historical_sold: 0,
    shop_name: '',
    shop_location: '',
    voucher_code: '',
    voucher_guide: '',
    admin_note: '',
    affiliate_url: '',
    status: 'ACTIVE',
    is_featured: 0,
    expires_at: '',
  };
  expirePreset.value = '24';
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  customExpireAt.value = d.toISOString().slice(0, 16);
  isModalOpen.value = true;
}

function openEditModal(deal: any) {
  isEditing.value = true;
  modalError.value = '';
  formDeal.value = { ...deal };

  if (deal.expires_at) {
    const d = new Date(deal.expires_at);
    if (!isNaN(d.getTime())) {
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      customExpireAt.value = d.toISOString().slice(0, 16);
      expirePreset.value = 'custom';
    } else {
      expirePreset.value = '24';
      onPresetChange();
    }
  } else {
    expirePreset.value = '24';
    onPresetChange();
  }

  isModalOpen.value = true;
}

async function handleSaveDeal() {
  if (!formDeal.value.title || !formDeal.value.item_id || !formDeal.value.deal_price || !formDeal.value.affiliate_url) {
    modalError.value = 'Vui lòng điền đủ Tiêu đề, Mã SP, Giá săn và Link Affiliate!';
    return;
  }

  // Xử lý thời hạn ưu đãi
  if (expirePreset.value === 'custom') {
    if (customExpireAt.value) {
      const targetDate = new Date(customExpireAt.value);
      if (isNaN(targetDate.getTime()) || targetDate.getTime() <= Date.now()) {
        modalError.value = 'Thời gian kết thúc tự chọn phải lớn hơn thời điểm hiện tại!';
        return;
      }
      formDeal.value.expires_at = targetDate.toISOString();
    } else {
      formDeal.value.expires_at = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    }
  } else {
    const hours = Number(expirePreset.value) || 24;
    formDeal.value.expires_at = new Date(Date.now() + hours * 3600 * 1000).toISOString();
  }

  modalLoading.value = true;
  modalError.value = '';

  try {
    let res: any;
    if (isEditing.value) {
      res = await $fetch<any>(`${config.public.apiUrl}/admin/shopee-deals/${formDeal.value.id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: formDeal.value,
      });
    } else {
      res = await $fetch<any>(`${config.public.apiUrl}/admin/shopee-deals`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: formDeal.value,
      });
    }

    if (res.success) {
      isModalOpen.value = false;
      fetchStats();
      fetchDeals();
    } else {
      modalError.value = res.error || 'Có lỗi xảy ra khi lưu deal.';
    }
  } catch (err: any) {
    modalError.value = err.data?.error || err.message || 'Lỗi kết nối máy chủ.';
  } finally {
    modalLoading.value = false;
  }
}

async function handleExpireNow(deal: any) {
  if (!confirm(`Bạn có chắc chắn muốn đánh dấu deal "${deal.title}" hết hạn ngay lập tức?`)) return;
  try {
    deal.status = 'EXPIRED';
    await $fetch(`${config.public.apiUrl}/admin/shopee-deals/${deal.id}/toggle`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { field: 'status', value: 'EXPIRED' },
    });
    fetchStats();
    fetchDeals();
  } catch (e: any) {
    alert('Lỗi cập nhật: ' + (e.data?.error || e.message));
  }
}

async function toggleFeatured(deal: any) {
  const newVal = deal.is_featured ? 0 : 1;
  try {
    deal.is_featured = newVal;
    await $fetch(`${config.public.apiUrl}/admin/shopee-deals/${deal.id}/toggle`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { field: 'is_featured', value: newVal },
    });
  } catch (e) {
    deal.is_featured = newVal ? 0 : 1;
  }
}

async function toggleStatus(deal: any) {
  const nextStatus = deal.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE';
  try {
    deal.status = nextStatus;
    await $fetch(`${config.public.apiUrl}/admin/shopee-deals/${deal.id}/toggle`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { field: 'status', value: nextStatus },
    });
    fetchStats();
  } catch (e) {
    deal.status = nextStatus === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE';
  }
}

async function handleDelete(deal: any) {
  if (!confirm(`Bạn có chắc chắn muốn xóa deal "${deal.title}"?`)) return;
  try {
    await $fetch(`${config.public.apiUrl}/admin/shopee-deals/${deal.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authStore.token}` },
    });
    fetchStats();
    fetchDeals();
  } catch (e: any) {
    alert('Lỗi xóa deal: ' + (e.data?.error || e.message));
  }
}

useHead({
  title: 'Dashboard Quản Trị Deal — KÈO NGON & TechDeal',
});
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
    
    <!-- Top Header & Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
      <div>
        <div class="flex items-center gap-2 text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider mb-1">
          <ShieldCheck class="w-4 h-4" />
          <span>Hệ Thống Quản Trị Nội Dung</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
          Quản Lý Deal Xuất Bản
        </h1>
      </div>

      <div class="flex items-center gap-3">
        <a 
          href="https://admin.techdeal.io.vn/news/shopee.html" 
          target="_blank" 
          rel="noopener"
          class="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold hover:bg-zinc-100 transition-colors flex items-center gap-2"
        >
          <Layers class="w-4 h-4 text-orange-500" />
          <span>CMS Cào & Duyệt Deal</span>
          <ExternalLink class="w-3.5 h-3.5 text-zinc-400" />
        </a>

        <button 
          @click="openCreateModal"
          class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-bold shadow-md shadow-orange-500/20 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Thêm Deal Mới</span>
        </button>
      </div>
    </div>

    <!-- Stats Counter Bar -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-zinc-400 font-bold uppercase mb-1">Tổng Số Deal</div>
        <div class="text-2xl font-black text-zinc-900 dark:text-white">{{ stats.total_deals || 0 }}</div>
      </div>

      <div class="bg-white dark:bg-zinc-900 border border-emerald-200/60 dark:border-emerald-950 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase mb-1">Đang Hiển Thị</div>
        <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400">{{ stats.active_deals || 0 }}</div>
      </div>

      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-zinc-400 font-bold uppercase mb-1">Đã Ẩn</div>
        <div class="text-2xl font-black text-zinc-500">{{ stats.hidden_deals || 0 }}</div>
      </div>

      <div class="bg-white dark:bg-zinc-900 border border-amber-200/60 dark:border-amber-950 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-amber-600 dark:text-amber-400 font-bold uppercase mb-1">Đã Hết Hạn</div>
        <div class="text-2xl font-black text-amber-600 dark:text-amber-400">{{ stats.expired_deals || 0 }}</div>
      </div>

      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-zinc-400 font-bold uppercase mb-1">Lượt Xem Deal</div>
        <div class="text-2xl font-black text-blue-600 dark:text-blue-400">{{ stats.total_views || 0 }}</div>
      </div>

      <div class="bg-white dark:bg-zinc-900 border border-orange-200/60 dark:border-orange-950 rounded-2xl p-4 shadow-sm">
        <div class="text-[11px] text-orange-600 dark:text-orange-400 font-bold uppercase mb-1">Click Mua Shopee</div>
        <div class="text-2xl font-black text-orange-600 dark:text-orange-400">{{ stats.total_clicks || 0 }}</div>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      
      <!-- Status Tabs -->
      <div class="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
        <button
          v-for="s in [
            { id: 'all', label: 'Tất cả' },
            { id: 'ACTIVE', label: 'Đang hiển thị' },
            { id: 'HIDDEN', label: 'Đã ẩn' },
            { id: 'EXPIRED', label: 'Hết hạn' }
          ]"
          :key="s.id"
          @click="filterStatus = s.id; pagination.page = 1; fetchDeals()"
          :class="[
            'px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
            filterStatus === s.id
              ? 'bg-orange-500 text-white shadow-sm'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
          ]"
        >
          {{ s.label }}
        </button>
      </div>

      <!-- Search & Category -->
      <div class="flex items-center gap-2 w-full md:w-auto">
        <select
          v-model="filterCategory"
          @change="pagination.page = 1; fetchDeals()"
          class="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-100 font-semibold focus:outline-none"
        >
          <option value="all">Tất cả danh mục</option>
          <option v-for="c in categories" :key="c.slug" :value="c.slug">{{ c.name }}</option>
        </select>

        <div class="relative flex-1 sm:w-60">
          <input 
            v-model="searchQuery"
            @keyup.enter="pagination.page = 1; fetchDeals()"
            type="text"
            placeholder="Tìm theo tên, shop, ID..."
            class="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-orange-500"
          />
          <Search class="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>

        <button 
          @click="fetchDeals" 
          class="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 cursor-pointer"
          title="Làm mới"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </button>
      </div>

    </div>

    <!-- Deals Table -->
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 font-bold uppercase text-[10px]">
              <th class="py-3 px-4">Sản Phẩm</th>
              <th class="py-3 px-3">Danh Mục / Shop</th>
              <th class="py-3 px-3">Giá Săn / Gốc</th>
              <th class="py-3 px-3">Thống Kê</th>
              <th class="py-3 px-3">Ghim Hot</th>
              <th class="py-3 px-3">Trạng Thái</th>
              <th class="py-3 px-4 text-right">Thao Tác</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
            <tr v-if="loading">
              <td colspan="7" class="py-12 text-center text-zinc-400">
                ⏳ Đang tải dữ liệu danh sách deal...
              </td>
            </tr>

            <tr v-else-if="deals.length === 0">
              <td colspan="7" class="py-12 text-center text-zinc-400">
                Chưa có deal nào phù hợp bộ lọc.
              </td>
            </tr>

            <tr 
              v-for="d in deals" 
              :key="d.id"
              :class="[
                'transition-colors',
                (d.status === 'EXPIRED' || (d.expires_at && new Date(d.expires_at).getTime() <= Date.now())) 
                  ? 'opacity-75 bg-zinc-50/60 dark:bg-zinc-900/30 hover:opacity-100 hover:bg-zinc-100/50 dark:hover:bg-zinc-800/40' 
                  : 'hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30'
              ]"
            >
              <!-- Product -->
              <td class="py-3 px-4 max-w-xs">
                <div class="flex items-center gap-3">
                  <img 
                    :src="d.product_image_url || '/placeholder.svg'" 
                    :alt="d.title"
                    :class="[
                      'w-12 h-12 rounded-xl object-cover bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700 transition-all',
                      (d.status === 'EXPIRED' || (d.expires_at && new Date(d.expires_at).getTime() <= Date.now())) ? 'grayscale' : ''
                    ]"
                  />
                  <div class="truncate">
                    <a :href="d.affiliate_url" target="_blank" class="font-bold text-zinc-800 dark:text-zinc-100 hover:text-orange-500 line-clamp-1">
                      {{ d.title }}
                    </a>
                    <div class="text-[11px] text-zinc-400 font-mono mt-0.5">
                      item_id: {{ d.item_id }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Category / Shop -->
              <td class="py-3 px-3">
                <div class="font-semibold text-zinc-700 dark:text-zinc-300 truncate max-w-[140px]">
                  {{ d.shop_name || 'Shopee Shop' }}
                </div>
                <div class="text-[10px] text-zinc-400 truncate max-w-[140px]">
                  {{ d.category_slug }}
                </div>
              </td>

              <!-- Pricing -->
              <td class="py-3 px-3">
                <div class="font-black text-red-600 dark:text-red-400 text-sm">
                  {{ formatPrice(d.deal_price) }}
                </div>
                <div class="text-[11px] text-zinc-400 line-through">
                  {{ formatPrice(d.original_price) }}
                </div>
              </td>

              <!-- Stats -->
              <td class="py-3 px-3 text-[11px] text-zinc-500">
                <div>👁️ {{ d.view_count || 0 }} xem</div>
                <div class="text-orange-600 dark:text-orange-400 font-bold">🛒 {{ d.click_count || 0 }} click</div>
              </td>

              <!-- Featured Toggle -->
              <td class="py-3 px-3">
                <button 
                  @click="toggleFeatured(d)"
                  :class="[
                    'p-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer',
                    d.is_featured 
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400' 
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-amber-500'
                  ]"
                  title="Bật/Tắt Ghim Hot"
                >
                  <Sparkles class="w-4 h-4" />
                </button>
              </td>

              <!-- Status Toggle -->
              <td class="py-3 px-3">
                <button
                  @click="toggleStatus(d)"
                  :class="[
                    'px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer',
                    d.status === 'ACTIVE' 
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400' 
                      : d.status === 'EXPIRED'
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                  ]"
                >
                  {{ d.status === 'ACTIVE' ? 'Đang Hiện' : d.status === 'EXPIRED' ? 'Hết Hạn' : 'Đã Ẩn' }}
                </button>
              </td>

              <!-- Actions -->
              <td class="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                <button
                  @click="copyShortUrl(d)"
                  :class="[
                    'p-2 rounded-lg transition-colors cursor-pointer',
                    copiedId === d.id 
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400' 
                      : 'bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-100 text-orange-600 dark:text-orange-400'
                  ]"
                  :title="copiedId === d.id ? 'Đã sao chép link rút gọn!' : 'Sao chép link rút gọn deal'"
                >
                  <Check v-if="copiedId === d.id" class="w-3.5 h-3.5" />
                  <Copy v-else class="w-3.5 h-3.5" />
                </button>
                <button
                  v-if="d.status !== 'EXPIRED'"
                  @click="handleExpireNow(d)"
                  class="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-600 dark:text-amber-400 transition-colors cursor-pointer"
                  title="Bấm để deal hết hạn ngay lập tức"
                >
                  <Clock class="w-3.5 h-3.5" />
                </button>
                <button
                  @click="openEditModal(d)"
                  class="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                  title="Chỉnh sửa deal"
                >
                  <Edit class="w-3.5 h-3.5" />
                </button>
                <button
                  @click="handleDelete(d)"
                  class="p-2 rounded-lg bg-red-50 dark:bg-red-950/30 hover:bg-red-100 text-red-600 dark:text-red-400 transition-colors cursor-pointer"
                  title="Xóa deal"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.total_pages > 1" class="p-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
        <span class="text-zinc-400">
          Hiển thị trang {{ pagination.page }} / {{ pagination.total_pages }} (Tổng {{ pagination.total }} deal)
        </span>
        <div class="flex gap-1.5">
          <button 
            @click="pagination.page--; fetchDeals()"
            :disabled="pagination.page <= 1"
            class="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-40"
          >
            Trước
          </button>
          <button 
            @click="pagination.page++; fetchDeals()"
            :disabled="pagination.page >= pagination.total_pages"
            class="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 disabled:opacity-40"
          >
            Sau
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form (Create / Edit) -->
    <div 
      v-if="isModalOpen" 
      class="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl my-8">
        
        <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <h2 class="text-lg font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <Flame class="w-5 h-5 text-orange-500" />
            <span>{{ isEditing ? 'Chỉnh Sửa Deal' : 'Thêm Deal Mới' }}</span>
          </h2>
          <button @click="isModalOpen = false" class="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleSaveDeal" class="space-y-4 text-xs">
          
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Tiêu Đề Sản Phẩm *</label>
              <input v-model="formDeal.title" type="text" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500" required />
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Mã Sản Phẩm (item_id) *</label>
              <input v-model="formDeal.item_id" type="text" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" required />
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Mã Shop (shop_id)</label>
              <input v-model="formDeal.shop_id" type="text" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" />
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Giá Săn Sale (Sau khi áp mã) *</label>
              <div class="relative">
                <input 
                  :value="formatCurrencyString(formDeal.deal_price)" 
                  @input="handlePriceInput('deal_price', $event)" 
                  type="text" 
                  inputmode="numeric" 
                  placeholder="VD: 100.500" 
                  class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 pr-12 text-red-600 font-black focus:outline-none focus:border-orange-500" 
                  required 
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 select-none">VNĐ</span>
              </div>
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Giá Gốc Niêm Yết Của Shop</label>
              <div class="relative">
                <input 
                  :value="formatCurrencyString(formDeal.original_price)" 
                  @input="handlePriceInput('original_price', $event)" 
                  type="text" 
                  inputmode="numeric" 
                  placeholder="VD: 250.000" 
                  class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 pr-12 text-zinc-900 dark:text-white font-bold focus:outline-none focus:border-orange-500" 
                />
                <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 select-none">VNĐ</span>
              </div>
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Danh Mục</label>
              <select v-model="formDeal.category_slug" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500">
                <option v-for="c in categories" :key="c.slug" :value="c.slug">{{ c.name }}</option>
              </select>
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Tên Shop</label>
              <input v-model="formDeal.shop_name" type="text" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500" />
            </div>

            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Link Ảnh Sản Phẩm HD</label>
              <input v-model="formDeal.product_image_url" type="url" placeholder="https://..." class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" />
            </div>

            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Link Ảnh Bằng Chứng Bill Sale Telegram (ImgBB URL)</label>
              <input v-model="formDeal.evidence_image_url" type="url" placeholder="https://i.ibb.co/..." class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" />
            </div>

            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Link Kiếm Tiền Affiliate (Shopee an_redir) *</label>
              <input v-model="formDeal.affiliate_url" type="url" placeholder="https://s.shopee.vn/an_redir?..." class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" required />
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Mã Voucher (Nếu có)</label>
              <input v-model="formDeal.voucher_code" type="text" placeholder="VD: GIAM20K" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-orange-600 font-bold focus:outline-none focus:border-orange-500 font-mono" />
            </div>

            <div>
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Trạng Thái</label>
              <select v-model="formDeal.status" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-bold">
                <option value="ACTIVE">ACTIVE (Hiển thị)</option>
                <option value="HIDDEN">HIDDEN (Đang ẩn)</option>
                <option value="EXPIRED">EXPIRED (Hết hạn)</option>
              </select>
            </div>

            <!-- Thời hạn ưu đãi -->
            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">⏱️ Thời Hạn Ưu Đãi (Tối đa 24 giờ)</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select v-model="expirePreset" @change="onPresetChange" class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-bold">
                  <option value="24">1 ngày (24 giờ) - Mặc định</option>
                  <option value="12">12 tiếng</option>
                  <option value="6">6 tiếng</option>
                  <option value="1">1 tiếng</option>
                  <option value="custom">⏱️ Tự nhập thời gian kết thúc...</option>
                </select>
                <input 
                  v-if="expirePreset === 'custom'" 
                  v-model="customExpireAt" 
                  type="datetime-local" 
                  class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500 font-mono" 
                />
              </div>
            </div>

            <div class="sm:col-span-2">
              <label class="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">Mẹo Áp Mã & Hướng Dẫn Săn</label>
              <textarea v-model="formDeal.voucher_guide" rows="2" placeholder="Hướng dẫn áp mã video, live hoặc voucher sàn..." class="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-zinc-900 dark:text-white focus:outline-none focus:border-orange-500"></textarea>
            </div>
          </div>

          <div v-if="modalError" class="text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-950/30 p-3 rounded-xl">
            ⚠️ {{ modalError }}
          </div>

          <div class="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <button 
              type="button" 
              @click="isModalOpen = false"
              class="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold hover:bg-zinc-100 transition-colors"
            >
              Hủy
            </button>
            <button 
              type="submit"
              :disabled="modalLoading"
              class="px-6 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-md shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-60"
            >
              {{ modalLoading ? 'Đang lưu...' : (isEditing ? 'Lưu Thay Đổi' : 'Tạo Deal Mới') }}
            </button>
          </div>

        </form>

      </div>
    </div>

  </div>
</template>
