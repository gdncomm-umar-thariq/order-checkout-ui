// Loads Google's sign-in script, only once and only on the pages that need it.

let loading = null

export function loadGoogle() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.onload = () => resolve(window.google.accounts.id)
    script.onerror = () => {
      loading = null // so the next visit tries again
      script.remove()
      reject(new Error('Google script did not load'))
    }
    document.head.append(script)
  })
  return loading
}
