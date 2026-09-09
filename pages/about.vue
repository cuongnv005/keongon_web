<script setup lang="ts">
import { Flame, ShieldCheck, Sparkles, Heart } from 'lucide-vue-next';

useHead({
  title: 'Giới Thiệu — KÈO NGON by TechDeal Hub',
  meta: [
    { name: 'description', content: 'Tìm hiểu về KÈO NGON — Chuyên trang săn deal Shopee giá thực tế và soi giá lịch sử.' }
  ]
});
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
      
      <div class="border-b border-zinc-200 dark:border-zinc-800 pb-6 text-center">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-400 flex items-center justify-center text-white mx-auto shadow-md shadow-orange-500/20 mb-3">
          <Flame class="w-7 h-7" />
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">Về KÈO NGON</h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Săn Deal Shopee Thông Minh & Minh Bạch</p>
      </div>

      <div class="space-y-6 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        
        <p>
          <strong>KÈO NGON</strong> là chuyên trang mua sắm và săn deal trực thuộc hệ sinh thái <a href="https://techdeal.io.vn" class="text-orange-500 font-bold hover:underline">TechDeal Hub</a>. Chúng tôi ra đời với sứ mệnh giúp người dùng tiếp cận những deal công nghệ, phụ kiện, thiết bị thông minh với mức giá tiết kiệm thực sự.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div class="bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/50 p-4 rounded-2xl space-y-2">
            <div class="flex items-center gap-2 font-bold text-orange-600 dark:text-orange-400">
              <ShieldCheck class="w-5 h-5" />
              <span>Có Bill Đối Chiếu</span>
            </div>
            <p class="text-xs text-zinc-500 dark:text-zinc-400">
              Mỗi deal đều được đối chiếu bằng chứng mua hàng thực tế từ các cộng đồng săn mã uy tín.
            </p>
          </div>

          <div class="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 p-4 rounded-2xl space-y-2">
            <div class="flex items-center gap-2 font-bold text-amber-600 dark:text-amber-400">
              <Sparkles class="w-5 h-5" />
              <span>Soi Giá 30 Ngày</span>
            </div>
            <p class="text-xs text-zinc-500 dark:text-zinc-400">
              Công cụ tự động kiểm tra lịch sử giá để loại bỏ các shop cố tình thổi giá trước khi giảm.
            </p>
          </div>

          <div class="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl space-y-2">
            <div class="flex items-center gap-2 font-bold text-red-600 dark:text-red-400">
              <Heart class="w-5 h-5" />
              <span>Cộng Đồng & Độc Lập</span>
            </div>
            <p class="text-xs text-zinc-500 dark:text-zinc-400">
              Lựa chọn sản phẩm chất lượng cao, hữu ích và mang lại giá trị thiết thực cho người dùng.
            </p>
          </div>
        </div>

        <section class="space-y-2 pt-4">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">Liên hệ với chúng tôi</h2>
          <p>
            Mọi thắc mắc, đề xuất hợp tác hoặc báo cáo deal hết hạn xin vui lòng gửi về: <strong class="text-zinc-800 dark:text-zinc-200">contact@techdeal.io.vn</strong>.
          </p>
        </section>

      </div>

    </div>
  </div>
</template>
