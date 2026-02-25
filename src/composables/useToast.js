import { ref } from 'vue'

const toast = ref(null)
let timer = null

export function useToast() {
  function show(message, type = 'success') {
    if (timer) clearTimeout(timer)
    toast.value = { message, type }
    timer = setTimeout(() => { toast.value = null }, 3000)
  }

  return { toast, show }
}