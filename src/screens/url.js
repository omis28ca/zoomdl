const $ = (id) => document.getElementById(id) 
let language = window.electronAPI.language

$('accButton').addEventListener('click', () => { sendOnlineArt() })
$('urlInput').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') sendOnlineArt()
})

$('header').textContent = language.artworkUrl
$('urlTxt').textContent = language.artworkUrl
$('urlInput').placeholder = language.artworkUrlPlaceholder
$('urlHint').textContent = language.artworkUrlHelp
$('accButton').textContent = language.useArtwork

const sendOnlineArt = () => {
  const value = $('urlInput').value.trim()

  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported protocol')
  }
  catch {
    $('urlInput').setCustomValidity(language.invalidArtworkUrl)
    $('urlInput').reportValidity()
    return
  }

  $('urlInput').setCustomValidity('')
  window.electronAPI.sendOnlineArt(value)
  window.close()
}