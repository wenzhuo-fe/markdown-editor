//浏览器全屏

import { ref } from "vue"
import { onMounted,onBeforeUnmount } from "vue"
export const useFullScreen = (target: () => HTMLElement | null) => {
  
  const isFullscreen = ref(false) //判断是否处于全屏

 
  const isSupported = ref(false)  // 是否支持全屏

  // 同步浏览器真实全屏状态//不止点击按钮也可以改变全屏，所有状态必须同步
  const updateFullscreen = () => {
    isFullscreen.value =
      document.fullscreenElement === target()
  }
  

  const enterFullScreen = async() => {
    const element = target()
    if (!element) return

    if (!isSupported.value) {
       console.warn('当前浏览器不支持全屏功能')
      return
    }
    try {
      if (document.fullscreenElement) {
        return
      }
      await element?.requestFullscreen()
    }
  catch(error) {
     console.error('进入全屏失败：', error)
  }
  
  }



  const exitFullScreen = async() => {
    if (!document.fullscreenElement)  return
      
    try {
     await document.exitFullscreen()
     
    }

    catch(error) {
      console.error('退出全屏失败',error)
    }
  }

  //切换全屏
  const toggleFullScreen = async() => {
    if(!isFullscreen.value) {
     
        await enterFullScreen()
      
     
    }
    else {
      await exitFullScreen()
    }

  }

   onMounted(() => {
    isSupported.value =
      document.fullscreenEnabled &&
      typeof document.documentElement.requestFullscreen === 'function'

    document.addEventListener(
      'fullscreenchange',
      updateFullscreen
    )

    updateFullscreen()
  })

  onBeforeUnmount(() => {
    document.removeEventListener(
      'fullscreenchange',
      updateFullscreen
    )
  })
 return {
    isFullscreen,
    isSupported,
    enterFullScreen,
    exitFullScreen,
    toggleFullScreen
 }

}