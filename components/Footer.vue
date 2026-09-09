<script setup lang="ts">
import { Flame, ShieldCheck, HelpCircle, FileText, Lock, ExternalLink } from 'lucide-vue-next';
</script>

<template>
  <footer class="bg-zinc-950 text-zinc-400 text-xs border-t border-zinc-900 pt-12 pb-10 mt-20 relative z-30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        
        <!-- Col 1: Brand -->
        <div class="space-y-3 md:col-span-1">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold">
              <Flame class="w-5 h-5" />
            </div>
            <span class="font-bold text-lg text-white tracking-tight">KÈO NGON.</span>
          </div>
          <p class="text-zinc-400 text-xs leading-relaxed">
            Chuyên trang săn deal Shopee giá thực tế sau khi áp mã, đối chiếu bill mua hàng thực tế và công cụ soi giá 30 ngày minh bạch.
          </p>
          <div class="flex items-center gap-2 pt-1 text-[11px] text-zinc-500">
            <ShieldCheck class="w-4 h-4 text-emerald-500" />
            <span>Đảm bảo link chính gốc & không nâng giá</span>
          </div>
        </div>

        <!-- Col 2: Danh Mục Deal Hot -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-3">Danh Mục Deal</h4>
          <ul class="space-y-2">
            <li>
              <NuxtLink to="/?category=phu-kien-cong-nghe" class="hover:text-orange-400 transition-colors">
                🔌 Phụ Kiện & Cáp Sạc
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/?category=audio" class="hover:text-orange-400 transition-colors">
                🎧 Tai Nghe & Âm Thanh
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/?category=pc-laptop" class="hover:text-orange-400 transition-colors">
                💻 Góc Setup & Máy Tính
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/?category=smart-home" class="hover:text-orange-400 transition-colors">
                🏠 Smart Home & Gia Dụng
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/?category=gaming" class="hover:text-orange-400 transition-colors">
                🎮 Thiết Bị Gaming
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Col 3: Công Cụ & Hệ Sinh Thái -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-3">Công Cụ & Hệ Thống</h4>
          <ul class="space-y-2">
            <li>
              <NuxtLink to="/soi-gia" class="hover:text-orange-400 transition-colors flex items-center gap-1">
                <span>🔍 Công cụ Soi Giá Shopee</span>
              </NuxtLink>
            </li>
            <li>
              <a href="https://techdeal.io.vn" target="_blank" rel="noopener" class="hover:text-orange-400 transition-colors flex items-center gap-1">
                <span>TechDeal.io.vn (Tin tức Công nghệ)</span>
                <ExternalLink class="w-3 h-3 text-zinc-500" />
              </a>
            </li>
            <li>
              <a href="https://techdeal.io.vn/giveaway" target="_blank" rel="noopener" class="hover:text-orange-400 transition-colors flex items-center gap-1">
                <span>Giveaway & App Bản Quyền</span>
                <ExternalLink class="w-3 h-3 text-zinc-500" />
              </a>
            </li>
            <li>
              <a href="https://apps.apple.com" target="_blank" rel="noopener" class="hover:text-orange-400 transition-colors">
                📱 Ứng dụng iOS / Android
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 4: Pháp Lý & Hỗ Trợ -->
        <div>
          <h4 class="text-white font-semibold text-sm mb-3">Thông Tin & Pháp Lý</h4>
          <ul class="space-y-2">
            <li>
              <NuxtLink to="/terms" class="hover:text-orange-400 transition-colors flex items-center gap-1.5">
                <FileText class="w-3.5 h-3.5" />
                <span>Điều khoản sử dụng</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/privacy" class="hover:text-orange-400 transition-colors flex items-center gap-1.5">
                <Lock class="w-3.5 h-3.5" />
                <span>Chính sách bảo mật</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/about" class="hover:text-orange-400 transition-colors flex items-center gap-1.5">
                <HelpCircle class="w-3.5 h-3.5" />
                <span>Về chúng tôi & Liên hệ</span>
              </NuxtLink>
            </li>
            <li class="pt-2 text-zinc-500 text-[11px]">
              Email: <span class="text-zinc-400">contact@techdeal.io.vn</span>
            </li>
          </ul>
        </div>

      </div>

      <!-- Copyright Bottom Bar -->
      <div class="border-t border-zinc-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-400">
        <div>
          © 2026 <strong class="text-zinc-300">KÈO NGON</strong> — Một sản phẩm thuộc hệ sinh thái <a href="https://techdeal.io.vn" class="hover:text-orange-400 underline">TechDeal Hub</a>.
        </div>
        <div>
          Săn Deal Thông Minh & Minh Bạch
        </div>
      </div>
    </div>
  </footer>
</template>
