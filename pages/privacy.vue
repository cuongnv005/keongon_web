<script setup lang="ts">
import { ShieldCheck, Lock, Eye, FileText } from 'lucide-vue-next';

useHead({
  title: 'Chính Sách Bảo Mật — KÈO NGON by TechDeal',
  meta: [
    { name: 'description', content: 'Chính sách bảo mật thông tin người dùng và quyền riêng tư của KÈO NGON.' }
  ]
});
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
      
      <div class="border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 font-bold text-xs mb-3">
          <Lock class="w-3.5 h-3.5" />
          <span>Bảo Vệ Quyền Riêng Tư</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">Chính Sách Bảo Mật</h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Cập nhật lần cuối: Tháng 09/2026</p>
      </div>

      <div class="space-y-6 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        
        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">1. Mục đích thu thập thông tin</h2>
          <p>
            KÈO NGON (thuộc hệ sinh thái TechDeal Hub) cam kết tôn trọng và bảo vệ quyền riêng tư của bạn. Khi bạn đăng ký tài khoản hoặc sử dụng dịch vụ của chúng tôi, các thông tin cơ bản (email, tên người dùng) chỉ được dùng để:
          </p>
          <ul class="list-disc pl-5 space-y-1 text-zinc-500 dark:text-zinc-400">
            <li>Quản lý tài khoản và hỗ trợ lưu deal yêu thích.</li>
            <li>Gửi thông báo về các deal giảm giá sâu và chương trình săn sale (nếu bạn bật nhận thông báo).</li>
            <li>Cải thiện trải nghiệm và tối ưu hóa hệ thống gợi ý deal phù hợp.</li>
          </ul>
        </section>

        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">2. Liên kết Tiếp thị liên kết (Affiliate Disclaimer)</h2>
          <p>
            KÈO NGON tham gia chương trình Tiếp thị liên kết (Shopee Affiliate). Khi bạn bấm vào các đường dẫn mua hàng trên website của chúng tôi và phát sinh đơn hàng, chúng tôi có thể nhận được một khoản hoa hồng nhỏ từ sàn thương mại điện tử mà bạn KHÔNG phải trả thêm bất kỳ chi phí nào.
          </p>
        </section>

        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">3. Cam kết bảo mật</h2>
          <p>
            Chúng tôi không bán, chia sẻ hoặc trao đổi thông tin cá nhân của người dùng cho bất kỳ bên thứ ba nào vì mục đích thương mại trái phép. Mọi thông tin tài khoản được lưu trữ an toàn bằng công nghệ mã hóa hiện đại.
          </p>
        </section>

        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">4. Liên hệ hỗ trợ</h2>
          <p>
            Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật, xin vui lòng liên hệ với ban quản trị qua email: <a href="mailto:contact@techdeal.io.vn" class="text-orange-500 font-bold hover:underline">contact@techdeal.io.vn</a>.
          </p>
        </section>

      </div>

    </div>
  </div>
</template>
