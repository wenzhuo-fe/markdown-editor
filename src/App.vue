<script setup lang="ts">
import EditorLayout from '@/views/EditorLayout/index.vue'

</script>

<template>
  <div class="editor-layout">
  <EditorLayout/>
  </div>


</template>

<style >


.print-clone {
  display: none;
}
/* 打印态：藏掉应用、显示克隆体，全部只在打印媒体下生效 */
@media print {
  body.printing #app {
    display: none !important;
  }
  .print-clone {
    display: block !important;
    position: static !important;
    height: auto !important;
    overflow: visible !important;
  }
}

</style>
