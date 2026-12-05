# Changelog

## 0.1.21 — Güvenilir veri paketi indirme (2026-12-05)
- **Kaldığı yerden devam:** İnternet kopsa veya 30 sn veri gelmese bile indirme otomatik olarak (HTTP Range) kaldığı yerden sürer; uygulama kapansa bile yarım dosya saklanır.
- **SHA-256 doğrulama:** İndirilen paket, GitHub'ın verdiği özetle doğrulanır; bozuk dosya asla kurulmaz.
- **Güvenli kurulum:** Paket önce geçici klasöre açılır; hata olursa mevcut veritabanlarına dokunulmaz ve veritabanları her durumda yeniden açılır (eskiden `tar` hatasında uygulama kapalı veritabanıyla kalıyordu).
- **Disk alanı kontrolü** ve yazma tamponu (yavaş diskte bellek şişmesi) düzeltmesi.
- **Yeni veri var mı?** Ayarlar'da, GitHub'daki paket kuruludan farklıysa "Güncelle" düğmesi çıkar.
- Test: `TafsirScreen` testi yeni "Kaynakları Seç" arayüzüne uyarlandı; indirici için 4 yeni test.

## 0.1.13 — Kullanılabilirlik, tema ve okuma düzeltmeleri (2026-10-16)

> İki tur: (1) hızlı düzeltmeler + tema + zikir + yapay zekâ + Ayarlar, (2) arama/tefsir/hatim/zikir odak/tipografi. Doğrulama: `npm run typecheck` 0 hata, `npx vitest run` 213/213, `npm run build` başarılı.
- **Okuma Modu** butonunun etiketi artık açık/kapalı durumunu gösteriyor (önceden iki dal da aynı metindi).
- **Tema tutarlılığı:** Sepya, Parşömen ve Adaçayı temalarında bölüm arka planları da artık değişiyor; sabit hex gradyan yerine `--app-canvas-bg` kullanılıyor.
- **Hareket azaltma:** `prefers-reduced-motion` desteği eklendi; giriş animasyonları ve sonsuz bölüm parıltısı bu tercihte durur.
- Pencere alt sınırı 720px→480px'e indirildi.
- Lügat el-Müfredât kartındaki `كök` yazım hatası `kök` olarak düzeltildi.
- **Zikir:** kart `+` işareti artık genel tesbihi etkilemiyor; tüm sayaçlar (`wird_counters`, user.db) güne göre kalıcı; takvim günleri tıklanabilir ve o günün kaydını gösteriyor.
- **Yapay zekâ:** yanıt akışı **Durdur** ile kesilebiliyor; soru girişi çok satırlı (Enter gönderir, Shift+Enter yeni satır).
- **Ayarlar ekranı eklendi** (`sections.yaml`): veri klasörünü değiştirme, `user.db` yedekleme, sürüm bilgisi ve klavye kısayolları.
- Ana sayfa "Tüm eserler" artık yerinde genişliyor (yanlış sekmeye gidiyordu).
- **Genel arama yenilendi:** yazarken 300 ms gecikmeli arama, bölüm başına **gerçek toplam** (kırpılmış liste değil), "Daha fazla göster" ile sayfalama ve **eşleşen terimin vurgulanması** (harekesiz Arapça + Türkçe harf katlaması ile).
- **Yapay zekâ bağlamı** artık Tefsir ekranında seçtiğiniz kaynakları kullanıyor (sabit üçlü yerine); seçim yoksa varsayılana düşer ve kutunun yanında kaç tefsirin okunacağı yazar.
- **Tefsir:** "Edisyon işaretlerini gizle" (varsayılan açık) ile `[[...]]` ve `PageVnnPnnn` gibi yayın artefaktları yalnızca gösterimde gizlenir — tefsir kaydı veritabanında değişmez; ayrıca "Bölümleri birlikte çevir" ile karşılaştırma sütunları birlikte sayfa çevirir.
- **Hatim karnesi Kur'an ekranına taşındı:** 30 cüz düğmesi, yüzde göstergesi ve "şu an N. cüz" rozeti; kayıt yine `user.db`'de.
- **Zikir odak modu:** bir virdi tam ekranda büyük Arapça yazı ve büyük sayaçla okuma; ← → ile virdler arasında gezinme, Esc ile çıkış.
- **Tek okuma tipografisi ölçeği:** Arapça metin boyutları artık 8 ayrı `rem` tabanı yerine `--arabic-display/ayat/page/prose/inline` adımlarından türüyor; aynı yakınlaştırma seviyesi her ekranda aynı görünüyor.

## 0.1.12 — Arayüz Sadeleştirme, Sükûnet & E-Okuyucu Dönüşümü (2026-10-13)
- **Kur'an-ı Kerim Ekranı Sadeleştirmesi:** Her âyet satırının içine gömülü olan 6 adet kalabalık buton kaldırıldı. Geleneksel altın âyet durakları (`۝`) ve kesintisiz Mushaf hattı korundu; âyet inceleme araçları yalnızca âyete odaklanıldığında veya üzerine gelindiğinde sükûnetle beliren zarif bir eylem çubuğuna taşındı.
- **Tefsir Ekranı ve Başlık Bütünlüğü:** Âyetin altındaki mükerrer "TEFSİR KARŞILAŞTIRMA 1:1" başlığı ve kat kat açılan buton kalabalığı temizlendi. Sesli Tilavet çubuğu ve Çoklu Meal çekmecesi âyetin hemen altına konumlandırıldı; Esbâb-ı Nüzûl kartı akıcı ve katlanabilir zarif bir akordeon karta dönüştürüldü.
- **Mukayeseli Fıkıh Renk ve Hat Düzenlemesi:** Neon ve aşırı doygun mezhep renkleri yerine vakur taş ve yazma eser tonları uygulandı; çift çerçeveli hap butonlar sakinleştirildi.
- **Kişisel Çalışma Masası & İlim Not Defteri:** Alınan tüm notlar, yer imleri ve tefekkür kayıtları tek merkezde; anlık arama, Markdown dışa aktarma, panoya kopyalama ve yazdırma düzeniyle zenginleştirildi.
- **Tema Entegrasyonu:** Tüm okuma ve kıyaslama bileşenleri `stone` ve `mushaf` renk değişkenleriyle entegre edildi; Gece, Gündüz, Parşömen, Sepya ve Adaçayı okuma modlarında göz yormayan tam uyumluluk sağlandı.

## 0.1.11 — Okuma ve hız iyileştirmeleri (2026-10-03)
- Meal ve hadis ekranlarında açılır kaynak künyesi genişletildi; doğrulanmayan baskı ve çevirmen bilgisi açıkça belirtiliyor.
- Tefsirde ayet açılışında önce kaynak başlıkları, ardından yalnızca okunan kaynağın metni getiriliyor. Karşılaştırma ve metin araması gerektiğinde seçili kaynaklar yükleniyor.
- Hadis araması ve bölüm listesi 20 kayıtlık sayfalara ayrıldı. Hadisten listeye dönünce arama, sayfa ve kaydırma konumu korunuyor.
- Tefsir arama sonucu ilgili kaynakta ve metin bölümünde açılıyor; uzun metinler tek kaynak ve karşılaştırma görünümünde bölüm bölüm okunuyor.
- Yerel sorgu süreleri ölçüldü; ayrıntılar `docs/OKUMA_PERFORMANS_RAPORU_2026-10-03.md` içinde.

## 0.1.10 — Tefsir kaynak ayrıntıları ve veri fark raporu (2026-10-03)
- Tefsir okuma ve karşılaştırma kartlarına açılır kaynak bilgisi eklendi: eser, müellif, dil, dijital köken, katalog notu ve çok ayetli kayıt aralığı. Katalogda doğrulanmış baskı/çevirmen bilgisi olmadığında bu eksik açıkça belirtilir.
- `compare_library_snapshots.py` kurulu kütüphane ile proje kopyasının ana tablolarındaki satır sayılarını salt okunur biçimde karşılaştırır. 3 Ekim karşılaştırmasında 24 tablonun sayısı eşitti; metin eşitliği bu rapordan çıkarılmaz.
- Değişikliklerin kapsamı ve sınırları `docs/DEGISIKLIK_RAPORU_2026-10-03.md` içinde kayıt altına alındı.

## 0.1.9 — Yol haritası başlangıcı (2026-10-03)
- Kurulu masaüstünde eksik kalan 3.570 Vikisözlük maddesi paketlenmiş tohum verisiyle tamamlandı. Açılışta yalnız boş sözlük doldurulur; var olan kayıtlar korunur. Yükseltme öncesi kurulu `lugat.db` yedeği alındı.
- HadeethEnc Arapça/Türkçe kısa açıklamaları 10,8 MB'lık renderer JSON yüklemesi yerine hadis başına indeksli çevrimdışı SQLite sorgusundan okunuyor. Tam Arapça tafsîl kaynağı ayrı kalıyor.
- Mevcut içerik envanteri ve gelecek yol haritası `docs/` altında ayrıntılı dosyalarla güncellendi.

## Geliştirme aşamasında - Premium kitaplık arayüzü (2026-10-02)
- Keşfet ana sayfası, koyu yeşil menü, katalogdan beslenen kitap kapakları, son okunanlar ve ilim dalları eklendi.
- Ana sayfa araması genel aramaya bağlandı; kitap kartları ve son okuma kayıtları ilgili okuma ekranını açıyor.
- Genel kitap okuyucuya sayfa düzeni ve ilk bölümün otomatik açılması eklendi. Tasarım yönü DESIGN.md'de güncellendi.
- Masaüstü ve Windows uygulama simgesi, premium kitaplık paletine uygun yeşil-altın kitap işaretiyle yenilendi.
- Keşfet ekranında sol menü ile ana alanın birleşimi koyu yeşil üst yüzeyle yenilendi; kart aralıkları ve ilim dalları simgeleri tutarlı hâle getirildi.
- Geniş beyaz alanlar açık adaçayı ve sıcak kâğıt tonlarıyla değiştirildi. Tefsir ekranı her ayette yalnızca seçili kaynakların metnini okuyor; yapay zekâya gönderilen ayet bağlamı sınırlandı ve kütüphane aramasında gereksiz tam metin yükleri kaldırıldı.

## 0.1.8 - Hadis, tefsir ve Kur'an ekranlarindaki eksikler (2026-10-02)
- Hadis kitaplarinda Arapca ve Turkce tam metin aramasi, kaynak ici numara ve baski bilgisi, varsa kaynakta bildirilen ravi/alim degerlendirmeleri eklendi. Grade olmayan rivayetlere hukum uydurulmuyor; Turkce cevirisi olmayan Musned-i Ahmed rivayetlerinde yapay zeka cevirisi acikca makine cevirisi diye isaretleniyor.
- Genel aramada hadislerin dahili kimligi yerine kitap adi ve bolum basligi gosteriliyor.
- Tefsir secimi icin ilk dort kaynagi otomatik secme davranisi kaldirildi; yalnizca kullanicinin sectigi kaynaklar gosteriliyor. Kaynak baglantilari ve ayet alintisi kopyalama eklendi, uzun metin icin bolumlu okuma ve AI ozetine boyut siniri uygulandi.
- Kur'an metni Tanzil'in resmi Uthmani metni ve ayet konum metaverisiyle yeniden ice aktarildi. Sayfa, cuz, hizb ceyregi ve ayet gezinmesi; kaynak/lisans atfi eklendi.
- Meal kaynaklarinda yeniden dagitim izni dogrulanmadiginda arayuzde bildirim gosteriliyor.
- Tanzil CC BY 3.0, fawazahmed0/hadith-api Unlicense deklarasyonu ve OpenITI metinlerinin yeniden dagitim kosullari paketli uygulama dagitimindan once ayri lisans incelemesi gerektirir. Kalan veri kapsam sinirlari ROADMAP.md'de acik tutulmustur.

## 0.1.7 — Hadislere Türkçe çeviri eklendi (2026-09-29)
- Kütüb-i Sitte + Muvattâ'nın 7 kitabındaki 36.390 hadisin tamamı için gerçek Türkçe çeviri eklendi (aynı
  kaynakta, `tur-*` baskıları), hadis numarasına göre eşleştirilerek. Yeni `hadiths.text_tr` kolonu.
- Bilinen eksikler: bâb başlıkları kaynağın kendi yapısı gereği hâlâ İngilizce (Türkçe sürümde de öyle); şerh
  metinleri (Fethu'l-Bârî vb.) bu kaynakta hiç yok.

## 0.1.6 — Muvattâ (İmam Mâlik) eklendi (2026-09-29)
- Kütüb-i Sitte'nin geldiği kaynakta (fawazahmed0/hadith-api) zaten mevcut olan Muvattâ baskısı içe aktarıldı:
  1858 hadis, 62 bölüm. Yeni kod gerekmedi, mevcut import_hadith.py'ye tek satır eklendi.

## 0.1.5 — Müsned-i Ahmed b. Hanbel içe aktarıldı (2026-09-29)
- OpenITI'den Şuayb el-Arnaût/Âdil Mürşid baskısı (Shamela0025794) içe aktarıldı: 26.549 hadis, 1.219 bölüm
  (ravi bazlı). 3 seviyeli ravi başlık hiyerarşisi düz bölüm listesine eşlendi.
- Kaynakta 7 hadis numarası iki farklı rivayet için tekrar kullanılıyordu; sessizce üzerine yazmak yerine ilk
  geçen tutuldu, ikincisi atlanıp raporlandı.
- OpenITI'de spec'in istediği 11 hadis kitabının tamamının gerçekten var olduğu ve indirilebilir olduğu
  doğrulandı; kalan 10'u (Dârimî, Beyhakî, Hâkim, İbn Hibbân, Riyâzü's-Sâlihîn, Mişkâtü'l-Mesâbîh, Şîa Kütüb-i
  Erbaa) ayrı bir iş kalemi — her biri farklı bir hadis-numaralama biçimi kullanıyor.

## 0.1.4 — Lügat: serbest kelime sözlüğü ve Arapça klavye (2026-09-29)
- Kur'an dışı Arapça kelimeler için de gerçek Türkçe anlam: Türkçe Vikisözlük'ün Arapça kelime verisi
  (kaikki.org, CC BY-SA 4.0, 3.570 madde/3.123 farklı kelime) yeni `dictionary_entries` tablosuna içe aktarıldı.
- Lügat sekmesine serbest metin arama kutusu (harekesiz normalize ederek hem Kur'an kelimelerinde hem genel
  sözlükte arıyor) ve ekran üstü Arapça sanal klavye eklendi; her sonuç kaynağıyla etiketleniyor.
- Kapsam notu: klasik Arapça-Türkçe sözlükler (Lisânü'l-Arab vb.) ücretsiz/toplu indirilebilir halde
  bulunamadı; Vikisözlük küçük ama gerçek ve lisanslı bir kaynak olduğu için tercih edildi.

## 0.1.3 — 5 yeni klasik Arapça tefsir (2026-09-28)
- Ebû Hayyân (el-Bahrü'l-Muhît), İbn Âşûr (et-Tahrîr ve't-Tenvîr), Şevkânî (Fethu'l-Kadîr) tam; Vâhidî (el-Vecîz) kısmi (1510/6236, kaynağın kendi eksikliği) — spa5k/tafsir_api'den, `catalog.yaml`'a kalıcı olarak eklendi.
- Mâtürîdî (Te'vîlât) OpenITI'den, kaynağın kendi `[sûre.ayet]` başlıklarıyla (114 sûrenin tamamı, 1114 blok, hepsi doğrulandı).
- Gerçek bir hata düzeltildi: `import_tafsir_openiti.py`'nin kaynak filtresi 17 Türkçe tefsirkutuphanesi kaynağını da yakalayıp verilerini silme riski taşıyordu; filtre düzeltildi, regresyon testi eklendi.
- Kuşeyrî (farklı bir alıntı biçimi kullanıyor, ayrı bir parser gerekiyor) ve Türkçe telifli tefsirler (kullanıcının kendi kararına göre otomatik indirilmeyecek) kapsam dışı bırakıldı.

## 0.1.2 — Kelime paneline gerçek Türkçe sözlük (2026-09-28)
- Kelimeye tıklayınca çıkan Türkçe anlam artık yapay zekâ tahmini değil, Açık Kuran'ın (acikkuran.com, CC BY-NC-SA 4.0) kelime-kelime sözlük verisi — Kur'an'ın 6236 ayetinin tamamı (77.429 kelime), 0 hizalama uyuşmazlığıyla içe aktarıldı.
- Yeni `word_translations_tr` tablosu (lugat.db) ve `import_acikkuran_words.py`/`download_acikkuran_words.py` importer çifti eklendi.
- Artık gerçek anlam veren `translateArabicWord` (Ollama/Evren) yolu tamamen kaldırıldı: IPC, preload köprüsü ve ilgili testler temizlendi.
- Kur'an okuma ve Tefsir ekranlarındaki ortak `WordInfoPanel` bileşeni gerçek anlamı ve Açık Kuran atfını gösteriyor; anlam bulunamayan kelimede dürüst bir "bulunamadı" notu çıkıyor.

## 0.1.1 — Evren bulut LLM seçeneği (2026-09-28)
- OpenAI uyumlu Evren chat-completions endpoint'i için SSE streaming ve stream'siz istemci eklendi.
- AI Asistanı'na isteğe bağlı Evren modeli, Base URL/API anahtarı/model ayar paneli ve bulut veri gönderim uyarısı eklendi.
- Ollama yerel ve varsayılan akış olarak korundu; API anahtarı kaynak koda dahil edilmedi.
- Yeni cloudLlm ve renderer testleriyle toplam test/build doğrulaması yapıldı.
- Tefsir çevirisi ve karşılaştırma özetleri için Evren tercih akışı bağlandı; Ollama yokken bu açık eylemler çalışmaya devam ediyor.

## 0.1.0 — Faz 1 (İskelet / MVP)
- Electron + React + TS + Tailwind masaüstü uygulaması, Windows kurulum paketi.
- library (catalog/quran/tefsir) ve user veritabanı ayrımı, migration sistemi.
- Kur'an metni (Uthmani + sade) okuma ekranı, hatırlanan okuma ilerlemesi.
- 5 Ehl-i Sünnet tefsiri (Taberî, İbn Kesîr, Kurtubî, Celâleyn, Sa'dî) ile ayet karşılaştırma ekranı.
- İlk çalıştırmada kütüphane boşsa yönlendirici uyarı ekranı.
