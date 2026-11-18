<script setup lang="ts">
import { usedocumentStore } from '@/stores/document';
const documentStore = usedocumentStore()
export interface DocumentItem {
  id: string
  title: string
  content: string
}

const activeChanged = (item:DocumentItem) => {
  documentStore.activeId = item.id
}

</script>

<template>
  <div class="editor-directory">
  <ul class="directory">
    <li class="directory-item"  v-for="item in documentStore.documentList" :key="item.id" @click="activeChanged(item)" :class="{ 'directory-active': item.id === documentStore.activeDocument.id }">{{ item.title }}</li>
  </ul>

  </div>
 



</template>

<style scoped lang="scss">
 .editor-directory {
  .directory{
    margin: 0;
    padding: 0;
    .directory-item{
    list-style: none;
    display: block;
    height: 30px;
    line-height: 30px;
    text-align: center;
    background-color: #fff;
  }
  .directory-item:hover {
    background-color: #e4e5e6;
  }
  }
 }
   .directory-active {
    color: #409eff;
   }



</style>