  <script setup lang="ts">
import { ref, computed } from 'vue';
import { usedocumentStore } from '@/stores/document';
import { renderMarkdown } from '@/utils/renderMarkdown';        
import { useDomReady } from '@/composables/useDomReady';
import { useChartRender } from '@/composables/useChartRender';

const documentStore = usedocumentStore();
const previewRef = ref<HTMLElement | null>(null);

  



const preview = computed(() => renderMarkdown(documentStore.activeDocument.content));
const renderedHtml = computed(() => (renderMarkdown(documentStore.activeDocument.content)));


// 任务列表复选框可点击
useDomReady(preview, () => {
  const domList = previewRef.value?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
  if (!domList?.length) return;
  domList.forEach((dom) => { dom.disabled = false; });
});

// mermaid + echarts 渲染与销毁，全在这一个 composable 里
useChartRender(preview, previewRef);
const props = defineProps<{ viewMode: 'render' | 'source' }>()
</script>


  <template>

    <div class="pane-content">
      <div v-if="props.viewMode === 'render'" class="markdown-preview" v-html="preview" ref="previewRef" >
        
      </div>
      <pre v-else class="markdown-preview"><code>{{ renderedHtml }}</code></pre>
    </div>
  </template>

  <style scoped lang="scss">
  .pane-content {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: hidden;

    .markdown-preview {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      padding: 16px 20px;
      overflow-y: auto;
      overflow-x: hidden;

      color: #333;
      font-size: 14px;
      line-height: 1.8;
      overflow-wrap: break-word;
      background: #fff;
      :deep(li:has(input[type="checkbox"])) {
      list-style: none;
    }
      :deep(blockquote) {
    margin: 12px 0;
    padding: 8px 16px;
    border-left: 4px solid #409eff;
    background: #f5f6f7;
    color: #666;
  }
    :deep(code:not(pre code)) {
      padding: 2px 5px;
      margin: 0 2px;
      background-color: #f1f1f1;
      border-radius: 4px;
      color: #c7254e;
      font-family: Consolas, Monaco, monospace;
      font-size: 0.9em;
    }
    :deep(pre) {
      margin: 16px 0;
      padding: 16px;
      overflow-x: auto;
      background-color: #f6f8fa;
      border: 1px solid #d1d9e0;
      border-radius: 6px;
      line-height: 1.6;
      font-size: 14px;
    }

    :deep(pre code) {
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
    }
  }

  </style>