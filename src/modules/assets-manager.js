const ffbinaries = require('ffbinaries-plus')
const { exec, execFile } = require('child_process')
const fs = require('fs-extra')
const path = require('path')
const os = require('os')

const getLocalPath = require("./local-path").default
const { throwErr, logStream } = require('./throw-err')

const UPDATE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000

const YTDlpWrap = require('yt-dlp-wrap').default

class AssetsManager {
  constructor(bundledYtDlpPath) {
    this.localPath = getLocalPath("ZoomDL");
    this.configPath = path.join(this.localPath, "config.json")
    this.assetsPath = path.join(__dirname, "../..", "assets")
    this.execExt = (os.platform() === 'win32' ? '.exe' : '')
    this.bundledYtDlpPath = bundledYtDlpPath

    fs.ensureDirSync(this.localPath)

    if (!fs.existsSync(this.configPath) || !fs.readFileSync(this.configPath, "utf-8").length) {
      fs.writeFileSync(this.configPath, '{"fresh":true,"lang":"en","style":"mocha","proxy":false,"proto":"http","host":"","port":""}')
    }
     
    this.setupStyles(false)
    this.setupYtDlp()
    this.setupFFmpeg()
  }

  setupAll() {
    this.setupStyles(true)
    this.setupYtDlp()
    this.setupFFmpeg()
  }

  async setupYtDlp() {
    let ytDlpDirPath = path.join(this.localPath, "yt-dlp")
    let ytDlpExecPath = this.bundledYtDlpPath || path.join(ytDlpDirPath, "yt-dlp" + this.execExt)
    let argumentsPath = path.join(ytDlpDirPath, "arguments")
    let ffmpegPath = path.join(this.localPath, "ffmpeg")

    fs.ensureDirSync(ytDlpDirPath)

    let args = fs.existsSync(argumentsPath)
      ? fs.readFileSync(argumentsPath, 'utf-8')
      : fs.readFileSync(path.join(this.assetsPath, "arguments"), 'utf-8')
    let updatedArgs = args
      .replace(/<ffmpeg_directory>/, ffmpegPath)
      .replace(/(--ffmpeg-location\r?\n)[^\r\n]*/, `$1${ffmpegPath}`)

    if (updatedArgs !== args || !fs.existsSync(argumentsPath)) fs.writeFileSync(argumentsPath, updatedArgs)

    execFile(ytDlpExecPath, ['--version'], async (error) => {
      if (error) {
        throwErr('YT-DLP Executable Error!')

        if (this.bundledYtDlpPath) return

        if (fs.existsSync(ytDlpExecPath)) {
          fs.unlinkSync(ytDlpExecPath)
        }

        await YTDlpWrap.downloadFromGithub(ytDlpExecPath)
        return
      }

      this.checkYtDlpUpdate(ytDlpExecPath, ytDlpDirPath)
    })
  }

  checkYtDlpUpdate(ytDlpExecPath, ytDlpDirPath) {
    let lastCheckPath = path.join(ytDlpDirPath, "last-update-check")
    let lastCheck = fs.existsSync(lastCheckPath) ? Number(fs.readFileSync(lastCheckPath, 'utf-8')) : 0

    if (Date.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return

    execFile(ytDlpExecPath, ['-U'], (error, stdout) => {
      fs.writeFileSync(lastCheckPath, String(Date.now()))

      if (error) {
        throwErr('YT-DLP self-update failed: ' + error.message)
        return
      }

      if (stdout) logStream.write(`[info] ${stdout.trim()}\n`)
    })
  }

  setupFFmpeg() {
    let ffmpegDirPath = path.join(this.localPath, "ffmpeg")
    let ffmpegExecPath = path.join(ffmpegDirPath, "ffmpeg" + this.execExt)
    let ffprobeExecPath = path.join(ffmpegDirPath, "ffprobe" + this.execExt)

    exec(ffmpegExecPath, async (_error, _stdout, stderr) => {
      if (!stderr.includes('ffmpeg version')) {
        throwErr('FFMpeg Executable Error!')

        ffbinaries.downloadBinaries(['ffmpeg'], { destination: ffmpegDirPath }, (err) => { if (err) { throwErr(err) } })
      }
    })

    exec(ffprobeExecPath, async (_error, _stdout, stderr) => {
      if (!stderr.includes('ffprobe version')) {
        throwErr('FFProbe Executable Error!')

        ffbinaries.downloadBinaries(['ffprobe'], { destination: ffmpegDirPath }, (err) => { if (err) { throwErr(err) } })
      }
    })
  }

  setupStyles(force) {
    let config = JSON.parse(fs.readFileSync(this.configPath, 'utf-8'));
    let stylesPath = path.join(this.localPath, 'styles')
    let currentStylePath = path.join(stylesPath, config.style + ".css")

    if (!fs.existsSync(currentStylePath) && !fs.existsSync(path.join(stylesPath, "mocha.css"))) {
      if (!fs.existsSync(path.join(stylesPath))) {
        fs.mkdir(stylesPath, (err) => { if (err) { throwErr(err) } })
        }
        fs.copyFile(path.join(this.assetsPath, "styles", "mocha.css"), path.join(stylesPath, "mocha.css"))
      }

      if (config.fresh || force) {
        fs.readdirSync(path.join(this.assetsPath, "styles")).filter(file => { return path.extname(file) === ".css"}).forEach(e => {
          fs.copyFile(path.join(this.assetsPath, "styles", e), path.join(stylesPath, e))
        })
        fs.chmod(path.join(this.localPath, "styles"), '755')
        fs.writeFileSync(this.configPath, JSON.stringify({...config, ...{fresh: false}}))
      }
    }    
  }
  
module.exports = { default: AssetsManager }