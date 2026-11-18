import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
export interface DocumentItem {
  id: string
  title: string
  content: string
}

interface taskItem {
  id: string
  title:string
  completed:boolean
}

export const usedocumentStore = defineStore('document', () => {
  // 默认值
  let defaultDocument = {
  id: '初始id',
  title: '默认文件',
  content: ''
}
// active为展示属性
  let activeId = ref("初始id")
  //  保存数据变量
 let documentList = ref<DocumentItem[]>([defaultDocument])

 let taskList=ref<taskItem[]>([])

//  computed动态计算当前选中目标
  const activeDocument = computed(() => documentList.value.find(item => item.id === activeId.value) ?? defaultDocument)

 return {
  defaultDocument,
  documentList,
  activeId,
  activeDocument,
  taskList
 }
},{
  persist:true
})
