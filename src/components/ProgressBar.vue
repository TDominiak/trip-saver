<template>
  <div class="progress">
    <div class="bar" :style="{ width: percent + '%' }"></div>
  </div>
</template>

<script setup>
defineProps({ percent: { type: Number, required: true } })
</script>

<style scoped>
.progress {
  width: 100%;
  height: 25px;
  background: #eee;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 10px;
}
.bar {
  height: 100%;
  background: linear-gradient(90deg, #4ade80, #22c55e);
  transition: width 0.3s;
}
</style>
