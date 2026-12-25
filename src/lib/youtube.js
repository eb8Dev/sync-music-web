let api
/** YouTube's player code. Call it early, so the first song starts on time. */
export function loadApi() {
  return (api ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      reject(new Error('YouTube is blocked'))
    }
    document.head.append(script)
  }))
}
