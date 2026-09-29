# Kütüphanem — Kişisel İslami Dijital Kütüphane

> Bu dosya projenin ana planıdır. Claude Code'a verilmek üzere hazırlandı.
> Proje klasörüne `CLAUDE.md` adıyla da kopyalanabilir.
> Bölümler zamanla genişletilecek; kullanıcı yeni istekleri bu dosyaya ekleyecek.

---

## 1. Amaç

Masaüstünde **"Kütüphanem"** ikonuyla açılan, **tamamen offline** çalışan, devasa bir İslami ilim kütüphanesi.

Temel fikir: Bir ayete bakarken 4-5 kitap açmak yerine, **dijitalde erişilebilen tüm tefsirlere** tek yerden ulaşmak ve istediklerini yan yana görebilmek. Tefsir sayısında sınır yok. Aynı mantık hadis, lügat ve zikir kitapları için de geçerli.

**Ana ilkeler**
- Offline çalışır. Veriler bir kere indirilir, bilgisayarda yerel veritabanında durur.
- Her şey aranabilir (Arapça harekesiz arama dahil).
- Kategoriler (mezhep, ekol, tür) **kullanıcı tarafından düzenlenebilir**. Sabit klasör değil, etiket sistemi.
- Yeni kaynak eklemek kolay olmalı (içe aktarma sistemi / "importer").

---

## 2. Bölümler

### 2.1 Kur'an-ı Kerim (merkez)
Diğer her şey buna bağlanır.
- Arapça metin (Osmanlı/Uthmani hattı + sade metin).
- Sure, cüz, sayfa, hizb ile gezinme.
- Kaldığın yeri hatırlama, hatim takibi.
- Bir ayete tıklayınca → o ayetin **tüm tefsirleri, ilgili hadisler, kelime lügatı** açılır.

### 2.2 Tefsir Bölümü
**Hedef:** İnternette serbestçe erişilebilen tüm tefsirler.

**Ana özellik — Ayet Karşılaştırma Ekranı**
- Ayet seçilir → sol tarafta ayet, sağda tefsirler.
- Görünüm seçenekleri: sekmeler / yan yana sütunlar / alt alta liste.
- Hangi tefsirlerin görüneceği filtrelenir (ör. "sadece Ehl-i Sünnet", "sadece işârî tefsirler", "benim favori 10'um").
- Tefsir içinde arama; bir kelimenin geçtiği tüm tefsirleri bulma.

**Etiket sistemi (kullanıcı düzenler, aşağıdakiler varsayılan öneri)**

| Etiket grubu | Değerler |
|---|---|
| Mezhep / ekol | Ehl-i Sünnet (Eş'arî, Mâtürîdî, Selefî), Şîa (İmâmiyye, Zeydiyye), Mu'tezile, İbâdiyye |
| Tür | Rivâyet, Dirâyet, İşârî/Sûfî, Fıkhî (Ahkâm), Lugavî, Muhtasar |
| Dönem | Hicri asırlara göre |
| Dil | Arapça, Türkçe, İngilizce, … |

**Hedef tefsir listesi (başlangıç önerisi)**
- *Ehl-i Sünnet:* Taberî, İbn Kesîr, Kurtubî, Fahreddin Râzî, Beyzâvî, Nesefî, Mâtürîdî (Te'vîlât), Âlûsî, Celâleyn, Begavî, Suyûtî (ed-Dürrü'l-Mensûr), İbn Atıyye, Ebüssuûd, Sa'dî, et-Tefsîrü'l-Müyesser
- *Şîa:* Tabersî (Mecmau'l-Beyân), Tabâtabâî (el-Mîzân), Kummî, Ayyâşî, Tûsî (et-Tibyân)
- *Mu'tezile:* Zemahşerî (el-Keşşâf)
- *İşârî / Sûfî:* Kuşeyrî (Letâifü'l-İşârât), Sülemî (Hakâiku't-Tefsîr), İsmail Hakkı Bursevî (Rûhu'l-Beyân)
- *İbâdiyye:* Atfeyyiş (Himyânü'z-Zâd)
- Liste genişletilecek; kaynaklarda bulunan her tefsir kataloğa eklenecek.

**Sayı sınırı yok: hedef dijitalde erişilebilen TÜM tefsirler**
Yukarıdaki liste sadece başlangıç. Asıl yöntem tefsirleri tek tek elle aramak değil, **otomatik keşif**:
1. OpenITI ve Şâmile katalog bilgisinden "tefsir" türündeki tüm eserleri listeleyen bir betik yazılır.
2. Çıkan liste `catalog.yaml`'a toplu eklenir; her biri için müellif, vefat yılı ve kaynak kaydedilir.
3. Mezhep/tür etiketleri önce otomatik önerilir, sonra kullanıcı kontrol edip düzeltir.
4. Ayet bazlı olanlar hemen karşılaştırma ekranına girer; olmayanlar Faz 5'teki segmentasyondan geçer.
5. Aynı yöntem hadis şerhleri, fıkıh ve diğer ilimler için de uygulanır.

Karşılaştırma ekranında bir anda kaç tefsir görüneceğini kullanıcının filtresi belirler. Kütüphanedeki toplam tefsir sayısının sınırı yoktur.

### 2.3 Hadis Bölümü
**Hedef:** Serbestçe erişilebilen tüm hadis kitapları.
- Kitap → Bölüm (kitâb/bâb) → Hadis yapısı.
- Hadis numarası ile doğrudan erişim.
- Tüm kitaplarda arama; aynı hadisin farklı kitaplardaki rivayetlerini bulma (ileride).
- Ayet ↔ hadis bağlantıları (ileride).
- Etiket sistemi tefsirdeki gibi.

**Hedef kitaplar (başlangıç önerisi)**
- *Kütüb-i Sitte:* Buhârî, Müslim, Ebû Dâvûd, Tirmizî, Nesâî, İbn Mâce
- *Diğer:* Muvatta, Müsned (Ahmed b. Hanbel), Dârimî, Beyhakî, Hâkim (Müstedrek), İbn Hibbân, Riyâzü's-Sâlihîn, Mişkâtü'l-Mesâbîh
- *Şîa:* Kütüb-i Erbaa (el-Kâfî, Men lâ yahduruhu'l-fakîh, Tehzîb, İstibsâr)

### 2.4 Arapça Bölümü (Lügat)
- Klasik sözlükler: Lisânü'l-Arab, el-Kâmûsü'l-Muhît, Tâcü'l-Arûs, es-Sıhâh, Mu'cemü Mekâyîsi'l-Luga, Râgıb el-İsfahânî (el-Müfredât), Lane's Lexicon (İngilizce).
- **Kök ile arama** (ör. ك ت ب).
- Kur'an ekranında **kelimeye tıkla → kök, sarf bilgisi, lügat anlamı** açılsın (kelime kelime morfoloji verisi ile).
- Harekeli / harekesiz arama.

### 2.5 Siyer ve Tarih Bölümü
**Sorun:** Siyer kitapları çok uzun ve baştan sona okumak zaman alıyor.
**Çözüm:** Kitabı sadece düz okumak yerine **olay bazlı** erişim sağlamak.

- **Olay indeksi:** Hicret, Bedir, Uhud, Hendek, Hudeybiye, Mekke'nin Fethi, Vedâ Haccı vb. Bir olaya tıklayınca tüm siyer kitaplarında o olayı anlatan bölümler **yan yana** açılır. Bu, tefsirdeki ayet karşılaştırma ekranının siyer karşılığıdır.
- **Zaman çizelgesi:** Hicri/miladi yıllara göre olaylar. Olaya tıkla → kaynaklar.
- **Şahıs indeksi:** Bir sahabiye tıkla → hakkında geçen yerler (tabakât ve siyer kitaplarından).
- **Yer indeksi / harita:** Mekke, Medine, Bedir, Taif vb.
- **Okuma modu:** Bölüm bölüm ilerleme, ilerleme çubuğu, kaldığın yer, günlük okuma hedefi.
- **Özet (opsiyonel, ileride):** İnternet varken yapay zekâ ile bölüm özeti ve Türkçe özet. Uygulamanın temeli offline kalır; bu isteğe bağlı bir eklenti olur.

**Hedef kitaplar (başlangıç önerisi):** İbn İshâk / İbn Hişâm (es-Sîretü'n-Nebeviyye), Vâkıdî (el-Megâzî), İbn Sa'd (et-Tabakâtü'l-Kübrâ), Taberî (Târîh), Belâzürî (Ensâbü'l-Eşrâf), İbn Kesîr (el-Bidâye ve'n-Nihâye), Kâdî İyâz (eş-Şifâ), Kastallânî (el-Mevâhibü'l-Ledünniyye), Zehebî (Siyeru A'lâmi'n-Nübelâ).

### 2.6 Diğer İslami İlimler (tüm ilimleri kapsayan kütüphane)
**Hedef:** "İslami ilimler" denince akla gelen her ilim dalı kütüphanede olsun.

**Ana tasarım kararı:** Her ilim için ayrı ekran yazılmaz. Uygulamada iki tür ekran olur:
1. **Özel ekranlar:** Kur'an'a veya yapıya bağlı bölümler (Tefsir karşılaştırma, Hadis, Lügat, Siyer olay indeksi, Zikir).
2. **Genel kitap okuyucu:** Diğer tüm kitaplar için tek bir okuyucu. İçindekiler, arama, not, kaldığın yer.

Böylece yeni bir ilim dalı eklemek = sadece yeni kitap + etiket eklemek. Kod değişmez.

**Derinlik ilkesi:** Uygulama ne çok derin ne yüzeysel olacak. Her ilimde temel metinler + en bilinen şerhler + birkaç başvuru eseri. Sonradan istendikçe derinleşir.

**Öncelikli ilimler ve derinlik seviyeleri**

| İlim | Seviye | İçerik (başlangıç) | Özel özellik |
|---|---|---|---|
| **Fıkıh** | Orta | Her mezhepten temel metin + meşhur şerh. *Hanefî:* Kudûrî, Hidâye, İbn Âbidîn (Reddü'l-Muhtâr), Mülteka. *Şâfiî:* Minhâc, el-Mecmû'. *Mâlikî:* Muhtasar-ı Halîl, el-Müdevvene. *Hanbelî:* el-Muğnî, Zâdü'l-Müstakni'. *Ca'ferî:* Şerâiu'l-İslâm. *Mukayeseli:* Bidâyetü'l-Müctehid, el-Fıkhu ale'l-Mezâhibi'l-Erbaa | **Konu bazlı karşılaştırma:** "Abdest", "Namaz", "Zekât" gibi bir konuya tıkla → mezheplerin o bab'ı yan yana açılır |
| **Hadis Usûlü** | Orta | İbnü's-Salâh (Mukaddime), Nüzhetü'n-Nazar (İbn Hacer), Tedrîbü'r-Râvî (Suyûtî), el-Beykûniyye | Terimler sözlüğü (sahih, hasen, zayıf, mürsel…); terime tıkla → tanımı ve kitaplarda geçtiği yerler |
| **Nahiv** | Hafif (bakmalık) | Âcurrûmiyye, Avâmil, Kâfiye, Elfiyye (İbn Mâlik), Katrü'n-Nedâ | Konu listesi (mübtedâ, haber, fâil…) ve kısa açıklamalar; Kur'an'da kelime tıklamayla bağlantı (Faz 4) |

Seviyeler kalıcı değil: `sections.yaml`'da bir ilmin seviyesi "hafif"ten "orta"ya çekilip yeni kitaplar eklenebilir.

**İlim ağacı (varsayılan, kullanıcı düzenler)**
- **Kur'an İlimleri:** Tefsir, Ulûmü'l-Kur'ân, Kıraat, Tecvid, Esbâb-ı Nüzûl, Nâsih-Mensûh, İ'râbü'l-Kur'ân
- **Hadis İlimleri:** Hadis metinleri, Şerhler (Fethu'l-Bârî, Şerhu Müslim vb.), Hadis usûlü, Ricâl / Cerh ve Ta'dîl, Mevzûât
- **Fıkıh:** Hanefî, Şâfiî, Mâlikî, Hanbelî, Ca'ferî, Zâhirî, Mukayeseli fıkıh, Fetvâlar
- **Fıkıh Usûlü ve Kavâid**
- **Akâid / Kelâm:** Eş'arî, Mâtürîdî, Selefî, Mu'tezile, Şîa kelâmı, Fırak (mezhepler tarihi)
- **Tasavvuf:** Klasik eserler, Tabakâtü's-Sûfiyye, Mektubat
- **Siyer ve Tarih:** (bkz. 2.5)
- **Tabakât ve Biyografi**
- **Arap Dili:** Nahiv, Sarf, Belâgat, Lügat (bkz. 2.4), Edebiyat
- **Mantık ve Âdâbu'l-Bahs**
- **Ahlâk ve Âdâb**
- **Dua, Zikir ve Evrâd:** (bkz. 2.7)

**Önerilen ek içerik (kütüphanede olması gerekenler)**
- **Kur'an yardımcıları:** Mu'cemü'l-Müfehres (kelime fihristi), Vâhidî (Esbâbü'n-Nüzûl), Garîbü'l-Kur'ân, İ'râbü'l-Kur'ân, Kıraat (Şâtıbiyye, en-Neşr), açık lisanslı meal karşılaştırması
- **Hadis şerhleri:** Fethu'l-Bârî, Umdetü'l-Kârî, Nevevî'nin Şerhu Müslim'i, Tuhfetü'l-Ahvezî
- **Ricâl ve garîbü'l-hadîs:** Tehzîbü'l-Kemâl, Takrîbü't-Tehzîb, Mîzânü'l-İ'tidâl, İbnü'l-Esîr (en-Nihâye)
- **Akâid:** Fıkh-ı Ekber, Akîdetü't-Tahâviyye, Akâid-i Nesefiyye ve şerhi, Emâlî
- **Fıkıh usûlü:** er-Risâle (Şâfiî), Usûlü'ş-Şâşî, el-Menâr, el-Mustasfâ, el-Muvâfakât
- **Tasavvuf ve ahlâk:** İhyâ, Risâle-i Kuşeyriyye, Kûtü'l-Kulûb, el-Hikemü'l-Atâiyye, Mektûbât
- **Dua mecmuaları:** el-Ezkâr (Nevevî), Hısnü'l-Hasîn, Esmâ-i Hüsnâ şerhleri
- **Biyografi ve coğrafya:** Vefeyâtü'l-A'yân, Tezkiretü'l-Huffâz, Mu'cemü'l-Büldân
- **Klasik medrese müfredatı:** Emsile, Binâ, Maksûd, İzzî, Merâh (sarf), Avâmil, İzhâr, Kâfiye, Molla Câmî (nahiv), Telhîs ve Muhtasarü'l-Meânî (belâgat). Bunlar ayrıca **"Medrese Yolu" okuma planı** olarak sıralanır: hangi kitaptan sonra hangisi okunur.

**Künye ve baskı bilgisi:** Her kitabın hangi basılı baskıya dayandığı ve basılı sayfa numarası saklanır. Böylece alıntı yaparken "Kurtubî, c. 3, s. 45" diye kaynak gösterilebilir.

**Çevrimiçi bağlantılar (içerik indirilmez):** TDV İslâm Ansiklopedisi gibi telifli ama ücretsiz erişilebilen kaynaklar için ilgili maddeye giden bağlantı gösterilir (internet varsa açılır).

### 2.7 Zikir ve Evrâd Bölümü
Sadece Delâilü'l-Hayrât değil, genel bir virdler rafı.
- Delâilü'l-Hayrât (**günlere göre hizb**: uygulama bugünün hizbini otomatik açar)
- Cevşenü'l-Kebîr, Hizbü'l-Bahr, Evrâd-ı Fethiyye, Evrâd-ı Bahâiyye, el-Hizbü'l-A'zam, …
- Özellikler:
  - Günlük vird listesi ve "okudum" işaretleme
  - Takvim görünümü (hangi gün ne okundu)
  - Zikir sayacı (tesbih)
  - Büyük, okunaklı Arapça font; gece modu; tam ekran okuma modu

### 2.8 Kişisel Kitaplık (PDF / EPUB)
- Kullanıcı elindeki PDF ve EPUB'ları sürükle-bırak ile ekler.
- Rafa ve etikete ayırır; kaldığı sayfa hatırlanır.
- Telifli Türkçe meal/tefsir çevirileri bu yolla eklenir (uygulamaya gömülmez).
- Metni çıkarılabilen PDF'ler de genel aramaya dahil edilir.

### 2.9 Yapay Zekâ Asistanı (lokal, Ollama)
Bilgisayarda **Ollama** ile çalışan lokal yapay zekâ. İnternet gerekmez, veriler dışarı çıkmaz.

**Ne yapacak**
- **Kütüphaneye soru sorma:** "Mezheplerin kunut duasına bakışı nedir?" → cevap kütüphanedeki kitaplardan gelir, **her cümlenin yanında kaynak (eser, cilt, sayfa)** gösterilir. Kaynağa tıklayınca o sayfa açılır.
- **Tefsir karşılaştırma özeti:** Bir ayet için seçili tefsirleri okuyup "ortak görüş ne, nerede ayrışıyorlar" özetini çıkarır.
- **Fıkıh karşılaştırma özeti:** Bir mesele için mezheplerin görüşlerini tablo halinde toplar.
- **Arapça → Türkçe çeviri ve özet:** Seçilen paragrafı çevirir; uzun siyer bölümlerini özetler.
- **Terim / kelime açıklama:** Seçili kelimenin anlamı, kökü, geçtiği yerler.
- **Araştırma defterine yardım:** Toplanan alıntılardan taslak metin çıkarma.

**Çalışma şekli: RAG (kaynaktan cevap)**
1. Soru gelir → önce kütüphanede arama yapılır (FTS5 kelime araması + vektör/anlam araması birlikte).
2. En ilgili 10-20 paragraf bulunur.
3. Model **sadece bu paragraflara dayanarak** cevap yazar ve kaynak numarası verir.
4. Kaynakta yoksa "kütüphanede bulunamadı" der; uydurmaz.

**Teknik**
| Parça | Seçim (öneri, geliştirme sırasında güncel duruma göre kontrol edilecek) |
|---|---|
| Model çalıştırıcı | Ollama (lokal API: `localhost:11434`) |
| Sohbet modeli | Varsayılan: **genel amaçlı Qwen, 14B** (ör. `qwen3:14b`, ya da o an Ollama'daki güncel genel Qwen). Ayarlardan değiştirilebilir. Not: kullanıcıda kurulu olan `qwen2.5-coder` kod odaklı; metin/Arapça işleri için genel sürüm tercih edilir |
| Bulut modu (opsiyonel) | OpenAI-uyumlu Evren endpoint'i; Base URL, API anahtarı ve model adı kullanıcı ayarlarından girilir. Daha güçlü olabilir ama internet ister ve sorular dışarı gider. Varsayılan her zaman lokal |
| Embedding modeli | `bge-m3` (**kullanıcıda kurulu ve test edildi**, 1024 boyutlu vektör, Arapça çalışıyor) |
| Vektör depolama | `sqlite-vec` (SQLite içinde) veya LanceDB |

**Donanım notu:** 7-8B parametrelik bir model için ~16 GB RAM yeterli; 14B ve üstü için 32 GB RAM veya ekran kartı (GPU) önerilir. Uygulama açılışta Ollama'nın çalışıp çalışmadığını kontrol eder; yoksa yapay zekâ bölümü devre dışı görünür, kütüphanenin geri kalanı normal çalışır.

**Kurallar**
- Cevaplar her zaman kaynaklı. Kaynaksız cümle kurmaz.
- Ekranda sabit uyarı: "Yapay zekâ hata yapabilir, kaynağı kontrol edin. Fetva yerine geçmez."
- Arapça metinlerin orijinali her zaman bir tık uzakta.

### 2.10 Ortak Özellikler
- **Genel arama:** Tüm kütüphanede tek kutudan arama, sonuçlar bölümlere göre gruplanır.
- Not alma ve vurgulama (her ayete, hadise, sayfaya not).
- Yer imleri, favoriler, son okunanlar.
- Tema: açık / koyu / sepya. Arapça font seçimi (Amiri, Scheherazade, KFGQPC vb.).
- Yedekleme: notlar ve ayarlar tek dosyaya dışa aktarılabilir.

---

## 3. Veri Kaynakları (Claude Code doğrulayacak)

> Aşağıdaki kaynaklar aday listesidir. Her birinin **hâlâ erişilebilir olduğu, formatı ve lisansı** geliştirme sırasında kontrol edilmeli.

| Bölüm | Aday kaynak | Not |
|---|---|---|
| Kur'an metni | Tanzil.net | Uthmani ve sade metin, serbest kullanım şartlı |
| Kur'an + tefsir (ayet bazlı) | quran.com API (api.quran.com) | Ayet bazlı bölünmüş tefsirler |
| Tefsir (ayet bazlı JSON) | GitHub: `spa5k/tafsir_api` | Birçok tefsir, ayet ayet |
| Klasik metinlerin geneli | **OpenITI** korpusu (GitHub) | Binlerce klasik Arapça eser: tefsir, hadis, lügat, Şîa ve diğer ekoller dahil. En büyük kaynak |
| Klasik metinler | Mektebe-i Şâmile (Shamela) | Çok geniş; format dönüşümü gerekebilir |
| Hadis (JSON) | GitHub: `fawazahmed0/hadith-api` | Kütüb-i Sitte + diğerleri, çok dilli |
| Hadis | sunnah.com API | API anahtarı gerekebilir |
| Şîa hadis | thaqalayn.net | Kontrol edilecek |
| Kelime morfolojisi | Quranic Arabic Corpus (corpus.quran.com) | Kelime kelime kök/sarf |
| Zikir kitapları | Kamuya açık Arapça metinler | Klasik metinler telifsiz |

**Önemli teknik zorluk:** OpenITI/Shamela metinleri çoğunlukla **ayet ayet bölünmüş değildir**. Karşılaştırma ekranı için bu tefsirlerin ayetlere eşlenmesi (segmentasyon) gerekir. Bu ayrı bir iş kalemidir (Faz 5). İlk etapta hazır ayet-bazlı kaynaklar (quran.com, tafsir_api) kullanılır.

**Telif notu:** Klasik Arapça eserler serbesttir. Modern Türkçe mealler ve tefsir çevirileri genelde teliflidir; bunlar uygulamaya gömülmez, kullanıcı kendi kopyasını 2.8 üzerinden ekler.

---

## 4. Teknik Mimari (öneri)

> Mimarinin en önemli hedefi **sürekli güncellenebilmek**. Bkz. Bölüm 7.

| Katman | Seçim | Neden |
|---|---|---|
| Masaüstü kabuğu | **Tauri** (alternatif: Electron) | Hafif, hızlı, Windows/Mac/Linux, masaüstü ikonu |
| Arayüz | React + TypeScript + Tailwind | Hızlı geliştirme |
| Veritabanı | **SQLite + FTS5** | Tek dosya, offline, hızlı tam metin arama |
| İçe aktarma | Python betikleri (`importers/`) | Her kaynak için ayrı importer |
| PDF/EPUB | pdf.js, epub.js | Uygulama içi okuyucu |

**Arapça arama normalizasyonu** (FTS indekslemeden önce):
- Harekeleri sil
- أ إ آ ٱ → ا
- ى → ي, ة → ه (arama indeksinde)
- Tatvîl (ـ) sil
- Orijinal metin ayrıca saklanır; ekranda her zaman orijinali gösterilir.

**Veri modeli (taslak)**
```
sources      (id, title, author, death_year_hijri, language, type, origin_url, license)
tags         (id, group, name)            -- ör. group='mezhep', name='Ehl-i Sünnet'
source_tags  (source_id, tag_id)
ayahs        (surah, ayah, text_uthmani, text_simple)
tafsir_entries (source_id, surah, ayah_from, ayah_to, text)
hadiths      (source_id, book, chapter, number, text_ar, text_tr, grade)
lexicon      (source_id, root, headword, text)
words        (surah, ayah, position, form, root, lemma, morphology)
wird_texts   (id, title, section, day_of_week, text)
books        (id, source_id, title)                     -- genel kitap okuyucu
book_sections(book_id, parent_id, sort, title, text)    -- içindekiler ağacı
sira_events  (id, name, year_hijri, place)              -- siyer olay indeksi
sira_links   (event_id, book_id, section_id)            -- olay ↔ kitap bölümü
persons      (id, name, death_year_hijri)
```

**Kullanıcı verisi ayrı dosyada (`user.db`).** Kütüphane sıfırdan yeniden kurulsa bile silinmez:
```
notes            (target_type, target_id, text, created_at)
highlights       (target_type, target_id, range, color)
bookmarks        (target_type, target_id, created_at)
reading_progress (book_id, position, updated_at)
wird_log         (date, wird_id, done)
tag_overrides    (source_id, tag_id)    -- kullanıcının etiket düzeltmeleri
```

**Klasör yapısı**
```
kutuphanem/
  app/            # Tauri + React uygulaması
  importers/      # Her kaynak için içe aktarma betiği
  data/raw/       # İndirilen ham veriler (git'e girmez)
  data/library.db # Kütüphane içeriği (her zaman yeniden üretilebilir)
  data/user.db    # Notlar, ilerleme, etiket düzeltmeleri (asla silinmez)
  backups/        # user.db'nin tarihli yedekleri
  ROADMAP.md      # Yapılacaklar / yapılanlar
  CHANGELOG.md    # Sürüm geçmişi
  catalog.yaml    # Kaynak listesi + etiketler (kullanıcı düzenler)
  sections.yaml   # Bölümler / ilimler ve ekran tipleri (ana menü buradan oluşur)
  CLAUDE.md       # Bu dosya
```

`catalog.yaml` örneği:
```yaml
- id: taberi
  title: Câmiu'l-Beyân
  author: Taberî
  death_year_hijri: 310
  tags: { mezhep: Ehl-i Sünnet, tur: Rivâyet }
  source: tafsir_api
```

---

## 4b. Depolama Stratejisi

Kütüphane büyüyecek; depolama baştan planlanır.

**4b.1 Tahmini boyutlar** (kaba tahmin, gerçek boyutlar import sırasında ölçülüp bu tabloya işlenecek)
| Parça | Tahmini boyut |
|---|---|
| Kur'an + ayet bazlı tefsirler + hadis (Faz 1-3) | 1-3 GB |
| Büyük korpus (OpenITI / Şâmile, binlerce kitap) | 10-25 GB |
| Arama indeksleri (FTS5) | Metin boyutunun ~%50-100'ü |
| Vektör indeksi (yapay zekâ) | Hepsi gömülürse 10-30 GB; seçici gömülürse çok daha az |
| Ollama modelleri | Model başına 5-20 GB |
| Kişisel PDF/EPUB | Kullanıcıya bağlı |
| **Toplam (tam kurulum)** | **~50-100 GB** |

**Kademeli büyüme:** Başlangıç 2-5 GB → orta seviye 15-30 GB → tam kurulum 50-80 GB. Hepsi aynı anda gerekmez.
**Kullanıcının durumu:** ~430 GB boş alan var; yeterli. SSD tercih edilir (HDD'de arama yavaşlar).
**Ollama modelleri** varsayılan olarak `C:\Users\<kullanıcı>\.ollama\models` altında durur; gerekirse `OLLAMA_MODELS` ortam değişkeniyle başka diske taşınır.

**4b.2 Kurallar**
1. **Veri klasörü ayarlanabilir.** Uygulama ile veri ayrı yerde durur. Ayarlardan veri klasörü seçilir (ör. `D:\Kutuphanem\data` veya harici SSD). Disk dolarsa klasör başka diske taşınıp yeni yol gösterilir.
2. **Bölümlere ayrılmış veritabanları.** Tek devasa dosya yerine: `quran.db`, `tefsir.db`, `hadis.db`, `lugat.db`, `kitaplar.db`, `vektor.db`. SQLite `ATTACH` ile birlikte kullanılır. Bir dosya bozulursa diğerleri etkilenmez; biri yeniden üretilirken diğerleri çalışır.
3. **Paket sistemi.** Her bölüm/koleksiyon bir "paket"tir (ör. "Hanefî fıkıh paketi", "Şîa tefsirleri paketi"). Ayarlar ekranında: paket listesi, her birinin boyutu, **kur / kaldır** düğmeleri. İstenmeyen paket silinip yer açılır, istenince tekrar kurulur.
4. **Ham veri silinebilir.** `data/raw/` altındaki indirilen dosyalar import sonrası silinebilir veya `zstd` ile sıkıştırılır (her zaman yeniden indirilebilir).
5. **Seçici yapay zekâ indeksi.** Vektör indeksi önce öncelikli eserler için oluşturulur (Kur'an, ana tefsirler, Kütüb-i Sitte, temel fıkıh). Kalan kitaplar kelime aramasıyla (FTS5) yapay zekâya yine sağlanır; istenirse sonradan tamamı gömülür. Vektörler `int8` nicemleme ile ~4 kat küçültülür.
6. **Disk göstergesi.** Ayarlarda: toplam kullanım, paket bazında boyut, boş alan uyarısı (ör. %10'un altına düşünce).
7. **Bakım komutu.** `VACUUM` ve indeks optimizasyonu için "Kütüphaneyi Onar / Sıkıştır" düğmesi.

**4b.3 Yedekleme**
- **Kütüphane içeriği yedeklenmek zorunda değil**, çünkü kaynaklardan her zaman yeniden üretilebilir (`catalog.yaml` + importer'lar yeterli).
- **Asıl değerli olan `user.db`** (notlar, işaretler, ilerleme, araştırma defteri). Küçük bir dosya (MB'lar mertebesi). Otomatik olarak:
  - Her gün yerel yedek (`backups/`, son 30 gün)
  - İsteğe bağlı: bulut klasörüne kopya (Google Drive / OneDrive senkron klasörü) veya USB
- Kod zaten git'te.

---

## 5. Geliştirme Fazları

**Faz 1 — İskelet (MVP)**
- Tauri uygulaması, masaüstü ikonu, `sections.yaml`'dan oluşan ana menü.
- `library.db` / `user.db` ayrımı, migration sistemi ve git baştan kurulur (Bölüm 7).
- Ayarlanabilir veri klasörü ve bölümlere ayrılmış veritabanı yapısı baştan kurulur (Bölüm 4b).
- Kur'an metni içe aktarımı ve okuma ekranı.
- Ayet bazlı hazır kaynaklardan **5-10 tefsir** ve ayet karşılaştırma ekranı.

**Faz 2 — Tefsir kataloğu**
- `catalog.yaml` + etiket sistemi + filtreler.
- Erişilebilen tüm ayet-bazlı tefsirlerin içe aktarılması.
- Tefsirlerde tam metin arama.

**Faz 3 — Hadis**
- Hadis kitaplarının içe aktarılması, gezinme, arama.

**Faz 4 — Lügat + kelime tıklama**
- Klasik sözlükler, kök araması, Kur'an'da kelimeye tıklayınca morfoloji + lügat.

**Faz 5 — Büyük korpus (OpenITI / Shamela)**
- Toplu içe aktarma; ayet bazlı olmayan tefsirlerin ayetlere eşlenmesi (segmentasyon).
- Bu sayede Şîa, İbâdî, işârî vb. tüm ekollerin tefsirleri karşılaştırma ekranına girer.

**Faz 6 — Zikir & Evrâd**
- Delâilü'l-Hayrât günlük hizb, diğer virdler, takvim, sayaç.

**Faz 7 — Siyer, fıkıh ve diğer ilimler**
- Genel kitap okuyucu (içindekiler + arama + not).
- `konu_karsilastirma` ekranı: fıkıhta mezhep karşılaştırma, siyerde olay karşılaştırma.
- Hadis Usûlü terimler sözlüğü, Nahiv konu listesi.
- İlim ağacı ve toplu kitap içe aktarımı.
- Siyer olay indeksi, zaman çizelgesi, şahıs indeksi.

**Faz 8 — Yapay zekâ (Ollama)**
- Ollama bağlantısı, model seçimi, sohbet paneli.
- Embedding + vektör indeksi (önce öncelikli eserler).
- Kaynaklı soru-cevap, tefsir/fıkıh karşılaştırma özeti, çeviri.

**Faz 9 — Kişisel kitaplık ve cila**
- PDF/EPUB rafı, notlar, yedekleme, temalar, genel arama.

---

## 6. Claude Code İçin Çalışma Kuralları

- Her fazı ayrı bitir, çalışır halde bırak, sonra sonrakine geç.
- Her değişiklikte Bölüm 7'deki güncelleme kurallarına uy (katman ayrımı, migration, yedek, git).
- Bir kaynağı içe aktarmadan önce: erişilebilir mi, format ne, lisans ne → kontrol et ve `catalog.yaml`'a not düş.
- Ham veriler `data/raw/` altına; asla git'e ekleme (çok büyük).
- Arapça metinde harekeleri ve orijinal yazımı **asla bozma**; normalizasyon sadece arama indeksi için.
- Kaynak bilgisi (eser, müellif, vefat tarihi, kaynak URL) her kayıtla birlikte saklansın.
- Kullanıcı Türkçe konuşuyor; arayüz Türkçe olacak.

---

## 7. Sürekli Güncelleme Stratejisi

Bu uygulama hiç bitmeyecek, sürekli büyüyecek. Mimari buna göre kurulur.

**7.1 Üç katman birbirinden ayrı**
| Katman | Nerede | Güncellenince |
|---|---|---|
| Uygulama kodu | `app/` | Yeni özellik gelir, veriye dokunulmaz |
| Kütüphane içeriği | `catalog.yaml` + `importers/` → `library.db` | Yeni kitap eklenir; db istenirse sıfırdan yeniden üretilir |
| Kullanıcı verisi | `user.db` | **Hiçbir güncellemede silinmez** |

**7.2 Yeni kitap eklemek kod yazmayı gerektirmez**
- Bilinen formattaki bir kaynak: `catalog.yaml`'a bir kayıt eklenir, import komutu çalıştırılır.
- Yeni formattaki bir kaynak: `importers/` altına tek bir yeni importer yazılır. Uygulama koduna dokunulmaz.
- Komutlar: `import --all`, `import --source taberi`, `import --new` (sadece yeni eklenenler).
- Uygulama içinde "Kütüphaneyi Güncelle" butonu yeni eklenen kaynakları indirip içe aktarır.

**7.3 Yeni bölüm / ilim eklemek: "Aga şunu da ekleyelim" akışı**

Bölümler koda gömülmez, tek bir ayar dosyasından okunur: `sections.yaml`. Ana menü bu dosyadan otomatik oluşur.

```yaml
- id: fikih
  title: Fıkıh
  icon: scale
  seviye: orta
  ekran: konu_karsilastirma    # hazır ekran tiplerinden biri
  etiketler: [mezhep]
- id: nahiv
  title: Nahiv
  icon: book
  seviye: hafif
  ekran: genel_okuyucu
```

**Hazır ekran tipleri** (yeni bölüm bunlardan birini seçer, kod yazılmaz):
| Ekran tipi | Ne yapar | Kullanan bölümler |
|---|---|---|
| `ayet_karsilastirma` | Bir ayete göre kaynakları yan yana açar | Tefsir, İ'râb, Esbâb-ı Nüzûl |
| `konu_karsilastirma` | Bir konuya/bab'a göre kaynakları yan yana açar | Fıkıh, Siyer (olay), Hadis Usûlü (terim) |
| `hadis` | Kitap → bab → hadis | Hadis |
| `sozluk` | Kök/madde araması | Lügat, Terimler |
| `vird` | Günlük okuma, takvim, sayaç | Zikir ve Evrâd |
| `genel_okuyucu` | İçindekiler + okuma + arama + not | Diğer her şey |

**Yeni bölüm eklerken üç durum:**
1. **Sadece yeni kitap** (ör. "Hanefî'ye şu kitabı da ekle") → `catalog.yaml`'a kayıt + import. Birkaç dakika.
2. **Yeni ilim, mevcut ekran tipiyle** (ör. "Kelâm bölümü aç") → `sections.yaml`'a kayıt + kitaplar `catalog.yaml`'a. Kod yok.
3. **Yeni ekran tipi gerekiyor** (ör. "miras hesaplayıcı", "namaz vakitleri") → Tek yeni ekran bileşeni yazılır, `ekran:` alanına eklenir. Diğer bölümler etkilenmez.

Claude Code'a talimat: Kullanıcı "şunu da ekleyelim" dediğinde önce bunun hangi durum olduğunu söyle, sonra ona göre yap.

**7.4 Yeni özellik eklemek**
- Her yeni fikir önce Bölüm 9'a yazılır.
- Claude Code'a "Bölüm 9'daki şu maddeyi yap" denir.
- Bitince madde `ROADMAP.md`'de tamamlandı olarak işaretlenir, `CHANGELOG.md`'ye bir satır eklenir.

**7.5 Güvenlik ağı**
- Proje baştan **git** ile tutulur; her özellik ayrı commit. Bir şey bozulursa geri alınır.
- Veritabanı şema değişiklikleri **migration** dosyalarıyla yapılır (`app/migrations/`); eski `user.db` otomatik güncellenir.
- Her güncellemeden önce `user.db` otomatik yedeklenir (`backups/`, tarihli).
- Uygulamada sürüm numarası görünür.

**7.6 Büyüme**
- Veri gigabaytlarca büyüyecek. Ham veriler (`data/raw/`) sıkıştırılmış tutulabilir ve git'e girmez.
- Arama indeksleri bölüm bölüm (tefsir, hadis, genel) ayrı tutulur ki arama hızlı kalsın.

---

## 8. Konuşulacak Açık Konular

- **Siyer okuma yöntemi:** Olay indeksi mi öncelikli, okuma modu mu? Yapay zekâ özetleri istenir mi?
- **Tüm tefsirleri toplama yöntemi:** OpenITI ve Şâmile'den toplu çekme, ayet eşleme (segmentasyon) nasıl yapılacak?
- **Güncelleme akışı:** Kullanıcı yeni istekleri nasıl iletecek, sürümler nasıl yayınlanacak?
- **Yapay zekâ modeli:** Bilgisayarın donanımına (RAM, ekran kartı) göre hangi model seçilecek?

---

## 9. Kullanıcının Ekleyeceği İstekler

_(Buraya yeni fikirler eklenecek.)_

- 
