const $ = (id) => document.getElementById(id) 
let language = window.electronAPI.language

$('dlButton').addEventListener('click', () => { downloadStart() })
$('setButton').addEventListener('click', () => { editOpen() })
$('aboutButton').addEventListener('click', () => { window.electronAPI.sendOpenAbout() })
$('locButton').addEventListener('click', () => { window.electronAPI.sendChooseDirectory() })
$('inputURL').addEventListener('input', () => {
  $('inputURL').removeAttribute('aria-invalid')
  if ($('statusRow').dataset.state === 'error') setStatus(language.ready, 'ready')
})
$('inputURL').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') downloadStart()
})

$('aboutButton').textContent = language.about
$('eyebrow').textContent = language.appTagline
$('heroTitle').textContent = language.heroTitle
$('heroDescription').textContent = language.heroDescription
$('urlTitle').textContent = language.urlLabel
$('inputURL').placeholder = language.urlPlaceholder
$('urlHelp').textContent = language.urlHelp
$('extTitle').textContent = language.extension
$('formatHelp').textContent = language.formatHelp
$('ordTitle').textContent = language.order
$('orderNone').textContent = language.orderNone
$('orderStrict').textContent = language.orderStrict
$('orderHelp').textContent = language.orderHelp
$('destinationTitle').textContent = language.destination
$('destinationHelp').textContent = language.destinationHelp
$('locButton').textContent = language.browse
$('setButton').textContent = language.editMetadata
$('dlButton').textContent = language.download

const pasteClipboardYouTubeURL = async () => {
  if ($('inputURL').value.trim()) return

  const clipboardURL = await window.electronAPI.getClipboardYouTubeURL()
  if (clipboardURL) {
    $('inputURL').value = clipboardURL
    setStatus(language.clipboardDetected, 'ready')
  }
}

window.addEventListener('focus', pasteClipboardYouTubeURL)
pasteClipboardYouTubeURL()

window.electronAPI.onDownloadFinished(() => {
  setBusy(false)
  setStatus(language.complete, 'success')
})

window.electronAPI.onDownloadError(() => {
  setBusy(false)
  setStatus(language.downloadError, 'error')
})

window.electronAPI.onRecieveProgress((_event, prog) => {
  const progress = Number.parseFloat(prog)
  if (Number.isFinite(progress)) {
    $('progressContainer').hidden = false
    $('downloadProgress').value = progress
    setStatus(`${language.downloading} ${Math.round(progress)}%`, 'busy')
  }
})

window.electronAPI.onRecieveDirectory((_event, path) => {
  $('inputLocation').value = path
})

const getYouTubeURL = () => {
  const value = $('inputURL').value.trim()

  try {
    const url = new URL(value)
    const isYouTube = url.hostname === 'youtu.be'
      || url.hostname === 'youtube.com'
      || url.hostname.endsWith('.youtube.com')

    return ['http:', 'https:'].includes(url.protocol) && isYouTube ? value : null
  }
  catch {
    return null
  }
}

const setStatus = (message, state) => {
  $('waitingLabel').textContent = message
  $('statusRow').dataset.state = state
}

const setBusy = (isBusy) => {
  $('dlButton').disabled = isBusy
  $('setButton').disabled = isBusy
  $('inputURL').setAttribute('aria-busy', `${isBusy}`)

  if (!isBusy) {
    $('progressContainer').hidden = true
    $('downloadProgress').value = 0
  }
}

const showInvalidURL = () => {
  $('inputURL').setAttribute('aria-invalid', 'true')
  $('inputURL').focus()
  setStatus(language.invalidUrl, 'error')
}

const downloadStart = () => {
  const videoURL = getYouTubeURL()
  if (!videoURL) {
    showInvalidURL()
    return
  }

  setBusy(true)
  setStatus(language.preparing, 'busy')
  window.electronAPI.sendStartDownload(videoURL, $('inputLocation').value, $('extVal').value, $('ordSelect').value)
}

const editOpen = () => {
  const videoURL = getYouTubeURL()
  if (!videoURL) {
    showInvalidURL()
    return
  }

  if (/^(?:https?:\/\/)?(?:[^/]+\.)?youtube\.com\/playlist(?:[/?#]|$)/i.test(videoURL)) {
    setStatus(language.playlistMetadataUnavailable, 'error')
    return
  }

  window.electronAPI.sendOpenEdit(videoURL)
}

setStatus(language.ready, 'ready')