export function toast(message: string) {
  if (typeof window !== 'undefined') {
    alert(message);
  }
}
