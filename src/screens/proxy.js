const $ = (id) => document.getElementById(id) 
let language = window.electronAPI.language

$('accButton').addEventListener('click', () => { sendProxyConfig() })
$('decButton').addEventListener('click', () => { window.close() })

$('header').textContent = language.proxy
$('hostTxt').textContent = language.host
$('portTxt').textContent = language.port
$('protoTxt').textContent = language.proto
$('enableTxt').textContent = language.enable
$('proxyDescription').textContent = language.proxyDescription
$('enableHelp').textContent = language.proxyEnableHelp
$('accButton').textContent = language.save
$('decButton').textContent = language.cancel

window.electronAPI.onRecieveProxy((_event, proxy) => {
  $('hostInput').value = proxy.host
  $('portInput').value = proxy.port
  $('protoSelect').value = proxy.proto
  $('enableSwitch').checked = proxy.proxy
})

const sendProxyConfig = () => {
  if ($('enableSwitch').checked) {
    if (!$('hostInput').value.trim()) {
      $('hostInput').setCustomValidity(language.proxyHostRequired)
      $('hostInput').reportValidity()
      return
    }

    $('hostInput').setCustomValidity('')
    if (!$('portInput').checkValidity()) {
      $('portInput').reportValidity()
      return
    }
  }

  let proxy = {
    proxy: $('enableSwitch').checked,
    proto: $('protoSelect').value,
    host: $('hostInput').value,
    port: $('portInput').value
  }

  window.electronAPI.sendProxyConfig(proxy)
  window.close()
}