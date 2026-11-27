 <script setup lang="ts">
 import { usedocumentStore } from '@/stores/document';
import { diagramTemplates } from '@/utils/createMermaid'
import { ref,nextTick, onMounted } from 'vue';

 const documentStore = usedocumentStore()


const textareaRef = ref<HTMLTextAreaElement | null>(null)
  


// 通过位置来切割字符串
// 子传父，父再通过props传其他子
// 粗体
const bold = () => {
  // 获取ref来获取元素位置
  const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '**' + selected + '**' + after
}
// 下划线
const underline = () => {
  const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

   documentStore.activeDocument.content = before+'<u>'+selected+'<u>'+after
}

// 斜体 
const italic = () => {
   // 获取ref来获取元素位置
  const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '*' + selected + '*' + after
}
// 删除线
const strikethrough = () => {
   // 获取ref来获取元素位置
  const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '~~' + selected + '~~' + after
}
// 标题
const title = (num:number) => {

  const start = textareaRef.value?.selectionStart

  if (start === undefined) return

  const content = documentStore.activeDocument.content

  // 找到当前行的起始位置
  const lineStart = content.lastIndexOf('\n', start - 1) + 1

  // 找到当前行的结束位置
  const lineEndIndex = content.indexOf('\n', start)
  const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex

  const before = content.slice(0, lineStart)
  const selected = content.slice(lineStart, lineEnd)
  const after = content.slice(lineEnd)

  documentStore.activeDocument.content =
    before + '#'.repeat(num) + ' ' + selected + after
}
// 下标
const subscript = () => {
  const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '~' + selected + '~' + after
}

// 上标
const superscript = () => {
   const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '^' + selected + '^' + after
}
// 引用
const blockquote  = () => {
  const start = textareaRef.value?.selectionStart

  if (start === undefined) return

  const content = documentStore.activeDocument.content

  // 找到当前行的起始位置
  const lineStart = content.lastIndexOf('\n', start - 1) + 1

  // 找到当前行的结束位置
  const lineEndIndex = content.indexOf('\n', start)
  const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex

  const before = content.slice(0, lineStart)
  const selected = content.slice(lineStart, lineEnd)
  const after = content.slice(lineEnd)

  documentStore.activeDocument.content =
    before + '>' + ' ' + selected + after
}
// 无序列表
const unorderedList = () => {
   const start = textareaRef.value?.selectionStart

  if (start === undefined) return

  const content = documentStore.activeDocument.content

  // 找到当前行的起始位置
  const lineStart = content.lastIndexOf('\n', start - 1) + 1

  // 找到当前行的结束位置
  const lineEndIndex = content.indexOf('\n', start)
  const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex

  const before = content.slice(0, lineStart)
  const selected = content.slice(lineStart, lineEnd)
  const after = content.slice(lineEnd)

  documentStore.activeDocument.content =
    before + '-'+ selected + after
}
// 有序列表
const orderedList = () => {
   const start = textareaRef.value?.selectionStart

  if (start === undefined) return

  const content = documentStore.activeDocument.content

  // 找到当前行的起始位置
  const lineStart = content.lastIndexOf('\n', start - 1) + 1

  // 找到当前行的结束位置
  const lineEndIndex = content.indexOf('\n', start)
  const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex

  const before = content.slice(0, lineStart)
  const selected = content.slice(lineStart, lineEnd)
  const after = content.slice(lineEnd)

  documentStore.activeDocument.content =
    before + '1.'+ selected + after
}

// 任务列表
const task = () => {
  const start = textareaRef.value?.selectionStart

  if (start === undefined) return

  const content = documentStore.activeDocument.content

  // 找到当前行的起始位置
  const lineStart = content.lastIndexOf('\n', start - 1) + 1

  // 找到当前行的结束位置
  const lineEndIndex = content.indexOf('\n', start)
  const lineEnd = lineEndIndex === -1 ? content.length : lineEndIndex

  const before = content.slice(0, lineStart)
  const selected = content.slice(lineStart, lineEnd)
  const after = content.slice(lineEnd)

  documentStore.activeDocument.content =
    before + '- [ ] '+ selected + after
}

const linecode = () => {
   const start = textareaRef.value?.selectionStart
  const end = textareaRef.value?.selectionEnd

  if (start === undefined || end === undefined) return

  const content = documentStore.activeDocument.content
  
  // 切割成三段
  const before = content.slice(0, start)
  const selected = content.slice(start, end)
  const after = content.slice(end)

  documentStore.activeDocument.content =
    before + '`' + selected + '`' + after
}

const blockcode = () => {
  const textarea = textareaRef.value
  if (!textarea) return
  const start = textarea?.selectionStart
  const end = textarea?.selectionEnd
  const content = textarea?.value
  
  const selectedText = content.slice(start, end)

  const before = content.slice(0, start)
  const after = content.slice(end)

  const insertText = `\`\`\`javascript\n${selectedText}\n\`\`\``

  documentStore.activeDocument.content =
    before + '\n' + insertText + '\n' + after
}



const insertLink = () => {
  const url = window.prompt('请输入链接地址')

 if (url === null) return 
  const textarea = textareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value
 
  const selectedText = content.slice(start, end)
  const before = content.slice(0, start)
  const after = content.slice(end)

  const moren = '无注释'
  const insertText = selectedText.length === 0?  `[${moren}](${url})` : `[${selectedText}](${url})` 

  documentStore.activeDocument.content =
    before + insertText + after


    nextTick(() => {
      
    textarea.focus({ preventScroll: true })
    const desc = selectedText || moren
    const urlStart = start+3+desc.length
    textarea.setSelectionRange(urlStart, urlStart + url.length)
  })
}

const insertphotoLink = () => {
  
  const textarea = textareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value

  const before = content.slice(0,start)
  const selectedText = content.slice(start,end)
  const after = content.slice(end)
 
  const text =   `![${selectedText}]()` 

  documentStore.activeDocument.content = before+text+after

  
}



const uploadImage = (file: File) => {

   const url = URL.createObjectURL(file)
  const textarea = textareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value
  
  const selectedText = content.slice(start,end)
  const before = content.slice(0,start)
  const after = content.slice(end)

  const photo = selectedText.length=== 0?  `![${file.name}](${url})` : `![${selectedText}](${url})`

  documentStore.activeDocument.content = before+photo+after

    nextTick(() => {
      
    textarea.focus()
    // TODO: setSelectionRange(?, ?)
    const desc = selectedText || file.name
   const urlStart = start + 4 + desc.length
   textarea.setSelectionRange(urlStart, urlStart + url.length)
  })
}

const createMermaid = (type:string) => {
  const tpl = diagramTemplates[type];   // 查表
  if (!tpl) return;
  
const textarea = textareaRef.value
  if (!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value

  const before = content.slice(0,start)
  const selectedText = content.slice(start,end)
  const after = content.slice(end)

  documentStore.activeDocument.content = selectedText.length===0?  before+ '\n' + tpl + '\n' + selectedText+after : before+ '\n' + tpl +'\n' +after

}
import { katexTemplates } from '@/utils/createKatex';
//katex公式
const createKatex = (type:string) => {
  const tpl = katexTemplates[type]
  if (!tpl) return 
  const textarea = textareaRef.value
  if (!textarea) return
  tpl(textarea)
}

const createEmojy = (emojy:string) => {
  const textarea = textareaRef.value
  if(!textarea) return
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value

  documentStore.activeDocument.content= content.slice(0,start) +emojy+content.slice(start,end)+content.slice(end)

}


//后退与前进逻辑
const undoStack: string[] = []   

const redoStack: string[] = []   
let last = documentStore.activeDocument.content


const onInput = () => {
 //输入，自动装进数组
 undoStack.push(last) //更新前的文本
  redoStack.length = 0
 last = documentStore.activeDocument.content //再保存更新后的文本
}

//回退
const undo = () => {
  if (!undoStack.length) return
  redoStack.push(documentStore.activeDocument.content)  //保存现在的
  documentStore.activeDocument.content = undoStack.pop()!
  last = documentStore.activeDocument.content //再保存更新后的文本
}
//前进
const redo = () => {
 
  
  if(!redoStack.length) return
  undoStack.push(documentStore.activeDocument.content)
documentStore.activeDocument.content = redoStack.pop()! 
  last = documentStore.activeDocument.content //再保存更新后的文本
}





defineExpose({ bold,underline,italic,strikethrough,title,subscript,superscript,blockquote,unorderedList,orderedList,task,linecode,blockcode,insertLink,insertphotoLink,uploadImage,createMermaid,createKatex,createEmojy,undo,redo})
 </script>
 
 <template>
  
    <div class="pane-content">
    <textarea   ref="textareaRef" v-model="documentStore.activeDocument.content" @input="onInput" class="markdown-input"></textarea>
  </div>
  
   
  

 </template>
 
 <style scoped lang="scss">
 .pane-content {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;

  .markdown-input {
    display: block;
    width: 100%;
    height: 100%;
    box-sizing: border-box;

    padding: 7px 15px;
    border: none;
    outline: none;
    resize: none;

    background: #fff;
    color: #333;
    font-size: 14px;
    line-height: 1.8;
    font-family: Consolas, Monaco, monospace;

    overflow-y: auto;
    overflow-x: hidden;
  }
}
 </style>