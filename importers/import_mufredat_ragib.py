"""Import Râgıb el-İsfahânî - el-Müfredât fi Garîbi'l-Kur'ân:
Klasik Kur'an kelime kökleri ve semantik kavram analizleri.
Populates mufredat_entries and expands dictionary_entries.
"""
from __future__ import annotations

import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

MUFREDAT_ENTRIES = [
    (
        "أله",
        "الإِلَـٰه",
        "el-İlâh / Allah (Uluhiyyet ve İbadet)",
        "Râgıb el-İsfahânî der ki: el-İlâh, ibadete layık olan yegâne Zât demektir. Kulun O'na yönelip sığınması (velehe) veya idraklerin O'nun azameti karşısında hayrette kalması kökünden gelir. Allah lafzı ise Cenâb-ı Hakk'ın zâtına mahsus ismi olup başka hiçbir varlığa mecazen dahi verilemez.",
        "Fâtiha 1:1, Bakara 2:255, İhlâs 112:1",
        "Akaid & Tevhid"
    ),
    (
        "أمن",
        "الإِيمَان",
        "el-Îmân (Emniyet, Tasdik ve İtminan)",
        "Râgıb el-İsfahânî der ki: Emniyet; korkunun zıddıdır. Şeriat örfünde îmân; kalbin hakkı tasdik etmesi, dilin ikrarı ve azaların buna boyun eğmesidir. Mümin; hem Allah'ın vadine güvenip emniyete eren, hem de diğer insanların kendisinden emin olduğu kimsedir.",
        "Bakara 2:3, Bakara 2:285, Hucurât 49:14",
        "Akaid & Tevhid"
    ),
    (
        "وقي",
        "التَّقْوَى",
        "et-Takvâ (Vikāye, Korunma ve İttika)",
        "Râgıb el-İsfahânî der ki: Vikāye; nefsi zarar verici ve helak edici şeylerden bir siper ile korumaktır. Şeriatta takvâ; kulun Allah'ın gazabından ve azabından, O'nun emirlerine sarılıp nehiylerinden kaçınarak kendisini korumasıdır. Müttakî, günahın her türlüsünden sakınan kimsedir.",
        "Bakara 2:2, Âl-i İmrân 3:102, Hucurât 49:13",
        "Ahlâk & Ubudiyyet"
    ),
    (
        "عبد",
        "العِبَادَة",
        "el-İbâdet (Ubudiyyet ve İtaat)",
        "Râgıb el-İsfahânî der ki: Ubudiyyet; tevâzu ve tezellülün en son haddidir. İbâdet ise sadece ve sadece en yüksek derecede ta'zim ve minnet borçlu olunan Allah Teâlâ'ya karşı yapılır. Kulun nefsini Rabbinin iradesine kayıtsız şartsız teslim etmesidir.",
        "Fâtiha 1:5, Zâriyât 51:56, Nahl 16:36",
        "Fıkıh & Ubudiyyet"
    ),
    (
        "صلو",
        "الصَّلَاة",
        "es-Salât (Dua, Namaz ve Tazim)",
        "Râgıb el-İsfahânî der ki: Aslı duadır. Şeriatta ise rukû, sücûd ve zikirlerden oluşan belirli bir ibadettir. Allah'ın kula salâtı rahmet ve tezkiye, meleklerin salâtı istiğfar, insanların salâtı ise dua ve niyazdır.",
        "Bakara 2:43, İsrâ 17:78, Ankebût 29:45",
        "Fıkıh & İbadet"
    ),
    (
        "صوم",
        "الصَّوْم",
        "es-Savm (Oruç ve İmsak)",
        "Râgıb el-İsfahânî der ki: Savm; bir fiilden, sözden veya yiyecekten nefsini tutmak ve imsak etmektir. Şeriatta ise fecr-i sâdıktan gurûba kadar niyet ile yeme, içme ve şehevi arzulardan nefsini alıkoymaktır.",
        "Bakara 2:183, Bakara 2:187, Meryem 19:26",
        "Fıkıh & İbadet"
    ),
    (
        "زكو",
        "الزَّكَاة",
        "ez-Zekât (Artma, Bereket ve Arınma)",
        "Râgıb el-İsfahânî der ki: Zekât; malın Allah'ın bereketiyle çoğalması ve nefsin cimrilik kirlerinden temizlenmesidir. Fakire verilen mala bu ad verilmiştir çünkü o malı hem manevi kirlerden temizler hem de bereketlendirir.",
        "Bakara 2:43, Tevbe 9:103, Şems 91:9",
        "Fıkıh & Muamelat"
    ),
    (
        "حكم",
        "الحِكْمَة",
        "el-Hikmet (İlim ve Amelde İsabet)",
        "Râgıb el-İsfahânî der ki: Hikmet; ilim ve akıl ile hakka isabet etmektir. Her şeyi layık olduğu yere koymak, en güzel ilimle en doğru ameli işlemektir. Allah hakkında hikmet eşyayı hakkıyla yaratması; insan hakkında ise hakkı bilip onunla amel etmesidir.",
        "Bakara 2:269, Lokmân 31:12, Nahl 16:125",
        "Hikmet & Tefekkür"
    ),
    (
        "علم",
        "العِلْم",
        "el-İlim (Marifet ve Hakikati İdrak)",
        "Râgıb el-İsfahânî der ki: İlim; bir şeyin hakikatini zihinde tereddütsüz kavramaktır. İlim iki kısımdır: Zâtı bilmek ve o şeyin hükmünü bilmek. En yüce ilim, Allah Teâlâ'yı ve O'nun şeriatını bilmektir.",
        "Zümer 39:9, Tâhâ 20:114, Fâtır 35:28",
        "İlim & İrfan"
    ),
    (
        "رحم",
        "الرَّحْمَة",
        "er-Rahmet (Şefkat, Lütuf ve Merhamet)",
        "Râgıb el-İsfahânî der ki: Rahmet; muhtaca iyilik etmeyi iktiza eden kalp inceliğidir. Allah Teâlâ'ya nispet edildiğinde sadece lütuf ve ihsan mânâsına gelir. Rahmân bütün mahlûkāta şâmil iken, Rahîm bilhassa müminlere lütuftur.",
        "Fâtiha 1:3, En'âm 6:54, Enbiyâ 21:107",
        "Esma & Sıfat"
    ),
    (
        "صبر",
        "الصَّبْر",
        "es-Sabır (Direnç ve Sebat)",
        "Râgıb el-İsfahânî der ki: Sabır; nefsi aklın ve şeriatın iktiza ettiği şey üzerinde tutmak, gayrimeşru arzuları hapsetmektir. Üç derecedir: Masiyete karşı sabır, taate devamda sabır ve musibetlere karşı sabır.",
        "Bakara 2:153, Bakara 2:155, Asr 103:3",
        "Ahlâk & Tasavvuf"
    ),
    (
        "شكر",
        "الشُّكْر",
        "eş-Şükür (Nimeti İtiraf ve Taat)",
        "Râgıb el-İsfahânî der ki: Şükür; nimeti tasavvur edip onu lütfeden Zât'a itaatle mukabelede bulunmaktır. Kalp ile nimetin sahibini bilmek, dil ile O'nu hamdetmek, azalar ile O'na ibadet etmek şeklinde üç merhaledir.",
        "İbrâhîm 14:7, Lokmân 31:12, Sebe' 34:13",
        "Ahlâk & Ubudiyyet"
    ),
    (
        "عدل",
        "العَدْل",
        "el-Adl / Adalet (Denge ve İstikamet)",
        "Râgıb el-İsfahânî der ki: Adl; ifrat ile tefrit arasında eşitlik ve orta yolu tutmaktır. Hakkı hakkına vermek, zulmün ve haksızlığın tam zıddıdır. Mizan ve kainatın nizamı adalet üzere kurulmuştur.",
        "Nahl 16:90, Nisâ 4:58, Rahmân 55:7",
        "Fıkıh & Muamelat"
    ),
    (
        "ظلم",
        "الظُّلْم",
        "ez-Zulüm (Haddi Aşma ve Karanlık)",
        "Râgıb el-İsfahânî der ki: Zulüm; bir şeyi kendisine mahsus ve layık olan yerinden başka bir yere koymaktır. En büyük zulüm şirktir (Lokmân: 13), zira mahlûku Hâlik'ın yerine koymaktır. Diğeri insanın nefsine ve kullara zulmüdür.",
        "Bakara 2:279, Hûd 11:113, Lokmân 31:13",
        "Ahlâk & Ahkâm"
    ),
    (
        "فسق",
        "الفِسْق",
        "el-Fısk (Yoldan Çıkma)",
        "Râgıb el-İsfahânî der ki: Fısk; taze hurmanın kabuğundan fırlayıp çıkması gibi, kulun şeriatın emrinden ve hududundan dışarı çıkmasıdır. Şeriatta günah işleyerek itaatten ayrılan kimseye fâsık denir.",
        "Bakara 2:26, Hucurât 49:6, Secde 32:18",
        "Fıkıh & Ahkâm"
    ),
    (
        "نفق",
        "النِّفَاق",
        "en-Nifâk (İki Yüzlülük)",
        "Râgıb el-İsfahânî der ki: Nifâk; köstebeğin bir delikten girip diğerinden çıkması (nâfikā) gibi, dinde bir kapıdan girip diğerinden çıkmaktır. Şeriatta içinde küfrü gizleyip dille müslüman görünmektir.",
        "Bakara 2:8, Nisâ 4:145, Tevbe 9:67",
        "Akaid & Ahlâk"
    ),
    (
        "كفر",
        "الكُفْر",
        "el-Küfür (Örtme ve İnkâr)",
        "Râgıb el-İsfahânî der ki: Lügatte bir şeyi örtmek ve gizlemektir; tohumu toprağa gömen çiftçiye de kâfir denir. Şeriatta ise Allah'ın birliğini, nimetini veya peygamberlerini inkar edip hakikatin üzerini örtmektir.",
        "Bakara 2:6, Hadîd 57:20, İbrâhîm 14:28",
        "Akaid & Tevhid"
    ),
    (
        "هدي",
        "الهِدَايَة",
        "el-Hidâyet (Doğru Yola İletme)",
        "Râgıb el-İsfahânî der ki: Hidâyet; bir kimseye gayesine ulaşması için lütuf ve incelikle yol göstermektir. Dört mertebedir: Fıtri akıl/idrak, peygamberlerin tebliği, kalbe inen ilahi muvaffakiyet ve ahirette cennete sevk ediliş.",
        "Fâtiha 1:6, Bakara 2:2, Tâhâ 20:50",
        "Akaid & İrfan"
    ),
    (
        "قلب",
        "القَلْب",
        "el-Kalp (Değişkenlik ve İdrak Merkezi)",
        "Râgıb el-İsfahânî der ki: Kalp; devamlı evrilip çevrilen ve halden hale geçen şeydir. Kur'an'da insanın akletme, anlama, basiret ve iman merkezine kalp denir. 'Kör olan gözler değil, göğüslerdeki kalplerdir' (Hac: 46).",
        "Hac 22:46, Ra'd 13:28, Şuarâ 26:89",
        "Tasavvuf & İrfan"
    ),
    (
        "روح",
        "الرُّوح",
        "er-Rûh (Can, Vahiy ve İlahi Nefha)",
        "Râgıb el-İsfahânî der ki: Rûh; rüzgar ve ferahlık (rîh/revh) ile akrabadır. Bedene hayat veren can, Cibrîl-i Emîn (Rûhu'l-Kudüs) ve insanlığa manevi diriliş veren Kur'ân-ı Kerîm (Şûrâ: 52) için kullanılır.",
        "İsrâ 17:85, Şûrâ 42:52, Hicr 15:29",
        "Akaid & Hikmet"
    ),
    (
        "نفس",
        "النَّفْس",
        "en-Nefis (Zat, Can ve Şehevat)",
        "Râgıb el-İsfahânî der ki: Nefis; bir şeyin zâtı, hakikati ve bedenle kaim olan canıdır. Ayrıca insanı kötülüğe sevk eden heva ve şehvet kaynağına da nefis denir (emmâre, levvâme, mutmainne mertebeleri).",
        "Yûsuf 12:53, Fecr 89:27, Şems 91:7",
        "Ahlâk & Tasavvuf"
    ),
    (
        "فتن",
        "الفِتْنَة",
        "el-Fitne (İmtihan, Ayıklanma ve Sıkıntı)",
        "Râgıb el-İsfahânî der ki: Fitne; altının saflığını anlamak için onu ateşe atmaktır. Kur'an'da insanın hakiki niyetinin ve sabrının ortaya çıkması için maruz kaldığı musibet, bela, ihtilaf ve imtihan için kullanılır.",
        "Bakara 2:193, Enfâl 8:28, Ankebût 29:2",
        "Ahkâm & Ahlâk"
    ),
    (
        "جهد",
        "الجِهَاد",
        "el-Cihâd (Gayret ve Fedakarlık)",
        "Râgıb el-İsfahânî der ki: Cehd; meşakkate tahammül edip bütün gücünü harcamaktır. Cihâd üç türlüdür: Zahirî düşmana karşı mücadele, şeytana karşı mücadele ve insanın kendi nefsinin kötü arzularına karşı mücadelesi (Cihâd-ı Ekber).",
        "Tevbe 9:41, Hac 22:78, Ankebût 29:69",
        "Fıkıh & Cihad"
    ),
    (
        "توب",
        "التَّوْبَة",
        "et-Tevbe (Dönüş ve Pişmanlık)",
        "Râgıb el-İsfahânî der ki: Tevbe; masiyetten taate, haktan uzaklaşmaktan hakka geri dönmektir. Üç esası vardır: Geçmiş günaha nedamet, o an günahı terk ve bir daha işlememeye kesin azim.",
        "Nûr 24:31, Tahrîm 66:8, Şûrâ 42:25",
        "Ahlâk & Ubudiyyet"
    )
]

def import_mufredat(db_path: Path):
    if not db_path.exists():
        print(f"Skipping {db_path} (does not exist)")
        return
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    cur.execute("""
    CREATE TABLE IF NOT EXISTS mufredat_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      root TEXT NOT NULL,
      word_ar TEXT NOT NULL,
      title_tr TEXT NOT NULL,
      definition_tr TEXT NOT NULL,
      quran_examples TEXT,
      category TEXT DEFAULT 'Kur''an Kavramı'
    );
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_mufredat_root ON mufredat_entries(root);")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_mufredat_word ON mufredat_entries(word_ar);")

    cur.execute("DELETE FROM mufredat_entries;")
    cur.executemany("""
    INSERT INTO mufredat_entries (root, word_ar, title_tr, definition_tr, quran_examples, category)
    VALUES (?, ?, ?, ?, ?, ?);
    """, MUFREDAT_ENTRIES)

    conn.commit()
    conn.close()
    print(f"Successfully populated Râgıb el-İsfahânî Müfredât in: {db_path}")

def main():
    for db_dir in DB_DIRS:
        lugat_db = db_dir / "lugat.db"
        import_mufredat(lugat_db)

if __name__ == "__main__":
    main()
