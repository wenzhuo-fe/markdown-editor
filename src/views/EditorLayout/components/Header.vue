 <script setup lang="ts">
import { ref,reactive, watch } from 'vue';
 
import { usedocumentStore } from '@/stores/document';
const documentStore = usedocumentStore()

import { useDropdown } from '@/composables/usedropDown'
import { computed } from 'vue';
//解析所用import
import mermaid from 'mermaid'
import * as echarts from 'echarts'
//封装函数的公共部分
import { useDomReady } from '@/composables/useDomReady'
import JSON5 from 'json5'
import { onUnmounted } from 'vue'
import { nextTick } from 'vue';
// 每一个下拉菜单都调用一次函数
const dropdown1   = useDropdown()
const dropdown2   = useDropdown()
const dropdown3   = useDropdown()
const dropdown4   = useDropdown()
const dropdown5   = useDropdown()
const dropdown6   = useDropdown()
const dropdown7 = useDropdown()
const dom1 = useDropdown()
const dom2 = useDropdown()
const fileInputRef = ref<HTMLInputElement>()
const sizingInputRef = ref<HTMLInputElement>()
// props方法 通过传递兄弟组件含参函数
interface Props {
  title?: (num: number) => void
}


const props = defineProps<Props>()


 const emit = defineEmits(['bold','enterFullSearch','toggleFullScreen','undo','redo','underline','italic','strikethrough','subscript','superscript','blockquote','unorderedList','orderedList','taskList','linecode','blockcode','insertLink','insertphotoLink','uploadImage','createMermaid','createKatex','createEmojy','showCatalog','showEditor','showPreview','showHtml','change-preview','change-html'])
 






  // 标题点击事件
const handleClick = (event:MouseEvent) => {

  const target = event.target as HTMLElement
    const li = target.closest('li')

  if (!li) return

  const level = Number(li.dataset.level)
  console.log(level)
  props.title?.(level)
}
// 获取dom执行点击事件
const triggerUpload = () => {
  fileInputRef.value?.click()   // 手动触发文件选择框
}
// 裁剪上传
const sizingUpload = () => {
  dom1.sizingEnter()
}



const handleFileChange = (event:Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
 
  if(!file) return

  emit('uploadImage',file)
}

const cropImgUrl = ref('')  //先令引用为空

//  裁剪功能
const canvasRef = ref<HTMLCanvasElement>() // 拿到画布（DOM 元素）

// 裁剪框状态
const cropBox = reactive({ x: 28, y: -5, width: 200, height: 100 }) //裁剪框
let imgLoaded = false
let img: HTMLImageElement | null = null   // ← img 也要提为组件级（drawPreview 要用）
const drawToCanvas = () => {
  img = new Image() //内存里创建img元素
  img.src = cropImgUrl.value
  
  img.onload = () => {
    imgLoaded = true
    imgWidth = img!.width       // ← 存下来，钳制逻辑要用
    imgHeight = img!.height  
  drawPreview()
  }
}

let startX = 0, startY = 0

const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']


const onMouseDown = (e: MouseEvent) => {
  if (!imgLoaded) return  
// 记下"鼠标相对框左上角"的偏移——拖动时框和鼠标要保持这个相对位置
  startX = e.clientX - cropBox.x
  startY = e.clientY - cropBox.y

  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)

  e.preventDefault()   // 防止拖动触发图片原生拖拽/文字选中
}
// 整个方框移动逻辑
const onMouseMove = (e: MouseEvent) => {
  const newX = e.clientX - startX
   cropBox.x = Math.min(Math.max(newX,0),imgWidth-cropBox.width)
  const newY = e.clientY - startY
  cropBox.y = Math.min(Math.max(newY,0),imgHeight-cropBox.height)
  // 完事。watch 会自动重画预览，这里一行都不用多写
}

const onMouseUp = () => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}

let startBox = { x: 0, y: 0, width: 0, height: 0 }  // 框的起点快照
let resizeDir = ''                            // 这次拖的是哪个把手

const onResizeDown = (e:MouseEvent,dir:string) => {
    resizeDir = dir                 // 'se'
  startX = e.clientX              // 记下鼠标此刻的横向位置
  startY = e.clientY              // 纵向位置
  startBox = { ...cropBox }       // 把框当前的样子拍个快照（浅拷贝四个数）
  window.addEventListener('mousemove', onResizeMove) 
  window.addEventListener('mouseup', onResizeUp)
  
  e.preventDefault()
}
// 把手移动逻辑 由边来决定
const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max)  //边界公式
let imgWidth = 0
let imgHeight = 0
const onResizeMove = (e:MouseEvent) => {
  
  const dx = e.clientX - startX     // 鼠标从起点横向走了多远（右正左负）
  const dy = e.clientY - startY     // 纵向走了多远（下正上负）

   if (resizeDir.includes('e')) {
  const newW = startBox.width+dx   // 右边缘跟鼠标
 cropBox.width = Math.min(Math.max(newW,20),imgWidth-cropBox.x)
  }
  if (resizeDir.includes('s')) {
    const newH = startBox.height + dy  // 下边缘跟鼠标
 cropBox.height = Math.min(Math.max(newH,20),imgWidth-cropBox.y)
  }
  if (resizeDir.includes('w')) {
       const rightEdge = startBox.x + startBox.width   // 右边缘：定死的锚点

// 只夹 x：下限 0（不出左边），上限 rightEdge - 20（保证剩至少 20 宽）
cropBox.x = clamp(startBox.x + dx, 0, rightEdge - 20)

// width 不夹了，直接从锚点反推 —— 上限用尽时 width 自动 = 20，天然满足最小宽度
cropBox.width = rightEdge - cropBox.x
  }
  if (resizeDir.includes('n')) {
   const bottomEdge = startBox.y+startBox.height

   cropBox.y=clamp(startBox.y+dy,0,bottomEdge-20)

   cropBox.height = bottomEdge-cropBox.y
  }
}

const onResizeUp = () => {
window.removeEventListener('mousemove', onResizeMove)
  window.removeEventListener('mouseup', onResizeUp)
}
  //预览区渲染函数
  const drawPreview = () => {
  if (!img || !canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')!
  const canvas = canvasRef.value

     canvas.width = cropBox.width    
  canvas.height = cropBox.height

  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(
    img,
    cropBox.x, cropBox.y,               // sx, sy：从原图的【框位置】开始抠 ← 位置信息在这组
    cropBox.width, cropBox.height,      // sw, sh：抠【框大小】这一块
    0, 0,                               // dx, dy：贴到预览布左上角（固定不动）
    canvas.width, canvas.height         // dw, dh：铺满整个预览布
  )
}




watch(cropBox,() => drawToCanvas(),{deep:true}) //预览区实时渲染
const fileSizing = () => {
  if(cropImgUrl.value) return
  sizingInputRef.value?.click()
}

// 选择图片逻辑
const sizingFileChange = (event:Event) => {
  //先取file
   const target = event.target as HTMLInputElement
    const file = target.files?.[0]
 
    if(!file) return
 //根据file create url 
  if (cropImgUrl.value) {
    URL.revokeObjectURL(cropImgUrl.value)  //清除已有的防止内存泄露
  }

  cropImgUrl.value = URL.createObjectURL(file)
  drawToCanvas() //渲染
}
//删除图片
const removeCropImg = () => {
  if (cropImgUrl.value) {
    URL.revokeObjectURL(cropImgUrl.value)
    cropImgUrl.value = ''
     const canvas = canvasRef.value
     if (canvas) {
      const ctx = canvas.getContext('2d')!
       ctx.clearRect(0, 0, canvas.width, canvas.height)
     }
     img = null          
  imgLoaded = false   
  imgWidth = 0
  imgHeight = 0
  }
    sizingInputRef.value && (sizingInputRef.value.value = '')  // 让同一张图能重选
}

// 上传事件
const onUpload = () => {
  const canvas = canvasRef.value!
 canvas.toBlob((blob: Blob | null) => {
  if (!blob) return
  const file = new File([blob], 'crop.png', { type: 'image/png' })
  // file 和 <input type="file"> 选出来的 file 是同一个东西
  // 直接走现有的上传逻辑
  emit('uploadImage',file)
  dom1.sizingLeave()
}, 'image/png')
}



// 表格滑动逻辑 事件委托
const getIndex = (el: Element)  =>
  Array.from(el.parentElement?.children ?? []).indexOf(el);  //重点理解

const handleMouseOver = (e:MouseEvent) => {

  const target = e.target as HTMLElement | null; //收窄
  if (!target) return;

  const cell = target.closest<HTMLDivElement>('.md-editor-table-shape-col');
  if (!cell) return;

  const rowEl = cell.closest<HTMLDivElement>('.md-editor-table-shape-row');
  if (!rowEl || !rowEl.parentElement) return;

  const r = getIndex(rowEl);  // 行号
  const c = getIndex(cell);   // 列号


 document
    .querySelectorAll('.md-editor-table-shape-col')
    .forEach((col, i) => {
      const ri = Math.floor(i / 6);  // 每行 6 个，算出行号
      const ci = i % 6;
      col.classList.toggle('is-active', ri <= r && ci <= c);
    });


}

  const handleMouseLeave = (e:MouseEvent) => {

    document.querySelectorAll('.md-editor-table-shape-col.is-active')
    .forEach((el) => el.classList.remove('is-active'))
  }

// mermaid图 事件委托
const handleMermaid = (e:MouseEvent) => {

  const target = e.target as HTMLElement | null
  if(!target) return

  const li = target.closest('li')
  if(!li) return
  
  emit('createMermaid',li.dataset.type as string)

}

//katex公式

const handleKatex = (e:MouseEvent) => {
  const target = (e.target as HTMLElement).closest('li')
  if(!target) return
  emit('createKatex',target.dataset.type)
}

const handleEmojy = (e:MouseEvent) => {
  const target = (e.target as HTMLElement).closest('li')
  if(!target) return
  console.log(target.textContent);
  emit('createEmojy',target.textContent)
}


//打印
const pdfCaptureRef = ref<HTMLElement | null>(null)
import { renderMarkdown } from '@/utils/renderMarkdown';

const preview = computed(() => (renderMarkdown(documentStore.activeDocument.content)))

import { useChartRender } from '@/composables/useChartRender';
// mermaid + echarts 渲染与销毁，全在这一个 composable 里
useChartRender(preview, pdfCaptureRef,dom2.visible);

const printing = ref(false);
//导出打印
const handlePrint = () => {
  if (printing.value) return;
  printing.value = true;

  const preview = pdfCaptureRef.value;
  if (!preview) {
    printing.value = false;
    return;
  }

  const clone = preview.cloneNode(true) as HTMLElement;
  clone.classList.add('print-clone');
  document.body.appendChild(clone);

  // 不再动 #app 的内联样式，只给 body 挂个标记类
  document.body.classList.add('printing');

  const restore = () => {
    clone.remove();
    document.body.classList.remove('printing');
    printing.value = false;
    window.onafterprint = null;
  };

  window.onafterprint = restore;
  window.print();
  restore();
};

//文件的保存

const handleStore = () => {
const id = crypto.randomUUID()
  const newStore = {
    id: id,
    title:'',
    content: documentStore.activeDocument.content
  }
 
 const title =  prompt('请输入名称')
 if(!title) return
 newStore.title = title
  documentStore.documentList.push(newStore)
  documentStore.activeDocument.content = ''
}

//active切换逻辑
type Mode = 'fst' | 'fstsec' | 'third' | 'nothing'

const mode = ref<Mode>('fst')


  const firSelected = () => {
    mode.value = mode.value==='fst' || mode.value==='fstsec'?  'nothing' : 'fst'
    emit('showEditor')
    emit('change-preview')
  }

  const twoSelected = () => {
    mode.value = mode.value === 'fstsec'? 'nothing' : 'fstsec'
    emit('showPreview')
  }

  const thirdSelected = () => {
    mode.value = mode.value === 'third'? 'nothing' : 'third'
    emit('showHtml')
    emit('change-html')
  }

  


 </script>
 
 <template>
  
   <div class="md-editor-toolbar-wrapper">
    <div class="md-editor-toolbar">
      <!-- 左侧工具栏 -->
      <div class="md-editor-toolbar-left">

    <button @click="emit('bold')" class="md-editor-toolbar-item" title="加粗" aria-label="加粗" type="button" ><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bold md-editor-icon" aria-hidden="true"><path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"></path></svg><!----></button>
   <button @click="emit('underline')" class="md-editor-toolbar-item" title="下划线" aria-label="下划线" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-underline md-editor-icon" aria-hidden="true"><path d="M6 4v6a6 6 0 0 0 12 0V4"></path><line x1="4" x2="20" y1="20" y2="20"></line></svg><!----></button>
   <button @click="emit('italic')" class="md-editor-toolbar-item" title="斜体" aria-label="斜体" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-italic md-editor-icon" aria-hidden="true"><line x1="19" x2="10" y1="4" y2="4"></line><line x1="14" x2="5" y1="20" y2="20"></line><line x1="15" x2="9" y1="4" y2="20"></line></svg><!----></button>
   <button @click="emit('strikethrough')" class="md-editor-toolbar-item" title="删除线" aria-label="删除线" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-strikethrough md-editor-icon" aria-hidden="true"><path d="M16 4H9a3 3 0 0 0-2.83 4"></path><path d="M14 12a4 4 0 0 1 0 8H6"></path><line x1="4" x2="20" y1="12" y2="12"></line></svg><!----></button>
        <!-- 分隔线 -->
        <div class="md-editor-divider"></div>

        <!-- 下拉菜单 -->
        <div    @mouseenter="dropdown1.enter" @mouseleave="dropdown1.leave" class="md-editor-title-wrapper">
          <button   class="md-editor-toolbar-item" title="标题" aria-label="标题" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heading md-editor-icon" aria-hidden="true"><path d="M6 12h12"></path><path d="M6 20V4"></path><path d="M18 20V4"></path></svg><!----></button>
        <div  v-if="dropdown1.visible.value"  class="md-editor-dropdown md-editor-dropdown-hidden" style="inset-block-start: 28.9815px; inset-inline-start: 130.481px;"><div class="md-editor-dropdown-overlay"><ul class="md-editor-menu" role="menu" @click="handleClick"><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="1">一级标题</li><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="2">二级标题</li><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="3">三级标题</li><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="4">四级标题</li><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="5">五级标题</li><li class="md-editor-menu-item md-editor-menu-item-title" role="menuitem" tabindex="0" data-level="6">六级标题</li></ul></div></div>
        </div>
          <!-- 下拉菜单完 -->
        <button @click="emit('subscript')" class="md-editor-toolbar-item" title="下标" aria-label="下标" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-subscript md-editor-icon" aria-hidden="true"><path d="m4 5 8 8"></path><path d="m12 5-8 8"></path><path d="M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"></path></svg><!----></button>
        <button  @click="emit('superscript')" class="md-editor-toolbar-item" title="上标" aria-label="上标" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-superscript md-editor-icon" aria-hidden="true"><path d="m4 19 8-8"></path><path d="m12 19-8-8"></path><path d="M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06"></path></svg><!----></button>
        <button @click="emit('blockquote')" class="md-editor-toolbar-item" title="引用" aria-label="引用" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-quote md-editor-icon" aria-hidden="true"><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"></path><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"></path></svg><!----></button>
        
        <button  @click="emit('unorderedList')"  class="md-editor-toolbar-item" title="无序列表" aria-label="无序列表" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list md-editor-icon" aria-hidden="true"><path d="M3 5h.01"></path><path d="M3 12h.01"></path><path d="M3 19h.01"></path><path d="M8 5h13"></path><path d="M8 12h13"></path><path d="M8 19h13"></path></svg><!----></button>

        <button  @click="emit('orderedList')"  class="md-editor-toolbar-item" title="有序列表" aria-label="有序列表" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-ordered md-editor-icon" aria-hidden="true"><path d="M11 5h10"></path><path d="M11 12h10"></path><path d="M11 19h10"></path><path d="M4 4h1v5"></path><path d="M4 9h2"></path><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"></path></svg><!----></button>

        <button @click="emit('taskList')"   class="md-editor-toolbar-item" title="任务列表" aria-label="任务列表" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-todo md-editor-icon" aria-hidden="true"><path d="M13 5h8"></path><path d="M13 12h8"></path><path d="M13 19h8"></path><path d="m3 17 2 2 4-4"></path><rect x="3" y="4" width="6" height="6" rx="1"></rect></svg><!----></button>
        <div class="md-editor-divider"></div>
        <button @click="emit('linecode')"  class="md-editor-toolbar-item" title="行内代码" aria-label="行内代码" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-code md-editor-icon" aria-hidden="true"><path d="m16 18 6-6-6-6"></path><path d="m8 6-6 6 6 6"></path></svg><!----></button>
        <button @click="emit('blockcode')"  class="md-editor-toolbar-item" title="块级代码" aria-label="块级代码" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-code lucide-code-square md-editor-icon" aria-hidden="true"><path d="m10 9-3 3 3 3"></path><path d="m14 15 3-3-3-3"></path><rect x="3" y="3" width="18" height="18" rx="2"></rect></svg><!----></button>

        <button @click="emit('insertLink')" class="md-editor-toolbar-item" title="链接" aria-label="链接" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-link md-editor-icon" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg><!----></button>
        
        <!-- v-if -->
        <div   @mouseenter="dropdown2.enter" @mouseleave="dropdown2.leave"  class="md-editor-picture-wrapper">

        <button class="md-editor-toolbar-item" title="图片" aria-label="图片" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image md-editor-icon" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg><!----></button>
          <div    v-if="dropdown2.visible.value"  class="md-editor-dropdown md-editor-dropdown-hidden" style="inset-block-start: 28.9815px; inset-inline-start: 466.481px;"><div class="md-editor-dropdown-overlay"><ul class="md-editor-menu" role="menu"><li @click="emit('insertphotoLink')" class="md-editor-menu-item md-editor-menu-item-image" role="menuitem" tabindex="0">添加链接</li><li @click="triggerUpload" class="md-editor-menu-item md-editor-menu-item-image" role="menuitem" tabindex="0"><input
  ref="fileInputRef"
  type="file"
  accept="image/*"
  style="display: none"
  @change="handleFileChange"
/>上传图片</li><li  @click="sizingUpload" class="md-editor-menu-item md-editor-menu-item-image" role="menuitem" tabindex="0">裁剪上传</li></ul></div></div>
  <!-- 裁剪上传部分dom -->
   <!-- 黑色遮罩层 -->
   <div class="modal-overlay" v-if="dom1.visible.value">

    <div class="modal-dialog">

       <div class="modal-header">
      <span class="modal-title">裁剪图片上传</span>
      <div class="modal-actions">
        <button class="icon-btn" title="关闭" @click="dom1.sizingLeave()">✕</button>
      </div>
    </div>

    <div class="modal-body">
      <div @click="fileSizing" class="upload-panel" ref="sizingPanel">
        <input
  ref="sizingInputRef"
  type="file"
  accept="image/*"
  style="display: none"
  @change="sizingFileChange"/>
         <div v-if="cropImgUrl" class="image">
            <!-- 图片 -->
             <div class="cropimage">
          <img :src="cropImgUrl" class="crop-img" /> 
          <div @mousedown="onMouseDown" class="crop-box" :style="{
    left: cropBox.x + 'px',
   top: cropBox.y + 'px',
    width: cropBox.width + 'px',
    height: cropBox.height + 'px'
  }"> <div v-for="h in handles" :key="h" class="handle" :data-dir="h"  :class="'handle-' + h" @mousedown.stop="onResizeDown($event, h)"></div></div>

             </div>
                <!-- 删除按钮 -->
          <button class="delete-btn" @click.stop="removeCropImg" title="删除图片">
         <svg  xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash lucide-trash-2 md-editor-icon" aria-hidden="true"><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </button>
         </div>
                   <!-- 上传按钮 -->
      <div class="upload" v-else>
         <svg   xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-upload md-editor-icon" aria-hidden="true"><path d="M12 3v12"></path><path d="m17 8-5-5-5 5"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path></svg>
      </div>


      </div>
      <div class="crop-panel">
        <canvas ref="canvasRef"></canvas>
      </div>
    </div>


    <div class="modal-footer">
      <button class="primary-btn" @click="onUpload">上传</button>
    </div>

    </div>
   </div>
    </div>

        <!-- v-if -->
        <div    @mouseenter="dropdown3.enter" @mouseleave="dropdown3.leave"  class="md-editor-table-wrapper">
          <button   class="md-editor-toolbar-item" title="表格" aria-label="表格" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-table md-editor-icon" aria-hidden="true"><path d="M12 3v18"></path><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M3 9h18"></path><path d="M3 15h18"></path></svg><!----></button>
          <div   v-if="dropdown3.visible.value"  class="md-editor-dropdown md-editor-dropdown-hidden" style="inset-block-start: 28.9815px; inset-inline-start: 468.481px;"><div class="md-editor-dropdown-overlay">
            <div  @mouseover="handleMouseOver" @mouseleave="handleMouseLeave" class="md-editor-table-shape"><!--[--><div class="md-editor-table-shape-row"><!--[--><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><!--]--></div><div class="md-editor-table-shape-row"><!--[--><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><!--]--></div><div class="md-editor-table-shape-row"><!--[--><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><!--]--></div><div class="md-editor-table-shape-row"><!--[--><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><div class="md-editor-table-shape-col"><div class="md-editor-table-shape-col-default"></div></div><!--]--></div><!--]--></div></div></div>
        </div>

        <!-- v-if -->
        <div  @mouseenter="dropdown4.enter" @mouseleave="dropdown4.leave"  class="md-editor-memrmaid-wrapper">
                  <button class="md-editor-toolbar-item" title="mermaid图" aria-label="mermaid图" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-area lucide-area-chart md-editor-icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"></path></svg><!----></button>

        <div  v-if="dropdown4.visible.value"  class="md-editor-dropdown md-editor-dropdown-hidden" style="inset-block-start: 28.9815px; inset-inline-start: 536.481px;"><div class="md-editor-dropdown-overlay">
          <ul  @click="handleMermaid"   class="md-editor-menu" role="menu"><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="flowchart">流程图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="sequence">时序图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="gantt">甘特图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="class">类图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="state">状态图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="pie">饼图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="er">关系图</li><li class="md-editor-menu-item md-editor-menu-item-mermaid" role="menuitem" tabindex="0" data-type="journey">旅程图</li></ul></div></div>

        </div>
        <!-- v-if -->
        <div   @mouseenter="dropdown5.enter" @mouseleave="dropdown5.leave"  class="md-editor-katex-wrapper">
                  <button class="md-editor-toolbar-item" title="katex公式" aria-label="katex公式" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-sigma lucide-sigma-square md-editor-icon" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M16 8.9V7H8l4 5-4 5h8v-1.9"></path></svg><!----></button>

        <div  v-if="dropdown5.visible.value"   class="md-editor-dropdown md-editor-dropdown-hidden" style="inset-block-start: 28.9815px; inset-inline-start: 562.481px;"><div class="md-editor-dropdown-overlay">
          <ul class="md-editor-menu" role="menu" @click="handleKatex"><li class="md-editor-menu-item md-editor-menu-item-katex" role="menuitem" tabindex="0" data-type="inlineKatex">行内公式</li><li class="md-editor-menu-item md-editor-menu-item-katex" role="menuitem" tabindex="0" data-type="blockKatex">块级公式</li></ul></div></div>
        </div>


        <button class="md-editor-toolbar-item" title="mark" type="button"><!--[--><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-highlighter md-editor-icon" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3"></path><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"></path></svg><!----><!--]--></button>

        <!-- v-if -->
        <div   @mouseenter="dropdown6.enter" @mouseleave="dropdown6.leave" class="md-editor-emojy-wrapper">
                  <button  class="md-editor-toolbar-item" title="emoji" type="button"><!--[--><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-face-slightly-smiling lucide-smile md-editor-icon" aria-hidden="true"><path d="M15 10V9"></path><path d="M16.472 15a6 6 0 01-8.943 0"></path><path d="M9 10V9"></path><circle cx="12" cy="12" r="10"></circle></svg><!----><!--]--></button>
          <!-- 插入表情 -->
           <div class="md-editor-dropdown-overlay" v-if="dropdown6.visible.value"><div class="emoji-container">
            <ol @click="handleEmojy" class="emojis"><!--[--><li>😀</li><li>😃</li><li>😄</li><li>😁</li><li>😆</li><li>😅</li><li>😂</li><li>🤣</li><li>🥲</li><li>🤔</li><li>😊</li><li>😇</li><li>🙂</li><li>🙃</li><li>😉</li><li>😌</li><li>😍</li><li>🥰</li><li>😘</li><li>😗</li><li>😙</li><li>😚</li><li>😋</li><li>😛</li><li>😝</li><li>😜</li><li>🤪</li><li>🤨</li><li>🧐</li><li>🤓</li><li>😎</li><li>🥸</li><li>🤩</li><li>🥳</li><li>😏</li><li>😒</li><li>😞</li><li>😔</li><li>😟</li><li>😕</li><li>🙁</li><li>👻</li><li>😣</li><li>😖</li><li>😫</li><li>😩</li><li>🥺</li><li>😢</li><li>😭</li><li>😤</li><li>😠</li><li>😡</li><li>🤬</li><li>🤯</li><li>😳</li><!--]--></ol></div></div>
        </div>

        <button @click="dom2.sizingEnter"  class="md-editor-toolbar-item" title="导出为PDF" type="button"><!--[--><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-printer md-editor-icon" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"></path><rect x="6" y="14" width="12" height="8" rx="1"></rect></svg><!----><!--]--></button>
        <div class="modal-overlay" v-if="dom2.visible.value">
          <div class="export-panel">

    <div class="export-header">
      <span class="export-title">导出为PDF</span>
      <button class="export-close" @click="dom2.sizingLeave">×</button>
    </div>

    <div class="export-body">
      
      <div ref="pdfCaptureRef" class="export-preview">
        <div v-html="preview">

        </div>
      </div>
    </div>

    <div class="export-footer">
      <button  @click="handlePrint" class="btn-export">导出</button>
    </div>

  </div>
        </div>
        
        <div class="md-editor-divider"></div>


        <button class="md-editor-toolbar-item" @click="emit('undo')" title="后退" aria-label="后退" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-reply md-editor-icon" aria-hidden="true"><path d="M20 18v-2a4 4 0 0 0-4-4H4"></path><path d="m9 17-5-5 5-5"></path></svg><!----></button>

          <button class="md-editor-toolbar-item" @click="emit('redo')" title="前进" aria-label="前进" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-forward md-editor-icon" aria-hidden="true"><path d="m15 17 5-5-5-5"></path><path d="M4 18v-2a4 4 0 0 1 4-4h12"></path></svg><!----></button>

        <button  @click="handleStore" class="md-editor-toolbar-item" title="保存" aria-label="保存" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-save md-editor-icon" aria-hidden="true"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"></path><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"></path><path d="M7 3v4a1 1 0 0 0 1 1h7"></path></svg><!----></button>

      </div>


      <!-- 右侧工具栏 -->
      <div class="md-editor-toolbar-right">
        <button class="md-editor-toolbar-item" title="美化" aria-label="美化" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-code lucide-code-square md-editor-icon" aria-hidden="true"><path d="m10 9-3 3 3 3"></path><path d="m14 15 3-3-3-3"></path><rect x="3" y="3" width="18" height="18" rx="2"></rect></svg><!----></button>

        <button class="md-editor-toolbar-item" @click="emit('enterFullSearch')"  title="浏览器全屏" aria-label="浏览器全屏" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize-2 md-editor-icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><!----></button>

        <button class="md-editor-toolbar-item" @click="emit('toggleFullScreen')" title="屏幕全屏" aria-label="屏幕全屏" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand md-editor-icon" aria-hidden="true"><path d="m15 15 6 6"></path><path d="m15 9 6-6"></path><path d="M21 16v5h-5"></path><path d="M21 8V3h-5"></path><path d="M3 16v5h5"></path><path d="m3 21 6-6"></path><path d="M3 8V3h5"></path><path d="M9 9 3 3"></path></svg><!----></button>

        <button class="md-editor-toolbar-item md-editor-toolbar-active"  @click="firSelected"  :class="{'isActive' : mode==='fst' || mode==='fstsec'}"  title="预览" aria-label="预览" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye md-editor-icon" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg><!----></button>

        <button  class="md-editor-toolbar-item"  :class="{'isActive' : mode==='fstsec'}" @click="twoSelected" title="仅预览" aria-label="仅预览" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-view md-editor-icon" aria-hidden="true"><path d="M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2"></path><path d="M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"></path><circle cx="12" cy="12" r="1"></circle><path d="M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"></path></svg><!----></button>

        <button class="md-editor-toolbar-item"   :class="{'isActive' : mode==='third'}"    @click="thirdSelected"  title="html代码预览" aria-label="html代码预览"    type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-code-xml lucide-code-2 md-editor-icon" aria-hidden="true"><path d="m18 16 4-4-4-4"></path><path d="m6 8-4 4 4 4"></path><path d="m14.5 4-5 16"></path></svg><!----></button>

        <button  @click="emit('showCatalog')" class="md-editor-toolbar-item" title="目录" aria-label="目录" type="button"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list-tree md-editor-icon" aria-hidden="true"><path d="M8 5h13"></path><path d="M13 12h8"></path><path d="M13 19h8"></path><path d="M3 10a2 2 0 0 0 2 2h3"></path><path d="M3 5v12a2 2 0 0 0 2 2h3"></path></svg><!----></button>
        
        <a class="md-editor-toolbar-item" title="源码地址" aria-label="源码地址"  href="https://github.com/wenzhuo-fe/markdown-editor" target="_blank" rel="noopener noreferrer"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-github-icon md-editor-icon"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg></a>
      </div>
    </div>
  </div>



 </template>
 
 <style scoped lang="scss">
  .md-editor-toolbar-wrapper {
  width: 100%;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.md-editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 16px;
  box-sizing: border-box;
}

.md-editor-toolbar-left,
.md-editor-toolbar-right {
  display: flex;
  align-items: center;
}

.md-editor-toolbar-item {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  border: none;
  border-radius: 3px;
  color: #3d4856;
  cursor: pointer;
  margin: 0 2px;
  padding: 4px 6px;
  transition: all 0.3s;
  user-select: none;
  

  svg {
    width: 18px;
    
  }

  &:hover {
    background-color: #f0f1f2;
  }
}
.isActive {
  background-color: #f0f1f2;
}

.md-editor-title-wrapper,.md-editor-picture-wrapper,.md-editor-table-wrapper,.md-editor-memrmaid-wrapper,.md-editor-katex-wrapper,.md-editor-emojy-wrapper {
  position: relative;
}

.md-editor-dropdown-overlay:has(> .emoji-container) {
  position: absolute;
  left: -156px;
  top: 31px;
  z-index: 100;
}
/* 下拉菜单 */
.md-editor-dropdown {
  position: absolute;
  top: calc(100% + 5px);
  left: -27px !important;
  z-index: 100;
  padding: 5px;
  background-color: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 菜单 */
.md-editor-menu {
  
  list-style: none;
  margin: 0;
  padding: 0;
}

/* 菜单选项 */
.md-editor-menu-item {
  white-space: nowrap;      /* 1. 禁止换行 */
  overflow: hidden;         /* 2. 超出部分裁掉 */
  text-overflow: ellipsis;  /* 3. 裁掉的地方显示省略号… */
  padding: 8px 12px;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;

  &:hover {
    background-color: #f0f1f2;
  }
}
// 表格部分样式

.md-editor-dropdown:has(.md-editor-table-shape) {
  padding: 0;
  left: -50px !important;;
} //has修改单个不改变公共样式

.md-editor-table-shape {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

/* 每一行：横向排方块 */
.md-editor-table-shape-row {
  display: flex;
  gap: 4px;
}

/* 小方块：尺寸 + 颜色 */
.md-editor-table-shape-col-default       {
  width: 16px;
  height: 16px;
  background: #e5e7eb;
  border-radius: 3px;
  cursor: pointer;
  transition: background-color 0.5s; 
}

/* 悬停反馈 */
.md-editor-table-shape-col.is-active .md-editor-table-shape-col-default {
  background: #3b82f6;   /* 换成你的主题色 */
}



.md-editor-divider {
  width: 1px;
  height: 22px;
  background-color: #e5e7eb;
  margin: 0 10px;
}
 .modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
   z-index: 1000;
   .modal-dialog {
    width: 600px;
    max-width: 90vw;                 /* 改：小屏防溢出 */
    height: 380px;
    background: #fff;                /* 改：调试色还原 */
    border-radius: 8px;   
    display: flex;
    flex-direction: column;
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center; 
    padding: 14px 20px; 
    .modal-title { font-size: 15px; font-weight: 600; }
    .icon-btn {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  color: #666;
  margin-left: 8px;
}
.icon-btn:hover { color: #333; }
  }
  .modal-body {
      flex: 1;
      height: 300px;
      background-color: white;
      display: flex;
     justify-content: center;
    gap: 20px;                       /* 改：替代 space-evenly */
    align-items: center;
    padding: 0 20px;                 /* 改 */
      align-items: center;
     .crop-panel {
        flex: 1; 
        height: 260px;
         background: #f5f5f5;           /* 改 */
      cursor: pointer;               /* 改 */
    }
    .upload-panel {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
        flex: 1; 
        height: 260px;
         background: #f5f5f5;           
      cursor: pointer;
      .crop-img {
  width: 100%;
  height: 100%;
  object-fit: contain;   /* 保持比例完整显示，不裁切不变形 */
}     
  .image {
    .cropimage {
      user-select: none;
      position: relative;       
      .crop-box {
      position: absolute;
      border: 1px solid #409eff;       
      cursor: move;               
      }
    }
    .crop-box {
      position: absolute;
      .handle {
        position: absolute;
         width: 6px; height: 6px; background: #409eff;
      }
      .handle-nw { left: -3px; top: -3px; cursor: nwse-resize; }
    .handle-se { right: -3px; bottom: -3px; cursor: nwse-resize; }
    .handle-e  { right: -3px; top: 50%; margin-top: -3px; cursor: ew-resize; }
    .handle-n{top: -3px;right: 50%;margin-right: -3px;cursor: ns-resize;}
    .handle-ne{right: -3px;top: -3px;cursor:nesw-resize;}
    .handle-s{bottom: -3px;right: 50%;margin-right: -3px;cursor: ns-resize;}
    .handle-sw{left: -3px; bottom: -3px; cursor:nesw-         resize;}
    .handle-w{left: -3px; top: 50%; margin-top: -3px; cursor: ew-resize; }

    }
    button { 
      position: absolute;
      border: 1px solid  #ddd;
      border-radius: 4px;
      background-color: #fff;
      top: 1px;
      right: 1px;
      padding: 3px 5px;
    cursor: pointer;
    }
  }
    }
    }

    .modal-footer {
      display: flex;
      justify-content: center;
      padding: 14px 0 20px;
      .primary-btn {
    padding: 6px 10px;
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
      }
      .primary-btn:hover { border-color: #333; }
    }
 }
 }

 .export-panel {
  width: 800px;
  height: 600px;
  border-radius: 8px;              /* 弹窗圆角，和截图一致 */
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);  /* 立体感，不然像贴在页面上 */
  background-color: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;     
 }

 .export-header {
  display: flex;
  justify-content: space-between;
  padding:15px;
  align-items: center;
    border-bottom: 1px solid #e5e7eb;   /* 和 body 分一条线，截图里有 */
 }
 .export-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}
  .export-close {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 4px;
  background: #fff;
  color: #6b7280;
  font-size: 27px;
  line-height: 1;
  cursor: pointer;
  transition: all 0.15s;
}
.export-close:hover {
  border-color: #9ca3af;
  color: #1f2937;
}

 .export-body {
  overflow: hidden;               /* 自己不滚，滚交给里面的 preview */
  padding: 0 20px;
  flex: 1;
  .export-preview {
  height: 100%;                   /* 不再写死 53vh，跟随 body 弹性变化 */
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px 4px;
  font-size: 14px;
  line-height: 1.7;
  color: #374151;
}
 }
.export-preview li:has(input[type="checkbox"]) {
  list-style: none;
}

.export-preview blockquote {
  margin: 12px 0;
  padding: 8px 16px;
  border-left: 4px solid #409eff;
  background: #f5f6f7;
  color: #666;
}

.export-preview code:not(pre code) {
  padding: 2px 5px;
  margin: 0 2px;
  background-color: #f1f1f1;
  border-radius: 4px;
  color: #c7254e;
  font-family: Consolas, Monaco, monospace;
  font-size: 0.9em;
}

.export-preview pre {
  margin: 16px 0;
  padding: 16px;
  overflow-x: auto;
  background-color: #f6f8fa;
  border: 1px solid #d1d9e0;
  border-radius: 6px;
  line-height: 1.6;
  font-size: 14px;
}

.export-preview pre code {
  padding: 0;
  margin: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  color: #24292f;
  font-family: Consolas, Monaco, 'Courier New', monospace;
  font-size: inherit;
  line-height: inherit;
  white-space: pre;
}
.export-footer {
  padding: 14px 20px;
  border-top: 1px solid #e5e7eb;   /* 和 body 分一条线 */
  display: flex;
  justify-content: center;
}

.btn-export {
  padding: 8px 24px;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
  background: #ffffff;            /* 主色，和编辑器主题色统一的话更好 */
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;
}
.btn-export:hover {
  background: #e5e7eb;
}
.btn-export:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}
.emoji-container {
  border: 1px solid #e6e6e6;
  padding: 5px;
  background-color: #fff;
  ol {
  display: grid;
  grid-template-columns: repeat(11, 1fr);
 border: 1px solid #e6e6e6;
  margin: 0;        
  padding: 0;      
       li{
        background-color: #fff;
    list-style: none;aspect-ratio: 1;          /* 强制正方形格子，表情不变形 */
  display: grid;            /* 格子内部也用 grid 居中，一行搞定 */
  place-items: center;      /* 水平垂直双居中 */
  font-size: 20px;
  cursor: pointer;
  border: 1px solid #e6e6e6;
  }
  li:hover {
  background: #f0f0f0;
}
  }                                 
}


 </style>