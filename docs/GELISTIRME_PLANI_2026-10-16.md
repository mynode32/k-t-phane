# Kütüphanem — Kapsamlı Geliştirme Planı

**Tarih:** 16 Ekim 2026
**Kapsam:** Uygulamanın her bölümü tek tek incelendi (kod + tasarım sistemi + veri envanteri). Bu belge "neyi, neden, nasıl" düzeltmemiz gerektiğini önceliklendirilmiş hâlde listeler.
**Yöntem:** `app/src/renderer/src` bileşenleri, `styles.css` tasarım sistemi, `app/src/main` sorguları ve `docs/UYGULAMA_ENVANTERI_2026-10-03.md` okundu. Her madde gerçek koddan doğrulandı.

---

## Uygulama durumu (16 Ekim 2026, akşam)

Bu planın **Faz A–C kod işleri** uygulandı ve doğrulandı (`npm run typecheck` 0 hata, `npx vitest run` 213/213 test, `npm run build` başarılı). Aşağıdaki tablo neyin bittiğini ve neyin bilinçli olarak açık kaldığını gösterir:

| Plan maddesi | Durum | Nerede |
|---|---|---|
| 1.1 Tema tutarsızlığı (bölüm arka planları) | ✅ | `styles.css` — `.section-stage--*` artık `--app-canvas-bg` |
| 1.1 Üst çubuk sabit renkleri | ✅ | `App.tsx` + `--topbar-*` değişkenleri |
| 1.2 “Okuma Modu” etiketi hiç değişmiyor | ✅ | `App.tsx` — açık/kapalı ayrı etiket |
| `prefers-reduced-motion` desteği | ✅ | `styles.css` |
| Pencere alt sınırı | ✅ | `main/index.ts` 720px → 480px |
| Lügat `كök` yazım hatası | ✅ | `WordDictionary.tsx` |
| Home “Tüm eserler” yanlış hedefe gidiyor | ✅ | `Home.tsx` |
| Zikir kart `+` genel tesbihi bozuyordu | ✅ | `ZikirReader.tsx` |
| Zikir sayaçları kalıcı değil | ✅ | `wird_counters` (user.db, migration 007) |
| Zikir takvimi etkileşimsiz | ✅ | gün tıklaması → o günün kaydı |
| Yapay zekâ yanıtı durdurulamıyor | ✅ | `AiAssistant.tsx` — **Durdur** |
| Yapay zekâ tek satırlık giriş | ✅ | çok satırlı `textarea` (Enter/Shift+Enter) |
| Ayarlar ekranı yok | ✅ | `Settings.tsx` + `sections.yaml` + `backupUserDb` IPC |
| 1.7 / 10 Arama sayfalama, gerçek toplam, vurgu, debounce | ✅ | `GlobalSearch.tsx`, `highlight.ts`, `globalSearch` limit+totals |
| 11.1 AI bağlamı = kullanıcının seçtiği kaynaklar | ✅ | `AiAssistant.tsx` (`tefsir:selected-sources`) |
| 3.2 Karşılaştırmada senkron sayfa çevirme | ✅ | `TafsirCompare.tsx` — “Bölümleri birlikte çevir” |
| 3.3 Edisyon artefaktlarını gizleme | ✅ | `editionText.ts` + `TafsirCompare.tsx` |
| 2.5 Hatim karnesi Kur'an ekranına | ✅ | `QuranReader.tsx` — 30 cüz şeridi |
| 7.4 Zikir tam ekran odak modu | ✅ | `ZikirReader.tsx` — `--arabic-display` |
| 1.10 Tek okuma tipografi ölçeği | ✅ | `styles.css` — `--arabic-display/ayat/page/prose/inline` |
| 15.2 CI benzeri doğrulama komutu | ✅ | `npm run verify` (typecheck + test + build) |
| 1.4 Emoji → SVG ikon seti | ✅ | `Sidebar.tsx` (`NavIcon`) + üst çubuk/bölüm başlıkları |
| 1.6 Ayarlar’ın AI/tema/font kontrollerini de toplaması | ✅ | `Settings.tsx` — Tema, Font ölçeği, Bulut AI & Yerel Ollama, Yedek, Sürüm, Kısayollar |
| 1.8 Gerçek aralık vurgusu, tüm vurguları silebilme | ✅ | `NotesBookmark.tsx` — seçili metin aralığı, tekil (`✕`) ve `Tümünü sil`, çok satırlı `textarea` |
| 3.6 “Türkçeye Çevir” → “taslak çeviri” etiketi | ✅ | `TafsirCompare.tsx` — `⚠️ Taslak Çeviri (Yapay Zekâ)` rozeti ve uyarısı |
| 4.1 Hadis bâb başlıkları için Türkçe harita | ✅ | `HadithReader.tsx` — `HADITH_SECTION_TR_MAP` & `formatHadithSectionTitle` |
| 5.1–5.2 Siyer olay/şahıs/yer indeksi genişletmesi | ✅ | `BookReader.tsx` — Mekân & Şahsiyet filtreleri + çok kaynaklı (`İbn İshâk ⟷ İbn Kesîr`) kıyas |
| 6.1–6.2 Fıkıh mezhep seçimi + konu dizini genişletme | ✅ | `FikihCompare.tsx` + `queries.ts` — 4 mezhep seçici + 10 ana fıkıh konusu ve kaynak eşlemesi |
| 12 PDF/EPUB yerleşik okuyucu | ✅ | `PersonalLibrary.tsx` — raf filtreleri, yerleşik PDF/EPUB okuyucu ve kaldığı sayfa hafızası |
| 13.1 Ana sayfa “Günün İlim Köşesi” günlük rotasyonu | ✅ | `Home.tsx` — tarihe göre dönen âyet/hadis/kaide havuzu + “Başka Hikmet Göster” |
| Siyer, Usûl ve Klasikler Tam Türkçe Metin (`【Tam Türkçe Metin】`) | ✅ | `kitaplar.db` — 14 eserin tamamında eksiksiz Türkçe tam metin + Arapça kelime/cümle tıklama çevirisi |
| Masaüstü Kısayol (`Kütüphanem.lnk`) Paketleme & Senkronizasyon | ✅ | `win-unpacked` → `Local\Programs\kutuphanem` + `Roaming\kutuphanem\data\library` |

---

## 0. Genel değerlendirme

Uygulama **içerik ve mimari bakımından olgun** (13 ekran, 38 tefsir, 8 hadis koleksiyonu, 194+ test). Sorunlar üç kümede toplanıyor:

1. **Tutarlılık/Tema:** Yeni "premium" bölüm atmosferleri eski düz `stone` ara yüzlerle yan yana duruyor; bazı renkler temaya bağlı değil.
2. **Okuma deneyimi:** Tipografi, satır aralığı ve uzun metin davranışı ekranlar arasında tutarlı değil; odaklanma/keşfedilebilirlik zayıf.
3. **Özellik boşlukları:** Ayarlar ekranı, arama sayfalama, klasik lügat, siyer indeksleri, PDF okuyucu, vektör RAG.

---

## 1. Küresel / Ortak Sorunlar (tüm bölümleri etkiler)

### 1.1 Tema tutarsızlığı — **P1**
- `:root[data-theme=...]` blokları `--color-stone-*` değişkenlerini yeniden tanımlıyor; **ama** `.section-stage--quran/tefsir/siyer/hadis/...` arka planları **sabit hex gradyan** (ör. `.section-stage--quran { background: ... #fdf8ec ...}`). Sadece `dark` için override var. Sonuç: **“Sepya / Parşömen / Adaçayı” seçildiğinde bölüm arka planı değişmiyor** (hep açık krem kalıyor).
  - **Yapılacak:** Her bölüm atmosferi için `sepia`, `parchment`, `sage` override'ları ekle **veya** bu gradyanları `--app-canvas-bg` gibi değişkenlere bağla.
- `App.tsx` üst çubuk butonları (Okuma Modu, Hızlı Asistan) **sabit hex** kullanıyor (`#1d4336`, `#3e604d`, `#cbd8c9`, `#1a382b`). Koyu temada da açık temada da aynı kalıyor.
  - **Yapılacak:** Bu renkleri `--topbar-*` değişkenlerine taşı.

### 1.2 "Okuma Modu" butonu etiketi hiç değişmiyor — **P0 (bug)**
- `App.tsx`: `{readingMode ? 'Okuma Modu' : 'Okuma Modu'}` — iki dala da aynı metin. Kullanıcı açık/kapalı olduğunu ikon dışında göremiyor.
  - **Yapılacak:** `readingMode ? 'Odak Modu Açık' : 'Okuma Modu'` gibi anlamlı etiket.

### 1.3 Animasyon disiplini — **P1**
- `styles.css`'te `prefers-reduced-motion` **hiç yok**; `ambient-shimmer` **sonsuz (6s loop)** dönüyor; her bölüm geçişinde `.section-stage--*` giriş animasyonu (0.38–0.44s) **tekrar tetikleniyor** (`key={activeId}`).
  - **Yapılacak:** `@media (prefers-reduced-motion: reduce)` ile tüm giriş/shimmer/page-turn animasyonlarını kapat; sonsuz shimmer'ı kaldır veya kullanıcıya opsiyon yap.

### 1.4 İkonografi tutarsızlığı — **P2**
- Sidebar/ana sayfa **SVG ikon sistemi** (`NavIcon`) kullanırken, ekranların çoğu **emoji** ile çiziyor (🎙️ ⚖️ 📖 🔍 📜 🌿 🏛️ 🖋️ ☰ ⊞ …). Emoji her işletim sisteminde farklı görünür ve "premium ciddiyet" diliyle çelişir.
  - **Yapılacak:** Emoji kullanan eylemsel butonları `NavIcon` benzeri tek bir SVG setine taşı (özellikle TafsirScreen, QuranReader aksiyon çubuğu, MealCompareDrawer, ZikirReader, Home, AiAssistant).

### 1.5 Pencere/tablo ölçeklenmesi — **P2**
- `.premium-app { min-width: 720px }` → pencere 720px altına küçültülemiyor; küçük dizüstülerde masaüstünde taşma riski.
  - **Yapılacak:** min-width'i düşür (≤480px) ve sidebar'ı 920px altında zaten daralttığın gibi mobil benzeri bir moda geçir.

### 1.6 Ayarlar ekranı yok — **P1**
- Veri klasörü seçimi yalnız **boş kütüphane** ekranında var (`EmptyLibraryNotice`). Tema, Arapça font, AI modeli, bulut anahtarı, okuma ölçekleri farklı ekranlara dağılmış.
  - **Yapılacak:** Tek bir **Ayarlar** bölümü (`sections.yaml`'a `ayarlar` + yeni `sohbet`/`genel_okuyucu` dışı basit bir ekran): veri klasörü + kullanılan disk alanı, tema, Arapça font seçimi, okuma ölçekleri, AI (Ollama/Evren), yedekleme (user.db dışa/içe).

### 1.7 Arama sonuçlarında sayfalama/gizli limitler — **P1**
- `GlobalSearch` limitlerle dönüyor (envanter: tefsir 30, ayet 50, hadis 100) ve **tam sayıyı değil, kırpılmış sayıyı** başlıkta gösteriyor. "Kur'an (50)" gerçekte 200 eşleşme olabilir.
  - **Yapılacak:** Gerçek toplamı göster + "daha fazla yükle" / sayfalama; sonuçlarda **eşleşen terimi vurgula**.

### 1.8 Not / vurgu modeli — **P2**
- `NotesBookmark`: vurgu, **metin aralığı değil** öğe düzeyinde bir bayrak (renk + snippet). Yalnızca **en son** vurgu kaldırılabiliyor (yığının altındakiler silinemiyor).
- Not girişi tek satırlık `<input>` — uzun notlar için `<textarea>` gerekli.
  - **Yapılacak:** Gerçek aralık seçimi (RTL offset saklama dikkat gerektirir) veya en azından tüm vurguların listelenip silinebildiği bir panel + notları çok satırlı yap.

### 1.9 Erişilebilirlik & klavye — **P2**
- Takvim günleri (`ZikirReader` içindeki `WirdCalendar`) yalnız `title` taşıyan **etkileşimsiz `<div>`** → klavye/okuyucu erişimi yok.
- İkon-only butonlarda `aria-label` sistematik değil (238 `<button>`'a karşılık ~40 `aria-label`; çoğu metinli ama denetim yok).
- Klavye kısayolları yalnız `Ctrl+J` (asistan) ve `F9` (okuma modu).
  - **Yapılacak:** Ayet/hadis/bölüm gezinmesi için ok tuşları, `Esc` ile drawer kapatma, bir "klavye kısayolları" panosu.

### 1.10 Yazı ölçeği dağınıklığı — **P2**
- `--arabic-scale` ve `--reading-scale` var ama her bileşen `calc(1.75rem * var(--arabic-scale, 1.2))`, `calc(2.1rem * ...)`, `calc(1.35rem * ...)` gibi **farklı tabanlarla** kullanıyor → aynı zoom seviyesinde tutarsız görsel boyut.
  - **Yapılacak:** Tek bir "okuma tipografi" ölçeği (rem tabanlı) tanımla; ekranlar bunu tüketsin.

---

## 2. Kur'an-ı Kerim — **P1 öncelikli**

Şu an: Uthmânî metin + kelime tıklama + meal + tilavet çubuğu + esbâb/topik/hadis çapraz sekmeleri + cüz/sayfa/hizb gezinmesi.

- **2.1 Kelime hizalaması sahte boşluklardan kayıyor.** Metin `text_uthmani.split(/\s+/)` ile bölünüp kelime pozisyonu `i+1` ile veriliyor. Kaynakta ~1735 ayette hareke ile harf arasına gerçek boşluk girmiş (roadmap'te kayıtlı) → o ayetlerde **yanlış kelime paneli** açılır. **Yapılacak:** gösterim katmanında bu artefaktı gizleyen/düzelten bir normalizasyon (veriyi bozmadan) veya morfoloji kaynağıyla pozisyon eşleme.
- **2.2 Aksiyon çubuğu hover'a bağlı** (`opacity-0 group-hover:opacity-100`) → eylemler fark edilmiyor, dokunmatikte sorun. **Yapılacak:** seçili ayette kalıcı, diğerlerinde zarif bir "⋮" menüsü.
- **2.3 Her ayetin içindeki meal kaynağı belirsiz.** `a.translation_tr` gösteriliyor ama hangi meal olduğu yazmıyor (kod yorumu "Diyanet" dese de gerçek kaynak veriye bağlı). **Yapılacak:** ayet mealinin yanına kaynak etiketi ve/veya "meal kaynağını seç" ayarı.
- **2.4 Gerçek "Mushaf sayfası" görünümü yok.** "Mushaf" görünümü yalnız ayet listesi; klasik 15 satırlık mushaf sayfa düzeni (sınır çerçeveli, surebaşı tezhipli) yok. **Yapılacak:** opsiyonel "sayfa görünümü" (cüz/sayfa bazlı, mushaf-100 temalarıyla).
- **2.5 Hatim takibi yanlış yerde.** `hatim_tracker` **Favoriler (Çalışma Masası)** altında. Kur'an okurken göremiyorsun. **Yapılacak:** hatim karnesini Kur'an ekranının üstüne taşı (cüz göstergesi + "bugün okunan").
- **2.6 Kaldığın yer/paylaşım iyi** (kaydırma otomatik), ama **ayet içi klavye gezinmesi yok**, "baştan başla" / "son okuduğuma dön" kısayolu yok.
- **2.7 Tilavet offline değil.** Ses harici URL'den çekiliyor; internet yokken ne olacağı kullanıcıya **önden söylenmiyor**. **Yapılacak:** çevrimdışıysa net uyarı + istenirse ses dosyalarını yerel önbelleğe indirme opsiyonu.
- **2.8 Kendi aramasında eşleşme vurgusu ve "sonuçların tamamı"** yok (bkz. 1.7).

---

## 3. Tefsir — **P1**

Şu an: kaynak seçici + tek kaynak okuma + yan yana/üst üste karşılaştırma + metin içi arama + sayfalama + atıf kopyalama + Türkçe/Arapça ayrımı + AI özet/çeviri. **En olgun bölüm.**

- **3.1 Emoji ağırlıklı araç çubuğu** (🎙️ ⚖️ 📜) → 1.4'e göre SVG'ye taşı.
- **3.2 Karşılaştırmada sütun bağımsız kaydırılıyor;** uzun tefsirlerde "aynı yerde kal" yok. **Yapılacak:** sütunlar arası **senkron kaydırma** opsiyonu + "yalnızca farkları göster" gibi bir bakış.
- **3.3 Edisyon artefaktları metinde görünüyor** (`[[...]]`, `PageVnnPnnn` vb. — roadmap'te kayıtlı). **Yapılacak:** bunları **veriyi değiştirmeden** görüntüleme katmanında gizle (opsiyon: "kritik edisyon işaretlerini göster").
- **3.4 Çok ayetli kayıtlarda aralık gösterimi zayıf.** `ayah_from/ayah_to` var ama okuma/karşılaştırmada "2:8–15" hangi ayete bakıldığına dair bağlam az. **Yapılacak:** aralık rozeti + aralık içindeki ayeti vurgula.
- **3.5 Kaynak künyesi iyi** (lisans notu, dil, dijital köken var). Kaynak seçicide **"tümünü seç / temizle / grupları katla"** yok — 38 kaynakta yönetim zor. **Yapılacak:** toplu seçim + kayıtlı "favori setler".
- **3.6 "Türkçeye Çevir" güvenilmez** (roadmap'te dürüstçe kayıtlı: qwen3:14b uyduruyor). Özellik doğru **uyarıyla** duruyor; **yapılacak:** uyarıyı daha görünür yap + "tercüme" yerine "taslak" olarak etiketle.

---

## 4. Hadis — **P1/P2**

Şu an: 8 koleksiyon, Arapça+Türkçe, sayfalı arama, açılır şerh (HadeethEnc + tafsîl), grade (varsa), çapraz referans, ezber takibi, günün hadisi, Riyâz, Nawâvî 40, ravi indeksi.

- **4.1 Bâb başlıkları İngilizce** ("Revelation") — kaynağın kendi sınırı ama **kullanıcı Türkçe arayüzde** görüyor. **Yapılacak:** bâb başlıkları için **kendi Türkçe sözlük haritası** (kaynak veriyi değiştirmeden, üstüne eşleme) — veya en azından "orijinal dilde" etiketi.
- **4.2 Şerh dürüstçe "klasik şerh değil" diye işaretli** (HadeethEnc kısa açıklama + doğrulanmamış tafsîl). **Yapılmadı:** Fethu'l-Bârî gibi gerçek şerh. → içerik işi, bkz. Bölüm 16.
- **4.3 Ravi zinciri yok.** İsnad metin içinde dağınık. **Yapılacak:** hadis başına ayrıştırılmış ravi zinciri + ricâl bağlantısı (büyük iş).
- **4.4 Arama sonuçlarında eşleşme vurgusu yok**, uzun listelerde sanallaştırma yok (performans).
- **4.5 Ezber/takip iyi** ama "ezberlediklerim" listesi dağınık; tekrar/test modu yok.

---

## 5. Genel Kitap Okuyucu: Siyer & Şemâil / Usûl & Mecelle / Ahlâk & Klasikler — **P1/P2**

Şu an: iki dilli (Arapça+Türkçe) gösterim, kategori/mezhep filtreleri, sayfa sayfa okuma, içindekiler ağacı, kelime tıklama, not/vurgu, AI tahlil.

- **5.1 Olay indeksi çok dar** (birkaç olay). Roadmap hedefi 35+ olay (Bedir, Uhud, Hendek, Hudeybiye, Mekke Fethi, Vedâ Haccı…) — **yok**. **Yapılacak:** siyer olay indeksini genişlet + olaya tıklayınca **birden fazla kaynakta** ilgili bölümü yan yana açan `konu_karsilastirma` görünümü.
- **5.2 Şahıs indeksi ve yer/harita indeksi yok** (spec §2.5). **Yapılacak:** `book_sections` üzerine şahıs/yer etiketleri.
- **5.3 İki dilli eşleme otomatik mi elle mi belirsiz;** uzun Arapça+Türkçe paragraflarda hizalama kayabilir. **Yapılacak:** eşleşme güvenini göster / yeniden hizala aracı.
- **5.4 İçindekiler ağacı uzun** (3387 bölümlü eserler var); arama var ama **sanal liste ve "okunmuş/okunmamış" işareti** yok.
- **5.5 Okuma konforu:** satır aralığı `2.1` iyi, ama kitap-içi arama global aramaya bağlı — yerinde hızlı arama iyi olur.

---

## 6. Mukayeseli Fıkıh — **P2**

- **6.1 Yalnızca Hanefî** (kullanıcı isteğiyle daraltılmış). Spec dört mezhebi ve Şîa'yı istiyor. **Yapılacak:** mezhep seçimi (Hanefî + ekle), 4 mezhep verisi zaten DB'de.
- **6.2 Konu dizini az** (5 konu; hedef 10: Nikaḥ, Büyû', Ferâiz, Et'ime, Kurban…). **Yapılacak:** konu eşleştirmesini genişlet — ama kelime bazlı eşleşme riskli, **elle doğrulanmış konu↔bâb haritası** kur.
- **6.3 Türkçe ilmihal yok;** Arapça metinler kelime tıklamayla okunuyor. **Yapılacak:** telifli değilse açık lisanslı Türkçe fıkıh özeti ekle (bkz. 16).
- **6.4 Tablo görünümü iyi** (mezhep gruplu); "yalnız görüş ayrılığı olanlar" filtresi ve atıf kopyalama eklenebilir.

---

## 7. Zikir ve Evrâd — **P1/P2**

- **7.1 Sayaçlar kalıcı değil.** Genel tesbih ve kart başına sayaç yalnız oturum durumu → uygulama kapanınca kayboluyor. **Yapılacak:** `user.db`'ye günlük sayaç kaydı (spec §2.7 "zikir sayacı").
- **7.2 Karışıklık/bug:** bir kartın "+"ına basmak **hem kart sayacını hem genel tesbihi** artırıyor (`incrementCard` içinde `setTesbih`). **Yapılacak:** ikisini ayır veya netleştir.
- **7.3 Takvim günleri tıklanamaz** — geçmiş günü açıp ne okunduğunu görme/yeniden işaretleme yok. **Yapılacak:** güne tıkla → o günün vird listesi/durumu.
- **7.4 Tam ekran / gece modu yok** (spec §2.7). Genel tema var ama **"tek zikre odaklan" büyük yazı modu** yok. **Yapılacak:** tam ekran vird modu (büyük Arapça font, otomatik sayaç).
- **7.5 Günlük hedef / seri (streak)** yok. **Yapılacak:** basit hedef + seri göstergesi (motivasyon).
- **7.6 Koleksiyon hâlâ sınırlı** (Delâil + Hısnü'l-Müslim + Peygamber duaları). Cevşen, Hizbü'l-Bahr vb. yok → içerik.

---

## 8. Lügat ve Istılahlar — **P1/P2**

- **8.1 Görünür yazım hatası:** el-Müfredât kartında `كök: {entry.root}` — Arapça "ك" + Latin "ök" karışımı. **Doğrusu "kök:"**. (`WordDictionary.tsx`)
- **8.2 Müfredât listesi filtrelenip baştan çiziliyor** (her tuş vuruşunda `filter().map()`), sanal liste yok → girdi sayısı büyüdükçe yavaşlar. **Yapılacak:** sanallaştırma (ör. react-window) veya sayfalama + debounce.
- **8.3 Türkçe arama iyileştirmesi:** kök/ıstılah aramasında Türkçe harf normalizasyonu (İ/ı, ş/s) ve "içinde geçer" yerine **akıllı sıralama** (tam eşleşme üstte).
- **8.4 Klasik lügatler yok** (Lisânü'l-Arab, Kâmûs, Tâcü'l-Arûs, Sıhâh, Lane) → içerik işi.
- **8.5 Kök arama sonuçları** listesi de uzun; sanallaştırma + ayete git iyi ama "bu kökün manaları" özeti eklenebilir.

---

## 9. Çalışma Masası & Notlar (Favoriler) — **P2**

- **9.1 Hatim takibi burada gizli** → Kur'an ekranına taşı (2.5).
- **9.2 Vurgu modeli zayıf** (bkz. 1.8).
- **9.3 Markdown dışa aktarma ve yazdırma iyi.** **Yapılacak:** `user.db` için **otomatik tarihli yedek** (spec §4b.3) + içe aktarma; şu an yok.

---

## 10. Genel Arama — **P1**

- **10.1 Limitler + sayfalama yok** (bkz. 1.7). **Yapılacak:** gerçek toplam, sayfalama, tür bazlı filtre sekmeleri, eşleşme vurgusu.
- **10.2 Debounce yok;** yalnız Enter/buton. **Yapılacak:** yazarken gecikmeli (250ms) arama + "aranıyor" durumu.
- **10.3 Tefsir sonuçları uzun** (metin kırpılmalı + anahtar kelime çevresi gösterilmeli).

---

## 11. Yapay Zekâ Asistanı — **P1/P2**

- **11.1 Bağlam kaynakları sabit:** "Seçili ayeti bağlam olarak kullan" yalnızca **3 sabit tefsir** gönderiyor (`AI_CONTEXT_TAFSIR_IDS`), kullanıcının Tefsir'de seçtiği kaynakları değil. **Yapılacak:** kullanıcının seçili kaynaklarını kullan.
- **11.2 Durdurma yok:** akış sırasında "Durdur" düğmesi yok. **Yapılacak:** stream iptal.
- **11.3 Giriş tek satır** → çok satırlı soru zor. **Yapılacak:** auto-grow `<textarea>` + `Shift+Enter` yeni satır.
- **11.4 Vektör RAG yok** (bkz. 16) — anahtar kelime eşlemesi; "yarın hava nasıl" gibi sorular dışında **anlamsal** sorular zayıf.
- **11.5 Bulut API anahtarı `user.db`'de düz metin.** **Yapılacak:** işletim sistemi güvenli deposu (keytar/safeStorage) veya en azından uyarı.
- **11.6 Kaynak doğrulama:** model bazen kaynak dışı cümle kurabilir; uyarı var, ama **her iddianın yanına kaynak zorunlu** kılmak (citation enforcement) eklenebilir.

---

## 12. Kişisel Kitaplık (PDF/EPUB) — **P2**

- **12.1 Uygulama içi okuyucu yok** — OS görüntüleyicisine devrediliyor; **kaldığı sayfa**, **raf gruplama**, **arama** yok (spec §2.8). **Yapılacak:** `pdf.js`/`epub.js` ile yerleşik okuyucu + konum hafızası + metin çıkarımı ile genel aramaya dahil etme.

---

## 13. Ana Sayfa (Keşfet) — **P1/P2**

- **13.1 "Günün İlim Köşesi" sabit.** Her açılışta **aynı** Tâhâ 114, aynı Buhârî hadisi, aynı Mecelle maddesi. "Günün" değil, sabit. **Yapılacak:** tarihe göre gerçek rotasyon (günün ayeti zaten `getDailyHadith` var; benzer bir günlük ayet/kaide seçicisi kur).
- **13.2 Öne çıkan kitap = listenin ilki** (`books[0]`), kürasyon yok.
- **13.3 "Tüm eserler" → `siyer` sekmesine gidiyor** (yanlış hedef). **Yapılacak:** gerçek bir "tüm eserler" görünümü.
- **13.4 Kitap kapakları temsili** (CSS ile çizilmiş); dürüst ama okunabilirlik/ayırt edilebilirlik düşük — gerçek kapak yok, isimler kırpılıyor.
- **13.5 Kart metinleri abartılı olabilir:** "50 dönüm noktası" vb. — envanterle uyumlu mu doğrulanmalı.

---

## 14. Performans — **P2**

- **14.1 Uzun listelerde sanallaştırma yok** (hadis arama, müfredât, kitap içindekiler, genel arama). `tefsir.db` ~3,3 GB; ayet başına büyük metin çekmekten kaçınılmış (iyi).
- **14.2 IPC sorguları main thread'de senkron** (better-sqlite3). Ağır arama UI'yı dondurabilir. **Yapılacak:** uzun sorgular için `worker_threads` veya en azından "aranıyor" göstergesi + iptal.
- **14.3 WAL / `synchronous=NORMAL` / cache ayarları iyi.**

---

## 15. Test & Kalite — **P2**

- **15.1 Zamanlama duyarlı testler paralel yükte yalpıyor** (özellikle `TafsirCompare` sayfalama). Tek başına geçiyor. **Yapılacak:** `await`/`findBy*` kullanımını gözden geçir veya bu dosyaları `test.sequential` işaretle.
- **15.2 `typecheck` script'i eklendi** (bu tur). Derleme hâlâ tip kontrolü yapmıyor; **yapılacak:** CI benzeri bir `npm run verify` (typecheck + test + build).

---

## 16. İçerik / Veri Genişletmesi (kod dışı ama gerekli)

| Öncelik | İş | Not |
|---|---|---|
| P1 | **Vektör RAG** (`sqlite-vec` + bge-m3) | AI asistanının anlamsal araması için; seçici indeks (Kur'an, ana tefsirler, Kütüb-i Sitte) |
| P1 | **Bâb başlıkları için Türkçe harita** | Hadis bâblarının İngilizce görünme sorununu kod tarafında çözer |
| P2 | **Siyer olay indeksi 35+ olay** + şahıs/yer indeksi | Spec §2.5 |
| P2 | **Klasik lügatler** (Lisânü'l-Arab, Kâmûs, Tâcü'l-Arûs, Sıhâh, Lane) | Lügat bölümünü tamamlar |
| P2 | **Şîa hadis (Kütüb-i Erbaa)** ve **İbâdiyye tefsir** | Mezhep çeşitliliği |
| P3 | **PDF/EPUB yerleşik okuyucu** | Kişisel kitaplık |
| P3 | **Gerçek hadis şerhleri** (Fethu'l-Bârî vb.) | Telif/dil araştırması gerekir |
| ⚠️ | **Telif kararı** | Modern meal/tefsir çevirileri "kişisel kullanım" ile gömülü; `Arkadasima_Kur.bat` dağıtım hedefliyor → **dağıtımdan önce haklar gözden geçirilmeli** |

---

## 17. Önceliklendirilmiş yol haritası

### Faz A — Hızlı düzeltmeler (1–2 gün)
1. "Okuma Modu" etiket bug'ı (1.2)
2. `كök` → `kök` yazım hatası (8.1)
3. Zikir sayaç karışıklığı (7.2)
4. Home "Tüm eserler" yanlış hedef (13.3)
5. Üst çubuk sabit renkleri değişkene bağlama (1.1b)

### Faz B — Tema & okuma deneyimi (3–5 gün)
6. Sepya/Parşömen/Adaçayı için bölüm arka planları (1.1a)
7. `prefers-reduced-motion` + sonsuz shimmer'ı kaldırma (1.3)
8. Tek okuma tipografi ölçeği (1.10)
9. Emoji → SVG ikon seti (1.4)
10. Pencere min-width (1.5)

### Faz C — Özellik tamamlama (1–2 hafta)
11. **Ayarlar ekranı** (1.6) + `user.db` otomatik yedek/geri yükleme
12. Arama sayfalama + vurgulama + debounce (1.7, 10)
13. Zikir: kalıcı sayaç + takvim etkileşimi + tam ekran modu (7)
14. Hatim'i Kur'an ekranına taşıma (2.5)
15. Tefsir: senkron kaydırma + toplu kaynak seçimi + artefakt gizleme (3)
16. AI: seçili kaynakları bağlam yap + durdur + çok satırlı giriş (11)

### Faz D — Büyük işler (haftalar)
17. Siyer olay/şahıs indeksi + çok kaynaklı olay karşılaştırması (5)
18. Vektör RAG (16)
19. PDF/EPUB yerleşik okuyucu (12)
20. Sanallaştırma + arka plan sorgu worker'ı (14)

---

## 18. Bu turda zaten yapılanlar (referans)

- TypeScript tip hataları, `typecheck` script'i, `tsconfig.node.json` kapsamı düzeltildi.
- `quran/002` migration çakışması giderildi.
- `sections.yaml` artık uygulamanın okuduğu gerçek kaynak (menü veri odaklı).
- `PRODUCT.md` güncellendi.
