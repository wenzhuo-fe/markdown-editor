 import { usedocumentStore } from "@/stores/document"

 function wrapSelection(textarea: HTMLTextAreaElement, before: string, after: string) {
  const documentStore = usedocumentStore()
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const content = textarea.value

 const newContent =
    content.slice(0, start) + before +
    content.slice(start, end) +        // 选中的文本
    after +
    content.slice(end)

  documentStore.activeDocument.content = newContent

 }


 export const katexTemplates: Record<string,(textarea:HTMLTextAreaElement) => void> = {
  inlineKatex: (textarea) => wrapSelection(textarea,'$','$'),
  blockKatex: (textarea) => wrapSelection(textarea,'$$\n','\n$$')
 }