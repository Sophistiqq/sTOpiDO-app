import { writable } from 'svelte/store';

const toastMessage = writable('');
let timeoutId: NodeJS.Timeout | null = null;

function showToast(msg: string) {
  if (timeoutId) {
    clearTimeout(timeoutId);
  }
  toastMessage.set(msg);
  timeoutId = setTimeout(() => {
    toastMessage.set('');
    timeoutId = null;
  }, 3000);
}

export { toastMessage, showToast };
