const fs = require('node:fs');
const path = require('node:path');

const hasCommand = (command) => (process.env.PATH || '')
  .split(path.delimiter)
  .some((directory) => fs.existsSync(path.join(directory, `${command}.exe`)));

const hasWix = process.platform === 'win32'
  && hasCommand('candle')
  && hasCommand('light');

module.exports = {
  packagerConfig: {
    asar: true,
    extraResource: ['bin'],
    ignore: [/^\/bin($|\/)/],
    icon: 'assets/images/icon',
    executableName: 'ZoomDL',
    name: 'ZoomDL',
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        authors: 'omis28ca',
        copyright: 'PMSOFT',
        description: 'An ElectronJS app for downloading music off Youtube Music',
        exe: 'ZoomDL.exe',
        name: 'ZoomDL',
        setupExe: 'ZoomDL-Setup.exe',
        setupIcon: 'assets/images/icon.ico',
        iconUrl: 'https://raw.githubusercontent.com/electron/electron/main/default_app/icon.ico',
        loadingGif: 'assets/images/loading.gif',
        title: 'ZoomDL',
      },
    },
    ...(hasWix ? [{
      name: '@electron-forge/maker-wix',
      config: {
        description: 'An ElectronJS app for downloading music off Youtube Music',
        exe: 'ZoomDL',
        icon: 'assets/images/icon.ico',
        language: 1033,
        manufacturer: 'PMSOFT',
        name: 'ZoomDL',
        shortName: 'ZoomDL',
        shortcutFolderName: 'ZoomDL',
        ui: {
          chooseDirectory: true,
        },
        UpgradeCode: 'EE709413-G446-49FC-8940-BA64D74532DD',
      },
    }] : []),
    {
      name: '@electron-forge/maker-zip',
    },
    {
      name: '@electron-forge/maker-deb',
      config: {
        options: {
          categories: ['Audio', 'Utility'],
          depends: ['python3-mutagen'],
          description: 'An app for downloading music off YouTube Music',
          homepage: 'https://github.com/PMSOFT/zoomdl',
          icon: 'assets/images/icon.ico',
          maintainer: 'PMSOFT',
          name: 'zoomdl',
          priority: 'optional',
          productName: 'ZoomDL',
          section: 'utils',
        },
      },
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {
        options: {
          categories: ['Audio', 'Utility'],
          requires: ['python3-mutagen'],
          description: 'An app for downloading music off YouTube Music',
          genericName: 'YouTube Music Downloader',
          homepage: 'https://github.com/PMSOFT/zoomdl',
          icon: 'assets/images/icon.ico',
          license: 'MIT',
          name: 'zoomdl',
          productDescription: 'An app for downloading music off YouTube Music',
          productName: 'ZoomDL',
        }
      }
    },
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
  ],
  publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: {
          owner: 'PMSOFT',
          name: 'zoomdl'
        },
        prerelease: false,
        draft: true
      }
    }
  ]
};