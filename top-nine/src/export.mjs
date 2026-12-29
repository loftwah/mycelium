// Ask the host during the click. A deferred canvas.toBlob callback can run
// after the browser's user activation expires, even for a small PNG.
export function posterBytes(canvas) {
  const prefix = 'data:image/png;base64,'
  const url = canvas.toDataURL('image/png')
  if (!url.startsWith(prefix) || url.length === prefix.length) {
    throw new Error('The browser could not prepare this poster.')
  }
  const binary = atob(url.slice(prefix.length))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < bytes.length; ++i) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export function sendPoster(host, canvas) {
  return host.ui.requestBrowserAction({
    kind: 'saveFile',
    name: 'top-nine.png',
    mime: 'image/png',
    bytes: posterBytes(canvas)
  })
}
