const GSI_SCRIPT_ID = 'google-gsi-client'
const GSI_SRC = 'https://accounts.google.com/gsi/client'
const LOAD_TIMEOUT_MS = 5000

let pending = null

function identityApi() {
  return window.google?.accounts?.id ? window.google : null
}

export function loadGoogleIdentity() {
  const ready = identityApi()
  if (ready) return Promise.resolve(ready)
  if (pending) return pending
  pending = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = setTimeout(() => fail(new Error('Google Identity Services timed out')), LOAD_TIMEOUT_MS)

    function fail(error) {
      clearTimeout(timer)
      script.remove()
      pending = null
      reject(error)
    }

    script.addEventListener('load', () => {
      const google = identityApi()
      if (!google) {
        fail(new Error('Google Identity Services unavailable'))
        return
      }
      clearTimeout(timer)
      pending = null
      resolve(google)
    })
    script.addEventListener('error', () => fail(new Error('Google Identity Services failed to load')))
    script.id = GSI_SCRIPT_ID
    script.src = GSI_SRC
    script.async = true
    document.head.appendChild(script)
  })
  return pending
}

export function googleProfile(credential) {
  try {
    const part = credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(part), (c) => c.charCodeAt(0))))
    return {
      name: typeof claims.name === 'string' ? claims.name.trim() : '',
      email: typeof claims.email === 'string' ? claims.email.trim().toLowerCase() : '',
    }
  } catch {
    return { name: '', email: '' }
  }
}
