<script setup lang="ts">
import { FileText, CheckCircle2 } from 'lucide-vue-next';

useHead({
  title: 'Điều Khoản Dịch Vụ — KÈO NGON by TechDeal',
  meta: [
    { name: 'description', content: 'Điều khoản dịch vụ và quy định sử dụng chuyên trang KÈO NGON.' }
  ]
});
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm space-y-8">
      
      <div class="border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 font-bold text-xs mb-3">
          <FileText class="w-3.5 h-3.5" />
          <span>Quy Định & Thỏa Thuận</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">Điều Khoản Dịch Vụ</h1>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Cập nhật lần cuối: Tháng 09/2026</p>
      </div>

      <div class="space-y-6 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        
        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">1. Chấp thuận điều khoản</h2>
          <p>
            Bằng việc truy cập hoặc sử dụng website <strong>keongon.techdeal.io.vn</strong>, bạn đồng ý tuân thủ các quy định và điều khoản được nêu dưới đây. Nếu bạn không đồng ý với bất kỳ phần nào, vui lòng ngừng sử dụng dịch vụ.
          </p>
        </section>

        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">2. Bản chất thông tin deal và giá cả</h2>
          <p>
            KÈO NGON là nền tảng tổng hợp, chọn lọc và chia sẻ thông tin khuyến mãi từ Shopee. Chúng tôi luôn nỗ lực kiểm duyệt thông tin chính xác nhất có thể:
          </p>
          <ul class="list-disc pl-5 space-y-1 text-zinc-500 dark:text-zinc-400">
            <li>Giá hiển thị là giá sau khi áp các mã giảm giá được tìm thấy tại thời điểm đăng bài.</li>
            <li>Mã giảm giá, số lượng deal và giá bán có thể thay đổi bất cứ lúc nào phụ thuộc vào nhà bán hàng và chính sách của sàn Shopee.</li>
            <li>Chúng tôi không trực tiếp bán hàng, bảo hành hay vận chuyển sản phẩm. Mọi giao dịch, thanh toán và khiếu nại đơn hàng đều diễn ra trực tiếp trên ứng dụng Shopee.</li>
          </ul>
        </section>

        <section class="space-y-2">
          <h2 class="text-base font-bold text-zinc-900 dark:text-white">3. Quyền sở hữu trí tuệ</h2>
          <p>
            Mọi nội dung, giao diện, logo và công cụ trên website thuộc bản quyền của KÈO NGON & TechDeal Hub. Tên thương hiệu, hình ảnh sản phẩm và logo Shopee thuộc quyền sở hữu của Shopee Pte. Ltd.
          </p>
        </section>

      </div>

    </div>
  </div>
</template>
