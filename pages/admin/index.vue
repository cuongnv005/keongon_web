<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();
router.replace('/admin/deals');
</script>

<template>
  <div class="py-20 text-center text-xs text-zinc-400">
    Đang chuyển hướng đến Dashboard Quản trị...
  </div>
</template>
