const { BrowserWindow, shell } = require('electron')
const path = require('path')

class WindowManager {
  constructor(styleText) {
    this.srcRoot = path.join(__dirname, "..")
    this.projectRoot = path.join(__dirname, "../..")
    this.basicConfig = {
      titleBarStyle: 'hidden',
      titleBarOverlay: {
        color: '#00000000',
        symbolColor: '#707070',
        height: 45,
      },
      show: false,
      webPreferences: {
        preload: path.join(this.srcRoot, "preload.js")
      },
      removeMenu: true,
      icon: path.join(this.projectRoot, "assets", "images", "icon.png")
    }
    this.styleText = styleText
  }

  async createMain(defaultDirectory) {
    this.main = new BrowserWindow({
      ...{
        width: 920,
        height: 760,
        minWidth: 640,
        minHeight: 620,
        menuBarVisible: false,
        sandbox: false
      }, ...this.basicConfig
    })

    this.main.loadFile(path.join(this.srcRoot, "screens", "index.html"))
    this.main.on('ready-to-show', () => {
      this.main.webContents.send('sendDirectory', defaultDirectory)
      this.main.show()
    })
    this.mainCSSkey = await this.main.webContents.insertCSS(this.styleText)
  }

  createAbout() {
    if (this.about && !this.about.isDestroyed()) {
      this.about.focus()
      return
    }

    this.about = new BrowserWindow({
      ...{
        width: 640,
        height: 720,
        minWidth: 480,
        minHeight: 560,
        resizable: true,
        title: this.language.about,
        parent: this.main,
        modal: true,
      }, ...this.basicConfig
    })

    this.about.loadFile(path.join(this.srcRoot, "screens", "about.html"))
    this.about.on('ready-to-show', () => { this.about.show() })
    this.about.webContents.setWindowOpenHandler(({ url }) => {
      shell.openExternal(url)
      return { action: 'deny' }
    })
    this.about.on('close', () => {
      this.main.focus();
    })
    this.about.webContents.insertCSS(this.styleText)
  }

  createProxy(config) {
    if (this.proxy && !this.proxy.isDestroyed()) {
      this.proxy.focus()
      return
    }

    this.proxy = new BrowserWindow({
      ...{
        width: 540,
        height: 560,
        minWidth: 420,
        minHeight: 480,
        resizable: true,
        title: this.language.proxy,
        parent: this.about,
        modal: true,
      }, ...this.basicConfig
    })

    this.proxy.loadFile(path.join(this.srcRoot, "screens", "proxy.html"))
    this.proxy.on('ready-to-show', () => {
      if (config.host) this.proxy.webContents.send('sendProxy', config)
      this.proxy.show()
    })
    this.proxy.on('close', () => {
      this.about.focus();
    })
    this.proxy.webContents.insertCSS(this.styleText)
  }

  createEdit() {
    if (this.edit && !this.edit.isDestroyed()) {
      this.edit.focus()
      return
    }

    this.edit = new BrowserWindow({
      ...{
        width: 760,
        height: 780,
        minWidth: 560,
        minHeight: 620,
        resizable: true,
        title: this.language.edit,
        parent: this.main,
        modal: true,
      }, ...this.basicConfig
    })

    this.edit.loadFile(path.join(this.srcRoot, "screens", "edit.html"))
    this.edit.on('ready-to-show', () => { this.edit.show() })
    this.edit.on('close', () => {
      this.main.focus();
    })
    this.edit.webContents.insertCSS(this.styleText)
  }

  createUrl() {
    if (this.url && !this.url.isDestroyed()) {
      this.url.focus()
      return
    }

    this.url = new BrowserWindow({
      ...{
        width: 580,
        height: 300,
        minWidth: 420,
        minHeight: 240,
        resizable: true,
        title: this.language.url,
        parent: this.edit,
        modal: true,
      }, ...this.basicConfig
    })

    this.url.loadFile(path.join(this.srcRoot, "screens", "url.html"))
    this.url.on('ready-to-show', () => { this.url.show() })
    this.url.on('close', () => {
      this.edit.focus();
    })
    this.url.webContents.insertCSS(this.styleText)
  }

  send(window, channel, ...args) {
    window.webContents.send(channel, ...args)
  }

  setLanguage(language) {
    this.language = language
  }

  async setStyle(styleText) {
    this.main.webContents.removeInsertedCSS(this.mainCSSkey)
    this.mainCSSkey = await this.main.webContents.insertCSS(styleText)
    this.styleText = styleText
  }
}

module.exports = { default: WindowManager }