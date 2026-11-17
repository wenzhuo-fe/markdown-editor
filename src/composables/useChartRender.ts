
import { watch, nextTick, onUnmounted, type Ref, type WatchSource } from 'vue';
import mermaid from 'mermaid';
import * as echarts from 'echarts';
import JSON5 from 'json5';

export function useChartRender(source: WatchSource<unknown>, 
  containerRef: Ref<HTMLElement | null>,
  visible?: Ref<boolean>
) {
  const instances: echarts.ECharts[] = [];

  const disposeAll = () => {
    instances.forEach((c) => c.dispose());
    instances.length = 0;
  };

  const render = async () => {
    await nextTick();
    const el = containerRef.value;
    if (!el) return;

    // mermaid：只处理未渲染过的节点
    const mermaidNodes = el.querySelectorAll<HTMLElement>('.mermaid:not([data-processed])');
    if (mermaidNodes.length) {
      await mermaid.run({ nodes: Array.from(mermaidNodes) as any });
    }

    // echarts：只处理未渲染过的节点
    el.querySelectorAll<HTMLElement>('.echarts:not([data-rendered])').forEach((dom) => {
      const option = JSON5.parse(decodeURIComponent(dom.dataset.option || '{}'));
      const chart = echarts.init(dom);
      chart.setOption(option);
      dom.dataset.rendered = 'true';
      instances.push(chart);
    });
  };

  watch(source, async () => {
    disposeAll();   // 内容变了：先清旧实例，再重渲染
    await render();
  }, { immediate: true });

if (visible) {
    watch(visible, async (v) => {
      if (v) await render();
    });
  }

  onUnmounted(disposeAll);   // 组件卸载兜底

  return { disposeAll };
}
