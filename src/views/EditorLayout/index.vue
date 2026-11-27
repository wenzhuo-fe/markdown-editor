
<script setup lang="ts">
import Header from './components/Header.vue'
import Editor from './components/Editor.vue'
import Preview from './components/Preview.vue'
import directory from './components/Directory.vue';
import { ref } from 'vue';
import Directory from './components/Directory.vue';
import { computed } from 'vue';
import { useFullScreen } from '@/composables/useFullScreen.ts';
const editorLayout = ref<HTMLElement | null>(null)
const {isFullscreen,isSupported,toggleFullScreen} = useFullScreen(() => editorLayout.value)

const editorRef = ref<InstanceType<typeof Editor> | null>(null)

const handleBold = () => {
  editorRef.value?.bold()
}

const handleunderLine = () => {
  editorRef.value?.underline()
}

const handleitalic = () => {
   editorRef.value?.italic()
}

const handlestrikethrough = () => {
  editorRef.value?.strikethrough()
}

const handleSubscript = () => {
  editorRef.value?.subscript()
}

const handleSuperscript = () => {
  editorRef.value?.superscript()
}

const handleBlockquote = () => {
  editorRef.value?.blockquote()
}

const handleunorderedList = () => {
  editorRef.value?.unorderedList()
}

const handleorderedList = () => {
  editorRef.value?.orderedList()
}

const handletaskList = () => {
  editorRef.value?.task()
}

const handellineCode = () => {
  editorRef.value?.linecode()
}

const handleblockCode = () => {
  editorRef.value?.blockcode()
}

const handleinsertLink = () => {
  editorRef.value?.insertLink()
}

const handleinsertphotoLink = () => {
  editorRef.value?.insertphotoLink()
}
const handleuploadImage = (file: File) => {
  editorRef.value?.uploadImage(file)
  
}

const handleCreateMermaid = (mermaidClass:string) => {
  editorRef.value?.createMermaid(mermaidClass)
}

const handleCreateKatex = (type:string) => {
  editorRef.value?.createKatex(type)
}

const handleCreateEmojy = (emojy:string) => {
  editorRef.value?.createEmojy(emojy)
}

const showCatalog =ref(false)

const handleShowCatalog = () => {
 showCatalog.value = showCatalog.value === false? true : false
}


type Mode = 'both' | 'editor' | 'preview' | 'htmlPreview'

const mode = ref<Mode>('both')


// 两个函数各两行，toggle 语义：已是该模式 → 回双栏
const onlyShowEditor = () => {
  mode.value = mode.value === 'editor' || mode.value === 'htmlPreview'? 'both' : 'editor'
}

const onlyShowPreview = () => {
  mode.value = mode.value === 'preview' ? 'editor' : 'preview'
}

const handleShowHtml = () => {
  mode.value= mode.value ==='htmlPreview'? 'editor' : 'htmlPreview'
}
// 把公共数据提升到父组件，两个组件分别控制两个功能
type ViewMode = 'render' | 'source'
  const Viewmode = ref<ViewMode>('render')

const changePreview = () => {
  Viewmode.value = 'render'
}
const changeHtml = () => {
 Viewmode.value = 'source'
}

const handleUnDo = () => {
  editorRef.value?.undo()
}

const handleReDo = () => {
  editorRef.value?.redo()
}

const handleToggleFullScreen = () => {
 toggleFullScreen()
}

const isFullsearch = ref(false)

const handleenterFullSearch = () => {
  isFullsearch.value = !isFullsearch.value
}

</script>

<template>
  <div class="editor-layout" ref="editorLayout" :class="{'fullSearch': isFullsearch}">
    <!-- 顶部工具栏 -->
    <header class="editor-header">
      <Header  :view-mode="Viewmode" @enterFullSearch="handleenterFullSearch"  @toggleFullScreen="handleToggleFullScreen" @undo="handleUnDo" @redo="handleReDo"   @change-preview="changePreview" @change-html="changeHtml" @showEditor="onlyShowEditor"  @showHtml="handleShowHtml" @showPreview="onlyShowPreview"  @showCatalog="handleShowCatalog"  @blockcode="handleblockCode" @createEmojy="handleCreateEmojy"  @createKatex="handleCreateKatex"   @createMermaid="handleCreateMermaid" @insertphotoLink="handleinsertphotoLink" @insertLink="handleinsertLink" @linecode="handellineCode"   @bold="handleBold" @underline="handleunderLine" @italic="handleitalic" @strikethrough="handlestrikethrough"   @subscript="handleSubscript"  @superscript="handleSuperscript" @blockquote="handleBlockquote"  @unorderedList="handleunorderedList"  @orderedList="handleorderedList" @taskList="handletaskList" @uploadImage="handleuploadImage" :title="editorRef?.title"  />
    </header>

    <!-- 左右编辑区域与目录 -->
    <main class="editor-main" :class="[
      `mode-${mode}`,
      { 'has-catalog': showCatalog ,}
       ]">
      <section class="editor-pane" >
        <div class="pane-header">
          <span class="pane-dot"></span>
          MARKDOWN SOURCE
        </div>
        <div class="pane-content">
          <Editor ref="editorRef"/>
        </div>
      </section>

      <section class="preview-pane">
        <div class="pane-header">
          <span class="pane-dot"></span>
          LIVE PREVIEW
        </div>
        <div class="pane-content">
          <Preview :view-mode="Viewmode" />
        </div>
      </section>
      <section class="directory-pane" >
        <div class="pane-header">
          <span class="pane-dot"></span>
          EDITOR DIRECTORY
        </div>

        <div class="pane-content">
          <Directory/>

        </div>
      </section>
      
    </main>

    <!-- 底部状态栏 -->
    <footer class="editor-footer">
      <span>Markdown Editor</span>
      <span>Ready</span>
    </footer>
  </div>
</template>

<style scoped lang="scss">

.editor-layout {
  width: 82%;
  max-width: 1633px;
  height: 700px;
  margin: 8px auto;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #ddd;

  // 顶部工具栏外框
  .editor-header {
    height: 37px;
    flex-shrink: 0;
    border-bottom: 1px solid #ddd;
    background: #fff;
  }

  // 左右编辑主体
  .editor-main {
  display: grid;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  transition: grid-template-columns .25s ease;

  // 恒定 3 个轨道！第三列平时宽 0
  grid-template-columns: 2.5fr 2.5fr 0;

  &.has-catalog {
    grid-template-columns: 2.5fr 2.5fr 1fr;   // 第三列 0 → 1fr，可插值 ✔
  }

  // mode 只改前两列的数字，轨道数始终是 3，全都能插值 ✔
  &.mode-editor {
    grid-template-columns: 1fr 0 0;

    &.has-catalog { grid-template-columns: 1fr 0 1fr; }
  }
  &.mode-preview {
    grid-template-columns: 0 1fr 0;

    &.has-catalog { grid-template-columns: 0 1fr 1fr; }
   &.mode-htmlPreview {
    grid-template-columns: 2.5fr 2.5fr 0;
    &.has-catalog {
    grid-template-columns: 2.5fr 2.5fr 1fr;   // 第三列 0 → 1fr，可插值 ✔
  }
   } 
  }
}


&.fullSearch {
  position: fixed;   /* 相对视口定位，无视滚动条和父容器 */
  inset: 0;          /* top/right/bottom/left 全为 0 → 撑满整个窗口 */
  z-index: 999;      /* 压在页面其他内容之上 */
  background: #fff;  /* 必须给底色，否则 body 背景透出来 */
   width: 100%;          // 覆盖 82
    height: 100%;         // 覆盖 700p
    max-width: none;      // 覆盖 1633px，不清的话宽度会被卡在 1633
    margin: 0;            // 覆盖 8px auto
    border: none;         // 可选：全屏态不
}
  .editor-pane,
  .preview-pane {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: #fff;
    overflow: hidden;
  }

  .editor-pane {
    border-right: 4px solid #e5e5e5;
  }
  .directory-pane {
    display: flex;
    flex-direction: column;
   
    min-width: 0;
    min-height: 0;
    background: #fff;
    overflow: hidden;
  }
  // 区域标题
  .pane-header {
    height: 36px;
    flex-shrink: 0;
    padding: 0 16px;
    display: flex;
    align-items: center;
    border-bottom: 1px solid #eee;
    font-size: 11px;
    color: #64748b;
    font-weight: 600;
  }

  .pane-content {
    flex: 1; 
    min-height: 0;
    overflow: hidden;
    border-left: 1px solid #e4e5e6;
  }

  // 底部状态栏
  .editor-footer {
    height: 36px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    border-top: 1px solid #ddd;
    font-size: 12px;
    color: #64748b;
  }
}

@media (max-width: 768px) {
  .editor-layout {
    width: 96%;
    height: calc(100vh - 16px);

    .editor-main {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr 1fr;
    }
  }
}
.editor-layout:fullscreen {
  width: 100%;
  height: 100%;
  overflow: auto;
  background: #ffffff;
}

/* 全屏时让编辑区域占满剩余空间 */
.editor-layout:fullscreen .editor-container {
  height: calc(100% - 50px);
}
</style>
