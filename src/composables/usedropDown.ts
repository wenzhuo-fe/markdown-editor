
import { ref } from "vue"

import { onUnmounted } from "vue"

export const useDropdown = () => {
  let visible = ref(false)

let timer: ReturnType<typeof setTimeout>
 
const enter = () => {
  clearTimeout(timer)
 timer = setTimeout(() => {
  visible.value = true
}, 300);
}

const leave = () => {
  clearTimeout(timer)
  timer =  setTimeout(() => {
  visible.value = false
}, 300);
}

const sizingEnter = () => {
  visible.value = true
}

const sizingLeave = () => {
  visible.value = false
}

onUnmounted(() => clearTimeout(timer))
return {visible,
        enter,
        leave,
        sizingEnter,
        sizingLeave
}
}