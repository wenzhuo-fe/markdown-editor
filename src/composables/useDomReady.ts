import { watch, type WatchSource,nextTick } from 'vue';

/**
 * 监听一个响应式数据，等它变化且 DOM 更新完成后执行回调
 * source: 要监听的东西（传 ref 或 getter）
 * cb:     DOM 就绪后要做的事
 */
export function useDomReady(source: WatchSource<unknown>, cb: () => void | Promise<void>) {
  watch(source, async () => {
    await nextTick();   // 等 v-html 真正刷到 DOM
    cb();
  }, { immediate: true });
}