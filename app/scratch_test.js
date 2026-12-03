const Database = require('better-sqlite3')
const path = require('path')
const os = require('os')

const quranDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'quran.db')
const tefsirDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'tefsir.db')
const catalogDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'catalog.db')
const hadisDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'hadis.db')
const lugatDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'lugat.db')
const zikirDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'zikir.db')
const kitaplarDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'library', 'kitaplar.db')
const userDbPath = path.join(os.homedir(), 'AppData', 'Roaming', 'kutuphanem', 'data', 'user.db')

const dbs = {
  catalog: new Database(catalogDbPath),
  quran: new Database(quranDbPath),
  tefsir: new Database(tefsirDbPath),
  hadis: new Database(hadisDbPath),
  lugat: new Database(lugatDbPath),
  zikir: new Database(zikirDbPath),
  kitaplar: new Database(kitaplarDbPath),
  user: new Database(userDbPath)
}

// Attach catalog to tefsir and kitaplar
dbs.tefsir.prepare(`ATTACH DATABASE '${catalogDbPath.replace(/'/g, "''")}' AS catalog`).run()
dbs.kitaplar.prepare(`ATTACH DATABASE '${catalogDbPath.replace(/'/g, "''")}' AS catalog`).run()

const question = "aga vakia süresinin fazliteni ve ilk 20 ayetini bana tefsirlerimiş ne demiş derleyip toplayıp detaylıca anlatırmısın önce vakia süresiyle alakalı bilgiler ver nüzül sebebi"

// Let's test regex and matching
console.log('Numbers match:', question.match(/(\d+)\s*(?:[-–]\s*(\d+))?/))

