# Roadmap

## Kullanılabilirlik, tema ve okuma turu (2026-10-16)
Ayrıntılı plan: `docs/GELISTIRME_PLANI_2026-10-16.md`.
- [x] Okuma Modu etiketi, lügat `kök` yazım hatası, zikir sayaç ayrımı, Home "Tüm eserler" hedefi.
- [x] Sepya/Parşömen/Adaçayı tema arka planları + `prefers-reduced-motion` + pencere min-width.
- [x] Zikir sayaçları kalıcı (`wird_counters`) + tıklanabilir takvim günü detayı.
- [x] Yapay zekâ: akışı durdurma + çok satırlı giriş.
- [x] **Ayarlar ekranı** (veri klasörü, user.db yedeği, sürüm, kısayollar) + `user.db` yedekleme IPC'si.
- [x] Genel arama: gerçek toplam + "daha fazla göster" sayfalama + eşleşme vurgusu + gecikmeli (debounce) arama.
- [x] Yapay zekâ bağlamı: sabit üç tefsir yerine kullanıcının Tefsir'de seçtiği kaynaklar (11.1).
- [x] Tefsir: edisyon işaretlerini gizleme (`[[...]]`, `PageVnnPnnn`) + karşılaştırma sütunlarını birlikte çevirme.
- [x] Hatim karnesi Kur'an ekranına taşındı (2.5).
- [x] Zikir tam ekran odak modu — büyük Arapça yazı, büyük sayaç, ←/→ gezinme, Esc çıkış (7.4).
- [x] Tek okuma tipografisi ölçeği: `--arabic-display/ayat/page/prose/inline` (1.10).
- [ ] Kalan kalemler: Fıkıh mezhep seçimi (6.1), Siyer olay/şahıs indeksi (5.1–5.2), PDF/EPUB okuyucu (12), vektör RAG (16), sanallaştırma (14), içerik paketleri.

## Faz 1 — İskelet (MVP)
- [x] Electron uygulaması + masaüstü ikonu
- [x] library.db/user.db ayrımı + migration sistemi + git
- [x] Ayarlanabilir veri klasörü + bölümlere ayrılmış veritabanı
- [x] Kur'an metni içe aktarımı + okuma ekranı
- [x] 5 tefsir + ayet karşılaştırma ekranı

## Faz 1 tasarım geçişi (2026-09-27)
- [x] Frontend yeniden tasarlandı: "hâşiyeli nüsha" (klasik şerh nüshası) görsel dünyası — bkz. DESIGN.md.
- [x] Amiri Naskh Arapça fontu gömüldü (aşağıdaki Faz 9 maddesini karşılıyor, sistem fontuna artık bağlı değil).
- [x] Arapça yazı boyutu için yakınlaştırma kontrolü eklendi (kullanıcı geri bildirimi üzerine).

## Faz 2 — Tefsir kataloğu (2026-09-27)
- [x] Katalog 5'ten 15 tefsire çıkarıldı: spec §2.2'nin "hedef tefsir listesi"nden erişilebilir olanların tamamına
      yakını eklendi (Beyzâvî, Nesefî, Âlûsî, Begavî, Suyûtî/Dürrü'l-Mensûr, İbn Atiyye, et-Tefsîrü'l-Müyesser,
      Fahreddin Râzî, Ebüssuûd, Zemahşerî/el-Keşşâf — bkz. catalog.yaml).
- [x] Mezhep etiketine göre filtre: karşılaştırma ekranında birden fazla mezhep varsa checkbox'larla gizle/göster.
- [x] Kur'an içinde tam metin arama ekranı (okuma ekranının üstünde arama kutusu; sonuca tıklayınca o ayete gider).
- [x] Tefsir metinlerinde tam metin arama: Genel Arama ekranına eklendi (bkz. Faz 9 notu, 2026-09-27).
- [x] Şîa'nın ayet-hizalı bir tefsiri spa5k/tafsir_api'de bulunamamıştı; Faz 5'te OpenITI'den Tefsîru'l-Kummî
      gerçekten içe aktarıldı (bkz. Faz 5 notu). İbâdiyye için hâlâ bir aday bulunmadı/denenmedi.
- [ ] Bazı yeni tefsirlerin ham JSON'unda (`[[...]]` gibi) kritik-edisyon dipnot işaretleri metne karışmış
      görünüyor (örn. İbn Kesîr). Kaynağın kendi verisi, "orijinali bozma" kuralı gereği elle temizlenmedi;
      ileride görüntüleme katmanında (veri değil) gizlenmesi değerlendirilebilir.

## Faz 3 — Hadis (2026-09-27)
- [x] Kütüb-i Sitte'nin tamamı içe aktarıldı: Buhârî (7589), Müslim (7563), Ebû Dâvûd (5274), Tirmizî (3998),
      Nesâî (5765), İbn Mâce (4343) — kaynak: fawazahmed0/hadith-api, Arapça (hareke korunmuş) baskı.
- [x] Kitap → Bölüm (kitâb/bâb) → Hadis gezinme ekranı.
- [x] Hadis numarasıyla doğrudan erişim (spec §2.3).
- [ ] Aynı hadisin farklı kitaplardaki rivayetlerini bulma (spec "ileride" diyor, henüz yapılmadı).
- [ ] Ayet ↔ hadis bağlantıları (spec "ileride" diyor, henüz yapılmadı).
- [x] Hadis tam metin arama arayüzü: Genel Arama ekranına eklendi (Faz 9).
- [ ] Şîa hadisleri (Kütüb-i Erbaa) bu kaynakta yok; ayrı bir kaynak/importer gerekecek.
- [ ] Bölüm (bâb) adları kaynakta sadece İngilizce mevcut (ör. "Revelation") — Arapça/Türkçe karşılığı yok.

### Hadis genişlemesi: OpenITI'den Müsned-i Ahmed (2026-09-29, kullanıcı isteğiyle — "tüm dijitaldeki hadis kitapları lazım")
- [x] **11 hadis kitabı OpenITI'de gerçekten bulundu ve URL'leri doğrulandı** (spec §2.3'ün "Diğer" ve Şîa
      listesindeki hepsi): Müsned-i Ahmed, Dârimî, Beyhakî (Sünenü'l-Kübrâ), Hâkim (Müstedrek), İbn Hibbân,
      Riyâzü's-Sâlihîn, Mişkâtü'l-Mesâbîh, ve Şîa'nın Kütüb-i Erbaası (el-Kâfî, Men lâ yahduruhu'l-fakîh,
      Tehzîbü'l-Ahkâm, el-İstibsâr). Kullanıcı Müsned-i Ahmed'den başlanmasını istedi; **kalan 10 kitap henüz
      içe aktarılmadı** — her birinin kendi hadis-numaralama biçimi farklı (üç örnek kontrol edildi, üçü de
      farklı çıktı), bu yüzden tek seferde değil kitap kitap yapılacak, tefsir genişlemesindeki gibi.
- [x] **Müsned-i Ahmed b. Hanbel içe aktarıldı** (Şuayb el-Arnaût/Âdil Mürşid baskısı, OpenITI id
      Shamela0025794, 9,3 MB ham metin): `import_hadith_musnad_ahmad.py` yazıldı, gerçek dosyaya karşı
      doğrulandı — **26.549 hadis, 1.219 bölüm (ravi bazlı)**, hadis numaraları 1-27647 aralığında (baskının
      kendi numaralaması, tam ardışık değil — kaynağın kendi 551 numara atlaması var, uydurma değil).
      `### |`/`### ||`/`### |||` üç seviyeli ravi başlık hiyerarşisi (13/1314/12 adet) `hadith_sections`
      tablosuna düz bölüm listesi olarak eşlendi (nadir `### |||` alt-bölünmesi kendi bölümünü alıyor, geniş
      `### ||` grubuna gömülmüyor).
- [x] **Gerçek bir veri kaybı riski bulundu ve düzeltildi:** kaynakta 7 hadis numarası (1431, 2300, 13349,
      22293, 22669, 24003, 25194) farklı ravi bölümlerinde tekrar ediyor — gerçekten farklı iki rivayet
      (kopyala-yapıştır hatası değil, elle doğrulandı). `hadiths` tablosunun (book_id, hadith_number) birincil
      anahtarı ikisini birden tutamıyor; `INSERT OR REPLACE` kullansaydı ikinci geçen sessizce birinciyi
      silerdi. Bunun yerine ilk geçen tutuluyor, ikincisi atlanıp içe aktarma özetinde açıkça raporlanıyor.
      HadithReader.tsx ve queries.ts değişmedi (yeni kitap otomatik `hadith_books` tablosundan listeleniyor).
- [x] **Muvattâ (İmam Mâlik) içe aktarıldı:** spec'in "Diğer" listesindeki bu kitap, Kütüb-i Sitte'nin geldiği
      aynı kaynakta (fawazahmed0/hadith-api, "Muwatta Malik" baskısı) gerçekten mevcut çıktı — 1858 hadis,
      62 bölüm, `import_hadith.py`'nin BOOKS listesine tek satır eklenerek içe aktarıldı, yeni kod gerekmedi.
- [x] **Türkçe hadis çevirisi eklendi** (kullanıcı isteğiyle — "Arapça güzel de Türkçe de lazım"): aynı
      kaynakta her 7 kitap için de gerçek bir Türkçe çeviri baskısı (`tur-*`) bulundu ve doğrulandı. Yeni
      `hadiths.text_tr` kolonu (migration `002_text_tr.sql`), hadith numarasına göre eşleştirilerek dolduruldu
      (liste sırasına göre değil — kaynağın kendi hadithnumber alanı kullanıldı). **36.390 hadisin tamamı
      Türkçe çeviriyle geldi, 0 eksik.** HadithReader.tsx artık Arapça metnin altında Türkçe çeviriyi de
      gösteriyor (çeviri yoksa hiç gösterilmiyor).
- [ ] **Bâb (bölüm) başlıkları hâlâ İngilizce:** doğrulandı, bu kaynağın hiçbir dil sürümünde (Türkçe dahil)
      bâb adları çevrilmiyor — kaynağın kendi yapısal bir sınırlaması, Türkçe'ye özgü değil. Gerçek Türkçe
      bâb isimleri için ayrı bir kaynak/liste gerekiyor, henüz yapılmadı.
- [ ] **Şerhler (Fethu'l-Bârî, Nevevî'nin Şerhu Müslim'i vb.) henüz yok:** bu kaynakta hiç bulunmuyor;
      OpenITI'de klasik Arapça olarak var ama ücretsiz Türkçe çevirisi yok (lügat bölümündeki Arapça-Türkçe
      sözlük aramasında karşılaşılan durumun aynısı) — ayrı, büyük bir araştırma/içe aktarma işi.

## Faz 4 — Lügat (2026-09-27)
- [x] Kur'an'ın tamamı için kelime kelime sarf (morfoloji) verisi içe aktarıldı: 130.030 morfolojik parça,
      1651 farklı kök — kaynak: Quranic Arabic Corpus (mustafa0x/quran-morphology mirror'ı).
- [x] Kur'an okuma ekranında kelimeye tıkla → kök, sarf bilgisi (Türkçeleştirilmiş: İsim/Fiil/Edat/Özel isim vb.),
      lügat (lemma) açılıyor (spec §2.4).
- [x] `searchByRoot` sorgusu ve IPC'si hazır (bir kökün Kur'an'da geçtiği her yeri bulur) ama henüz kendi ekranı yok.
- [x] **Türkçe anlam eklendi, isteğe bağlı yapay zekâ tahmini olarak (2026-09-27, kullanıcı isteğiyle, sonradan
      gerçek sözlükle değiştirildi — bkz. aşağıdaki 2026-09-28 notu):**
      kelime paneline "Türkçe anlamını göster (yapay zekâ)" düğmesi eklendi — Faz 8'in yerel Ollama'sını
      kullanıyor (`translateArabicWord`, `ai:translate-word` IPC'si). **Dürüstlük notu, gerçek Ollama'ya karşı
      ölçüldü:** qwen3:14b bu dar görevde güvenilir değil — aynı "الرحمن" kelimesi için "thinking" moduyla
      "Koruyucu" (yanlış, ayrıca 78 saniye sürdü), `think:false` ile "Gökyüzü" (yanlış, ~4 saniye), kök
      bilgisiyle birlikte "İyilik" (yanlış ama tema olarak yakın) cevapları alındı — üçü de hatalı. Bu, spec'in
      kendi "kaynaksız cümle kurmaz" AI kuralıyla doğrudan çelişiyor çünkü bu özellik için gerçekten kaynaksız
      bir sözlük tahmini dışında bir yöntem yok. Ayrıca kelime tıklamasında art arda İngilizce gösterimi
      kaldırıldı (kullanıcı istemiyordu) ve çeviri düğmeye basmadan, kelime seçilir seçilmez otomatik
      tetikleniyordu.
- [x] **Yapay zekâ tahmini gerçek sözlükle değiştirildi (2026-09-28, kullanıcı isteğiyle — "ben o tek bir
      kelimeyi öğrenmek istiyorum, tıkladığım zaman ... manalarını görebileyim"):** önce bir spike ile gerçek
      bir Türkçe kelime-kelime Kur'an sözlüğü verisi arandı. Kullanıcının önerdiği "Tevakku" sözlüğü kapalı bir
      ticari uygulama (API/toplu indirme yok, "tüm hakları saklıdır") olduğundan kullanılamadı. Bunun yerine
      **acikkuran.com** bulundu: her ayetin `.md` ikizinde (`/{surah}/{ayah}.md`, slug gerektirmiyor) hazır bir
      "Kelimeler" tablosu var (kelime, Türkçe anlam, kök — zaten ayete hizalı, ayrıca kök-sözlük eşleştirmesi
      gerekmiyor). Site `robots.txt`'i açıkça izin veriyor ("you may quote it... naming the translator",
      `ai-train=no` ama `ai-input=yes`) ve içerik CC BY-NC-SA 4.0 ile lisanslı — meal kaynaklarındaki kişisel
      kullanım kararıyla aynı kapsamda. Yeni `download_acikkuran_words.py` (önbellekli/devam ettirilebilir,
      tefsirkutuphanesi'ndeki gibi) ve `import_acikkuran_words.py` yazıldı; satır ayrıştırması `word_morphology`
      tablosunun kendi `word_position` sayımına karşı doğrulanıyor (uyuşmazlık varsa loglanıyor, yine de içe
      aktarılıyor). **Gerçek veriye karşı çalıştırıldı: Kur'an'ın 6236 ayetinin tamamı, 77.429 kelime, 0
      hizalama uyuşmazlığı** — yani Açık Kuran'ın kendi kelime sayımı, bu projenin morfoloji kaynağıyla (Quranic
      Arabic Corpus) her ayette birebir örtüşüyor. Yeni `word_translations_tr` tablosu (lugat.db). Kelime
      panelindeki (`WordInfoPanel`, hem Kur'an hem Tefsir ekranında ortak) yapay zekâ çeviri akışı tamamen
      kaldırıldı — `translateArabicWord`/`ai:translate-word` IPC'si, preload köprüsü, `cloudChatOnce` ve ilgili
      testler silindi (artık kullanılmayan kod). Panelde artık "Kaynak: Açık Kuran (CC BY-NC-SA 4.0)" atfıyla
      gerçek anlam gösteriliyor; anlam yoksa (site tablosunda "—" olan ~5.534 kelime, çoğunlukla özel isim/edat)
      dürüst bir "bulunamadı" notu çıkıyor, uydurma yapılmıyor. Paketlenmiş uygulamanın
      `%AppData%\Roaming\kutuphanem\data\library\lugat.db` dosyası da güncellendi (eskisi tarihli yedeklendi).
- [x] **Tefsir metinleri için "Türkçeye Çevir" eklendi, ciddi bir güvenilirlik uyarısıyla (2026-09-27,
      kullanıcı isteğiyle — "Arapça tefsiri Türkçe okumak istiyorum"):** TafsirCompare'da her kaynağın yanına
      bir düğme eklendi; Faz 8'in mevcut `aiChatStream` altyapısını (AI Asistan'la aynı) kullanarak seçili
      tefsirin tam metnini akışlı şekilde Türkçeye çeviriyor. **Ciddi dürüstlük notu, gerçek Ollama'ya karşı
      ölçüldü:** qwen3:14b, gerçek bir Kummî tefsir paragrafında (münafıklar hakkında) `think:false` ile ya
      "metin bozuk/anlaşılamıyor" dedi ya da **tamamen alakasız, uydurma bir çeviri** üretti (namazla ilgili,
      konuyla hiç ilgisi olmayan bir cevap) — bu, tek kelime çevirisinden daha ciddi bir hata, çünkü dini bir
      metne yanlış/uydurma bir görüş atfediyor. `think:true` ile aynı paragraf 150 saniyede bile
      tamamlanmadı (zaman aşımına uğradı), yani bu modelde pratik bir çözüm değil. Özellik, güçlü bir
      uyarıyla ("kaynak değil, doğrulamadan güvenmeyin") kalıyor çünkü altyapı doğru ve gelecekte daha
      yetenekli bir yerel model ile işe yarayabilir — ama qwen3:14b ile **şu haliyle güvenilir değil**,
      kullanıcıya doğrudan söylendi.
- [ ] Klasik sözlüklerin (Lisânü'l-Arab, el-Kâmûsü'l-Muhît, Tâcü'l-Arûs, es-Sıhâh, Müfredât, Lane's Lexicon)
      tam metni henüz içe aktarılmadı — bunlar temiz/yapılandırılmış veri olarak kolayca bulunamadı, ayrı bir
      araştırma gerektiriyor (muhtemelen Şâmile kaynaklı, Faz 5'in kapsamına daha yakın).
- [x] **Kritik hata düzeltmesi: kelime paneli Çince karakter gösteriyordu (2026-09-27, kullanıcı bildirdi —
      "bu neden hala cince aga bunu düzelt"):** Kök sebep `import_lugat.py`'nin morfoloji kaynağını
      (`quran-morphology.txt`, GitHub raw) `resp.text` ile okumasıydı; kaynak sunucu `Content-Type` başlığında
      karakter kümesi bildirmediğinden (`application/octet-stream`), `requests` kütüphanesi kodlamayı yanlış
      tahmin edip UTF-8 Arapça baytlarını Çince/CJK aralığına bozuyordu (ör. "بِ" → "亘賽"). `lugat.db`'deki
      130.030 `word_morphology` satırının 129.822'si etkilenmişti (diğer tüm veritabanları — tefsir, hadis,
      kitaplar, meal, Kur'an metni — temiz çıktı, bu yalnızca bu tabloyu etkiliyordu). Düzeltme:
      `resp.content.decode("utf-8")` ile açık kodlama; veriler yeniden içe aktarıldı ve 0/130.030 bozuk olarak
      doğrulandı. Regresyon testi eklendi (`test_fetch_morphology_lines_decodes_utf8_when_server_omits_charset`).
      Paketlenmiş uygulamanın `%AppData%\Roaming\kutuphanem\data\library\lugat.db` dosyası da güncellendi.
- [ ] Kelime tıklama sadece `text_uthmani`'nin boşlukla bölünmesiyle çalışıyor; Faz 9'da not edilen ~1735 ayetteki
      hatalı boşluk sorunu bu ayetlerde kelime hizalamasını da kaydırıyor (aynı kök sebep, aynı ertelenmiş çözüm).
- [x] Kök arama ekranı eklendi (2026-09-27): yeni "Lügat (Kök Arama)" sekmesi, sonuçları listeleyip ilgili ayete
      gidiliyor. Kur'an okuma ekranındaki kelime panelinde kök artık tıklanabilir bir düğme — tıklanınca doğrudan
      bu ekrana geçip o kökü arıyor.

## Faz 5 — Büyük korpus (2026-09-27)
- [x] spec §2.2'nin "otomatik keşif" yönteminin 1. adımı: `importers/discover_openiti_tafsirs.py`,
      OpenITI'nin güncel katalog metadatasını (14.107 eser) tarayıp tefsir etiketli/başlıklı olanları buluyor,
      aynı eserin farklı dijitalleştirmelerini (Şâmile/JK/ShamAY/Şîa vb.) tekilleştiriyor. Sonuç: 221 tekil tefsir
      adayı, `data/seed/openiti_tafsir_candidates.csv` dosyasına yazıldı.
- [x] Listede Zeydiyye gibi Sünni-dışı kaynaklar da var (ör. "Zaydiyya0000297"), yani mezhep çeşitliliği için
      gerçek potansiyel mevcut.
- [x] **`tafsir_entries` şeması `ayah_from`/`ayah_to` aralığına genişletildi** (spec §4'ün asıl tasarımı):
      `003_ayah_range.sql` migration'ı, tek-ayetlik Faz 1-2 verisini (ayah_from = ayah_to = ayah) kaybetmeden
      tabloyu yeniden kurdu; `getTafsirsForAyah` artık aralık içeren tefsirleri de (`? BETWEEN ayah_from AND
      ayah_to`) buluyor. Gerçek veritabanında denendi: 89.860 satırın tamamı sorunsuz taşındı.
- [x] **İlk gerçek OpenITI tefsiri içe aktarıldı ve doğrulandı: Tefsîru'l-Kummî** (Ali b. İbrahim el-Kummî, ö.
      329h, erken dönem bir İmâmiyye Şîa tefsiri, spec'in hedef listesinde "Kummî" olarak adı geçiyor).
      **Segmentasyon riski, spec'in korktuğu şekilde ele alınmadı** — metin içinde ayet aramak/eşleştirmek
      yerine, kaynağın kendi `### || [sura.ayet]` başlıkları (ör. `[2.8-15]`) doğrudan kullanıldı; yani
      "hangi metin hangi ayete ait" sorusu tahmin değil, kaynağın kendi beyanı. Bu yöntem sadece bu başlık
      biçimini kullanan kaynaklarda geçerli — genel/serbest nesir tefsirler için hâlâ geçerli değil (aşağıya
      bakın). İçe aktarmadan önce ayrıştırıcı gerçek dosyaya karşı doğrulandı: 2772 başlığın hepsi gerçek,
      aralıktaki (surah, ayah) çiftlerine karşılık geliyor (114 surenin tamamı, sıra bozulmadan, hiçbiri
      Kur'an'ın gerçek ayet sayısını aşmıyor) — bkz. `importers/import_tafsir_openiti.py`'nin başındaki not.
      Gerçek veritabanında da doğrulandı: `2:12` için sorgulandığında Kummî artık 14 Ehl-i Sünnet/Mu'tezile
      tefsirinin yanında, doğru "Şîa (İmâmiyye)" etiketiyle çıkıyor — yani mezhep filtresi de doğru çalışıyor.
- [ ] **Genel/serbest-nesir tefsirler için segmentasyon hâlâ yapılmadı:** yukarıdaki yöntem yalnızca kaynağın
      *kendi* açık ayet başlıkları olduğunda işe yarıyor. 221 adayın çoğunda (İbn Kesîr, Taberî tarzı çoğu
      OpenITI dijitalleştirmesi gibi) böyle bir başlık yok; onlar için ayet metnini nesir içinde çapa noktası
      olarak bulan bir eşleştirme algoritması gerekir ve bu, spec'in de belirttiği gibi yanlış alıntı riski
      taşır — bilinçli olarak hâlâ yapılmadı, ayrı ve dikkatli bir oturum gerektiriyor. Sırada denenebilecek
      adaylar: `data/seed/openiti_tafsir_candidates.csv`'deki diğer Şîa/İbâdî tefsirleri önce aynı `### ||
      [sura.ayet]` başlık biçimini kullanıp kullanmadığı kontrol edilerek taranmalı (bu biçim büyük ihtimalle
      altafsir.com kaynaklı başka dijitalleştirmelerde de var, örn. aynı listedeki Nur Thaqalayn, Tafsir Safi).
- [ ] Aynı yöntem hadis şerhleri, fıkıh ve diğer ilimler için de uygulanabilir (spec'in dediği gibi) ama henüz
      sadece tefsir için çalıştırıldı.

## Faz 6 — Zikir ve Evrâd (2026-09-27)
- [x] Delâilü'l-Hayrât'ın 8 hizbinin tamamı (haftanın 7 gününe + ek 8. hizbe göre) içe aktarıldı — sadece Arapça
      metin (kaynaktaki FR/EN/ID/FA/TR çevirileri, telif durumu belirsiz olduğu için alınmadı — projenin
      "modern çeviri gömülmez" kuralıyla tutarlı).
- [x] "Bugünün virdi" ekranı: uygulama açık gün hangisiyse o günün hizbini otomatik gösteriyor (spec §2.7).
- [x] Günlük "okudum" işaretleme, user.db'de tarihe göre kayıtlı (wird_log tablosu).
- [x] Zikir sayacı (tesbih) — say/sıfırla, oturum içi (kaydedilmiyor, kalıcı sayaç istenirse eklenebilir).
- [x] Takvim görünümü eklendi (2026-09-27): ay bazlı ızgara, o gün tamamlanan vird sayısını gösteriyor, bugün
      çerçeveyle vurgulanıyor, önceki/sonraki aya geçilebiliyor.
- [ ] Cevşenü'l-Kebîr, Hizbü'l-Bahr, Evrâd-ı Fethiyye, Evrâd-ı Bahâiyye, el-Hizbü'l-A'zam gibi diğer virdler
      henüz eklenmedi — Delâil dışında temiz/yapılandırılmış kaynak bulunamadı, ayrı araştırma gerekiyor.
- [ ] Tam ekran okuma modu / gece modu henüz yok (spec §2.7, genel tema sistemiyle birlikte Faz 9'da gelecek).

## Faz 7 — Siyer, fıkıh ve genel kitap okuyucu (2026-09-27)
- [x] **Genel kitap okuyucu** (spec §2.6): yeni `kitaplar.db` + `books`/`book_sections` şeması, İçindekiler
      (iki seviyeli: kitap/cüz → bab), tam metin gösterimi, kaldığın-yer takibi (user.db'deki mevcut
      `reading_progress` tablosu Kur'an'dan bağımsız olarak `book_id` bazında yeniden kullanıldı).
- [x] Siyer: İbn İshâk'ın *Kitâbü's-Siyer ve'l-Megâzî*'si (Yûnus b. Bükeyr rivayeti), OpenITI'nin gerçek
      Şamele dijitalleştirmesinden (doğrulanmış URL, bkz. catalog.yaml) içe aktarıldı — sadece Arapça, 69 bölüm.
- [x] Fıkıh: dört Sünni mezhebin temel muhtasar metinleri, hepsi OpenITI/Şamele'den gerçek, doğrulanmış
      kaynaklardan: Hanefî (Kudûrî), Şâfiî (Müzenî), Mâlikî (Halîl), Hanbelî (Hırakî) — toplam 923 bölüm.
- [x] `konu_karsilastirma` ekranı ("Fıkıh" sekmesi): 5 temel konu (Taharet, Namaz, Zekât, Oruç, Hac);
      her mezhebin metnindeki **kendi bab başlıklarıyla** eşleşen bölümler otomatik bulunup yan yana açılıyor
      (uydurma/elle etiketleme yok — sadece kaynağın kendi başlık metniyle tam-kelime eşleştirmesi;
      "الحجر" gibi alt dizeleri "حج" ile yanlışlıkla eşleştirmeyen kelime-sınırlı eşleştirme test edildi).
- [x] **Fıkıh ekranı Hanefî'ye daraltıldı, kütüphane genişletildi (2026-09-27, kullanıcı isteğiyle):**
      `link_topics` artık sadece `mezhep: Hanefî` etiketli kitapları bağlıyor — Müzenî/Halîl/Hırakî verisi
      veritabanında duruyor, sadece Fıkıh ekranından kaldırıldı (silinmedi, `link_topics` docstring'inde not
      edildi). Üç yeni Hanefî kaynağı gerçekten içe aktarıldı: **el-Hidâye** (Merğînânî, 229 bölüm),
      **Nûru'l-Îzâh** (Şurunbulâlî, 380 bölüm), **el-Câmiu's-Sağîr** (İmam Muhammed eş-Şeybânî, 190 bölüm) —
      üçü de OpenITI'den gerçek, doğrulanmış URL'lerle. El-Hidâye ve Nûru'l-Îzâh, mevcut `### |`/`### ||`
      başlık biçiminden farklı bir biçim kullanıyor (`# |1 ... 1` / `# |2 ... 2` / `# |...`); bunun için
      `parse_markdown_numbered` adında ikinci bir ayrıştırıcı yazıldı (`heading_style: numbered` alanıyla
      seçiliyor), gerçek dosyalara karşı doğrulandı. **el-Bināye** (Aynî'nin Hidâye şerhi) da kullanıcı onayıyla
      eklendi: devasa bir eser (OpenITI'de iki dijitalleştirmesi var — "BK1" 346 bin, "BK2" 2,3 milyon kelime;
      her ikisi de aynı 13 ciltlik baskının aynı son sayfasında bitiyor, yani aynı eserin iki ayrı
      dijitalleştirmesi, art arda gelen iki parça değil — "pri" (birincil) durumundaki BK2 kullanıldı, BK1
      atlandı). Sonuç: 3387 bölüm, 12,2 MB metin. **Kalite notu:** bu baskının kendi OpenITI işaretlemesi
      tutarsız — bölüm başlıklarının bir kısmı gerçek ve açıklayıcı (ör. "[تعريف الوضوء]"), bir kısmı ise
      metnin kendi madde numaralama/dipnot işaretlerinden kalma anlamsız kalıntılar ("......", "1 -", boş
      başlık) — kaynağın kendi düzensizliği, elle temizlenmedi/uydurulmadı; İçindekiler listesinde bu şekilde
      görünüyor. "Diyanet kitabı" olarak istenen kaynak hâlâ eklenmedi: hangi eser olduğu netleşmedi ve
      muhtemelen modern/telifli. El-Câmiu'l-Kebîr (Şeybânî'nin fıkıh eseri, hadis derlemeleriyle
      karıştırılmasın) OpenITI korpusunda bulunamadı.
- [x] **Fark edilen ayrı bir hata düzeltildi:** el-Hidâye gibi bazı OpenITI metinlerinde `PageVnnPnnn` sayfa
      işaretleri gibi cümle ortasına serpiştirilmiş `msNNN` (yazma nüsha varak) işaretleri vardı; `import_book.py`
      bunları hiç temizlemiyordu — mevcut 4 kitaptaki 282 bölüm bu artefaktları taşıyordu. Artık ikisi de aynı
      şekilde temizleniyor (orijinal metnin kendisi değişmedi, sadece dijitalleştirme artefaktı); tüm kitaplar
      yeniden içe aktarılıp doğrulandı.
- [x] Siyer olay indeksi ("Siyer" sekmesinde bir kenar paneli): olay adına tıklayınca ilgili bölüme atlıyor.
      Sadece bu içe aktarılan parçanın gerçekten anlattığı olaylar eklendi: Fil Vakası, Habeşistan'a İlk
      Hicret, Uhud Gazvesi.
- [ ] **Önemli sınırlama:** İbn İshâk'ın bu rivayeti tam değil, bir parça (5. cüzün ortasında, Uhud'un hemen
      başında kesiliyor). Spec'in istediği Bedir, Hendek, Hudeybiye, Mekke'nin Fethi, Vedâ Haccı gibi olaylar
      bu kaynakta yok — bunlar için İbn Hişâm'ın tam nüshası veya başka bir tam siyer kaynağı gerekiyor
      (ayrı bir araştırma/indirme işi, bilinçli olarak bu fazda yapılmadı).
- [ ] Ca'ferî (Şîa) fıkhı için gerçek bir aday bulundu (el-Muhtasaru'n-Nâfi', Muhakkik-i Hillî) ama bu tek
      dijitalleştirmesinde `###` bab başlığı işaretlemesi yok (düz, işaretsiz metin) — güvenilir bölümleme
      yapılamadığından içe aktarılmadı; başka bir dijitalleştirme aranmalı.
- [ ] Hadis Usûlü terimler sözlüğü (sahih/hasen/zayıf/mürsel tanımları) ve Nahiv konu listesi yapılmadı:
      temiz, yapılandırılmış, telif durumu net bir kaynak bulunamadı; bu tanımları kendimiz yazmak
      "orijinal kaynağı asla değiştirme/uydurma" ilkesine aykırı olacağından tercih edilmedi.
- [ ] Şahıs indeksi ve harita/yer indeksi (spec §2.5) yapılmadı; olay indeksiyle aynı `book_sections`
      altyapısı üzerine kurulabilir, ayrı bir oturum gerektiriyor.
- [ ] Künye/basılı sayfa numarası takibi (`Kurtubî, c. 3, s. 45` gibi alıntı) hâlâ yapılmadı — OpenITI
      metinlerindeki "PageVxxPxxx" işaretleri içe aktarımda atıldı (Faz 9'daki tefsir sayfa-numarası notuyla
      aynı, bilinçli olarak ertelenen kapsam).
- [x] Not alma: Faz 9'da tüm bölümlere eklendi (bkz. Faz 9 notu). Vurgu (highlight) hâlâ yok.

## Faz 8 — Yapay zekâ asistanı, yerel Ollama ile (2026-09-27)
- [x] Gerçek, çalışan Ollama bağlantısı (`http://localhost:11434`, tamamen yerel/offline — bulut yedeği yok,
      bilinçli bir tercih: Ollama çalışmıyorsa hata olduğu gibi kullanıcıya gösterilir).
      Bu makinede zaten kurulu olan Ollama'ya karşı test edildi (qwen3:14b ile gerçek bir sohbet isteği
      ve bge-m3 ile gerçek bir embedding isteği elle doğrulandı).
- [x] Model seçimi: yalnızca "completion" yeteneğine sahip modeller listede gösteriliyor (embedding-only
      modeller — ör. bge-m3 — sohbet için otomatik gizleniyor).
- [x] Sohbet paneli ("Yapay Zekâ Asistanı" sekmesi): serbest soru-cevap, sistem mesajıyla "fetva vermez,
      sadece verilen kaynağa dayanır, bilmediğini söyler" talimatı.
- [x] **Kaynaklı soru-cevap:** Kur'an okuma ekranında bir ayet seçiliyken "Seçili ayeti bağlam olarak kullan"
      kutusu işaretlenirse, o ayetin gerçek Arapça metni + o anki tüm tefsir metinleri isteğe otomatik
      ekleniyor — yapay zekâ sadece bu gerçek kaynak metne dayanarak cevap veriyor (test edildi).
- [ ] **Önemli sınırlama — tam vektör/embedding indeksi hâlâ yok:** yerel bge-m3 ile tek bir embedding isteği
      bile ~2-10 saniye sürdüğü için (ölçüldü), Kur'an'ın 6236 ayetini embedlemek bile onlarca dakika sürer;
      bu hâlâ kapsam dışı. Ama aşağıdaki madde bunun büyük kısmını embedding'e ihtiyaç duymadan kapatıyor.
- [x] **"Kütüphanede tüm kaynaklarda ara" (RAG) eklendi (2026-09-27, kullanıcının ana isteği üzerine):**
      kullanıcı "namaz konusunu tüm kaynaklardan anlat" gibi serbest bir Türkçe soru sorduğunda, uygulama
      embedding beklemeden önce şunu yapıyor: (1) soru metninde ayet aralığı/sure ad text geçen bir sure adı
      geçiyorsa (`surahs.name_tr` ile eşleştirilerek) ilgili ayeti ve tüm tefsirlerini, (2) bir fıkıh konusu
      (Taharet/Namaz/Zekât/Oruç/Hac) geçiyorsa **her mezhepten** (Fıkıh ekranının Hanefî kısıtlaması sadece o
      ekran için, veri silinmedi — bkz. yukarıdaki not) ilgili bölümleri kitaplar.db'den canlı olarak buluyor,
      bulduklarını yapay zekâya "sadece bunlara dayanarak cevap ver, kaynağını belirt" talimatıyla veriyor.
      Hiçbir şey bulunamazsa yapay zekâ hiç çağrılmıyor, kullanıcıya doğrudan "bulamadım" deniyor (spec'in
      "uydurmaz" kuralı, modele güvenmeden uygulama seviyesinde garanti ediliyor). Cevabın altında bulunan
      her kaynak için tıklanabilir bir "Git" bağlantısı var. **Gerçek kütüphaneye karşı doğrulandı:** "Zümer
      suresinin 53. ayetindeki tefsirleri anlat" → gerçek 39:53 ayeti + Taberî tefsiri; "Namaz konusunu tüm
      kaynaklardan anlat" → Kudûrî/Müzenî/Halîl/Hırakî'nin (4 mezhep) gerçek bab metinleri; "yarın hava nasıl
      olacak" → doğru şekilde `null` (bulunamadı). **Bu arada gerçek, önceden var olan bir hata bulundu ve
      düzeltildi:** herhangi bir arama kutusuna (Genel Arama dahil) nokta/tırnak/parantez/tire içeren bir
      metin yazmak (`"53. ayet"` gibi çok sıradan bir şey) `fts5: syntax error` ile bütün aramayı çökertiyordu
      — `toFtsMatchQuery` eklenerek tüm arama fonksiyonları (searchAyahs/searchHadiths/searchTafsirs/
      searchBookSections) bu karakterleri güvenli şekilde temizliyor artık. Tam anlamsal (embedding tabanlı)
      arama hâlâ yok; bu, anahtar kelime/başlık eşleştirmesiyle çalışıyor (Türkçe soru kelimesi ile sure/konu
      adının kendisi eşleşiyor, çeviri gerekmiyor).
- [x] **Tefsir/Fıkıh karşılaştırma özeti kısayolu eklendi (2026-09-27):** her iki ekranda da "Yapay Zekâ ile
      Özetle" düğmesi, o an ekranda görünen (mezhep filtresine uyan) tefsir/fıkıh metinlerinden otomatik bir
      istem kurup Yapay Zekâ Asistanı sekmesine geçiyor ve sohbet kutusuna dolduruyor; gönderme hâlâ kullanıcının
      elinde. Serbest Arapça→Türkçe çeviri için ayrı bir kısayol hâlâ yok, sohbet panelinden elle yapılabilir.
- [x] **Sohbet geçmişi kalıcı hale getirildi (2026-09-27):** yeni `ai_chat_messages` tablosu (user.db); uygulama
      açılışında önceki sohbet geri yükleniyor, "Yeni Sohbet" düğmesi geçmişi temizliyor.
- [x] **Yanıt akışı (streaming) eklendi (2026-09-27):** eski tek seferlik `ollamaChat`/`ai:chat` kaldırılıp
      yerine `ollamaChatStream` kondu — Ollama'nın NDJSON akışını satır satır okuyup her parçayı
      `ai:chat-chunk` IPC olayıyla anlık gönderiyor; cevap artık geldikçe ekranda büyüyor, 30-60 saniye
      sessiz beklemek yerine. Gerçek Ollama'ya karşı elle doğrulanmadı (bu ortamda çalışan bir Ollama yok);
      satır bölünmesi dahil akış ayrıştırma mantığı birim testleriyle doğrulandı.

### Evren bulut modeli (2026-09-28)
- [x] OpenAI uyumlu Evren chat-completions istemcisi eklendi (`cloudLlm.ts`): SSE akışı, `[DONE]`, parçalı network chunk'ları ve stream'siz çeviri yanıtı destekleniyor.
- [x] Ollama varsayılan kalacak şekilde AI IPC'lerine `provider` yönlendirmesi eklendi; Evren yalnızca kullanıcı üç ayarı doldurduğunda model listesinde görünür.
- [x] AiAssistant içine açılır "Bulut Modeli Ayarları" paneli eklendi: tam Base URL, API anahtarı ve model adı `user.db` settings tablosunda tutuluyor. Bulut seçilince veri gönderim uyarısı gösteriliyor.
- [x] Evren anahtarı kaynak koda/testlere yazılmadı; yerel ayar olarak saklandı. Gerçek model listesi anahtarla doğrulandı; varsayılan model `auto`.
- [x] SSE, stream'siz yanıt, HTTP hata ve bulut UI durumları için testler eklendi.
- [x] Tefsir karşılaştırmasındaki açık "Türkçeye Çevir" eylemi, Evren ayarları varsa doğrudan güçlü bulut modele yönleniyor; karşılaştırma/fıkıh özetinden asistana geçişte de Evren tercih ediliyor (Ollama yoksa bile).

## Faz 9 — Kişisel kitaplık ve cila (2026-09-27)
- [x] **Kişisel kitaplık** (spec §2.8): dosya seçici ile PDF/EPUB ekleme (`personal_books`, user.db —
      kütüphane sıfırdan kurulsa bile silinmez), raf/etiket alanı, listeden kaldırma. Açma, işletim
      sisteminin kendi varsayılan PDF/EPUB görüntüleyicisine devrediliyor.
- [x] **Genel arama** (spec §2.10): tek kutudan Kur'an + Hadis + (Faz 7'nin) genel kitap bölümleri aynı anda
      aranıyor, sonuçlar türe göre gruplanıyor. Bu, Faz 3 ve Faz 7'de "arayüzü yok" diye not edilen hadis ve
      kitap tam-metin aramasını da fiilen tamamlıyor. Kur'an sonuçlarına tıklayınca ilgili ayete gidiliyor.
- [x] **Tefsir tam metin araması genel aramaya eklendi (2026-09-27):** `tafsir_entries_fts` artık
      harekeli/ham metin yerine normalize edilmiş metni indekliyor (bkz. `002_normalize_fts.sql`), diğer tüm
      FTS tabloları gibi. `import_tafsir.py`'de ayrıca fark edilen bir hata düzeltildi: `load_catalog()`
      catalog.yaml'daki Faz 7'nin `kitap` tipi kayıtlarını da (source_slug'ı olmayan) tefsir sanıp çökmeye
      neden oluyordu; artık sadece `type: tefsir` kayıtları alınıyor. 15 tefsirin tamamı (89.860 kayıt)
      normalize edilmiş FTS ile yeniden içe aktarıldı ve gerçek veri üzerinde arama doğrulandı.
- [x] Hadis/kitap arama sonuçlarına tıklayınca ilgili ekrana/bölüme gitme eklendi (2026-09-27): Genel Arama'daki
      her sonuç türünde artık "Git" düğmesi var (Kur'an zaten vardı); Hadis "kitap no'ya git" ve Siyer/Fıkıh
      bölüm seçimiyle aynı mekanizmayı kullanıyor.
- [ ] PDF/EPUB için uygulama içi okuma modu (pdf.js/epub.js), kaldığı sayfayı hatırlama, ve metin çıkarımı
      ile genel aramaya dahil etme henüz yapılmadı — bunlar ayrı, daha büyük bir entegrasyon işi.
- [x] **Tema seçimi eklendi: açık / koyu / sepya (2026-09-27).** Beklenenin aksine bileşen bileşen bir
      refactor gerekmedi: Tailwind v4, `@theme`'de tanımlanan her rengi (kendi `stone-*` paleti dahil) bir CSS
      değişkeni olarak üretiyor (`.bg-stone-100 { background-color: var(--color-stone-100) }`) — derlenmiş
      CSS'te doğrulandı. Bu yüzden tema, `:root[data-theme='dark']`/`='sepia'` altında sadece bu değişkenleri
      yeniden tanımlayarak çalışıyor; hiçbir bileşen dosyasına dokunulmadı. Koyu temanın `stone` skalası, açık
      temanın kendi parlaklık eğrisinin aynası (50↔950, 100↔900, ...); rubric/mushaf/gold vurgu renkleri koyu
      zeminde okunaklı kalması için elle parlatıldı. Seçim `settings` tablosunda (user.db, Faz 1'den beri
      kullanılmıyordu) kalıcı. Derlenmiş CSS'te her iki tema bloğu da doğrulandı.
- [x] **Not alma ve yer imi eklendi (2026-09-27):** Ayet, hadis ve kitap bölümü ekranlarında (seçili/açık öğe
      için) "☆ Yer imi" ve "Not ekle" araçları var — jenerik `target_type`/`target_id` şeması (Faz 1'den beri
      hazırdı) üzerinden çalışıyor, tek bir `NotesBookmark` bileşeni her üç ekranda da kullanılıyor. Yeni bir
      "Favoriler" sekmesi tüm yer imlerini, notları ve son okunanları (reading_progress'ten) listeleyip ilgili
      yere "Git" düğmesiyle gidiyor.
- [ ] **Vurgulama (highlight) hâlâ yok:** spec'in `highlights` şeması (metin aralığı + renk) hiç migrate
      edilmedi — Arapça RTL metinde aralık seçimi/offset saklama ayrı, daha riskli bir iş; bilinçli olarak bu
      turda kapsam dışı bırakıldı.
- [ ] Replace the placeholder app icon with real artwork.
- [ ] Kur'an metni gösterim kaynağını değerlendir: `ara-quranuthmanihaf` (fawazahmed0/quran-api) 1735 ayette
      hareke işaretiyle harf arasına gerçek bir boşluk koyuyor (ör. 2:2 "هُدࣰ ى" — font'a özel bir kodlama
      hatası, biz eklemedik). Arama zaten `text_simple`'dan indeksleniyor (bkz. Faz 1 review fix), yani arama
      etkilenmiyor; sorun sadece Kur'an okuma ekranındaki görsel boşluk. "Orijinal metni asla bozma" kuralı
      gereği otomatik düzeltme yapılmadı — Tanzil/alquran.cloud'un Uthmani baskısına geçmek veya farklı bir
      kaynak değerlendirmek gerekebilir.
- [x] `tefsir_entries` şeması `ayah_from`/`ayah_to` aralığına genişletildi (bkz. Faz 5 notu, 2026-09-27). Not:
      Celâleyn gibi tafsir_api kaynaklı tefsirler hâlâ tek-ayet (`ayah_from = ayah_to`) olarak geliyor çünkü
      kaynağın kendi JSON'u ayetleri birleştirdiğinde birleşen ayet numaralarını atlıyor, aralık bildirmiyor;
      bu üstteki not hâlâ geçerli, sadece şema artık aralık *destekliyor*, tafsir_api'nin kendisi hâlâ vermiyor.

## Meal karşılaştırma (2026-09-27, kullanıcının istediği tefsir akışının parçası)
- [x] Kullanıcının tarif ettiği akış: ayet seç → Arapça (zaten vardı) → **birden fazla meal karşılaştırması**
      (yeni) → tefsir listesi → bir tefsire tıkla → o tefsirin Arapçası + "Türkçeye Çevir" ile yan yana Türkçesi
      (zaten vardı, artık grid'de yan yana). Yeni `meal_sources`/`meal_entries` tabloları (quran.db), her meal
      kaydı `origin_url` + `license_note` alanlarını zorunlu tutuyor — bir importer bunları sessizce
      kaybedemez. Ekranda meal'in lisans notu artık doğrudan görünüyor (sadece bir bağlantı değil), hangisinin
      kamu malı hangisinin doğrulanması gerektiği ayet başında belli oluyor.
- [x] Dört meal içe aktarıldı: **Elmalılı** (alquran.cloud/Tanzil üzerinden, kaynağın kendi notu "Public
      domain"), **Diyanet** (aynı kaynaktan ama kamu malı iddiası yok, sadece atıf), **Kur'an Yolu** (Diyanet'in
      resmi `kuran.diyanet.gov.tr` sayfa API'sinden doğrudan çekildi, 6236 ayetin 6232'si — kalan 4'ü kaynağın
      kendisi boş döndürdü), **Ömer Nasuhi Bilmen** (GitHub aynası, lisansı doğrulanmamış).
- [ ] **Önemli telif notu:** Diyanet, Kur'an Yolu ve Ömer Nasuhi Bilmen meâlleri muhtemelen hâlâ telif altında
      ve üçüncü parti kaynaklardan (doğrulanmamış lisanslı GitHub aynaları / Diyanet'in kendi sitesi) alındı.
      Bu, projenin kendi kuralıyla ("modern mealler uygulamaya gömülmez, kullanıcı kendi ekler") çelişiyor.
      **Kullanıcıya soruldu ve bilerek kişisel/tek kullanıcılık kullanım için kalmasına karar verildi**
      (dağıtılmıyor/satılmıyor, sadece kendi bilgisayarında). Uygulama dışına dağıtılacaksa bu karar yeniden
      gözden geçirilmeli.
- [ ] Bir veri kalitesi hatası bulundu ve düzeltildi: `download_meals.py` GitHub aynasının kendi `source`/
      `license` alanlarını (ör. Elmalılı için gerçek "Public domain" notu) kontrol etmeden genel bir "doğrulanmalı"
      notuyla eziyordu; artık önce kaynağın kendi alanlarına bakıyor.

## Klasik Arapça tefsir genişlemesi (2026-09-28, Codex'in yarım kalan işinin devamı)
- [x] Kullanıcının verdiği plana göre 6 klasik Arapça tefsir hedeflendi: Mâtürîdî, İbn Âşûr, Ebû Hayyân, Vâhidî,
      Kuşeyrî, Şevkânî. **4'ü spa5k/tafsir_api'de gerçekten bulundu ve tam olarak içe aktarıldı** (Ebû Hayyân
      el-Bahrü'l-Muhît 6236, İbn Âşûr et-Tahrîr ve't-Tenvîr 6236, Şevkânî Fethu'l-Kadîr 6236 — hepsi eksiksiz;
      Vâhidî için istenen "Esbâbü'n-Nüzûl" bu API'de yok, bulunan tek Vâhidî eseri "el-Vecîz" 1510/6236 ayetle
      kısmi, kaynağın kendi eksikliği, uydurulmadı). Kalıcı olarak `catalog.yaml`'a eklendi (geçici
      `catalog_tafsir_expansion.yaml`/`tefsir_taxonomy.yaml` taslak dosyalarındaki sınıflandırma buraya
      taşındı, taslak dosyası silindi — tek doğruluk kaynağı yine `catalog.yaml`).
- [x] **Mâtürîdî (Te'vîlât) OpenITI'den gerçek olarak içe aktarıldı:** ham metin önce `### ||` ayet başlığı
      biçimini kullandığı doğrulandı (1114 başlık, hepsi gerçek/aralıktaki sûre.ayet çiftlerine karşılık
      geliyor — Kummî'de yapılan doğrulamanın aynısı), sonra `import_tafsir_openiti.py` ile aktarıldı. 114
      sûrenin tamamı kapsanıyor.
- [x] **Gerçek bir hata bulundu ve düzeltildi: `import_tafsir_openiti.py`'nin kaynak filtresi tefsirkutuphanesi
      kaynaklarını da yakalıyordu.** Filtre "tefsir tipinde, source_slug'ı olmayan" her kaydı alıyordu, ama
      17 Türkçe tefsirkutuphanesi kaydı da bu tanıma uyuyor (onların ayracı `source_slug` değil
      `tefsirkutuphanesi_folder`) — düzeltilmeden bu script çalıştırılsaydı o 17 kaynağın gerçek verisini
      SİLİP yerine "https://tefsirkutuphanesi.net" ana sayfasını ham OpenITI metni gibi ayrıştırmaya çalışıp 0
      satır yazacaktı. Filtre `tefsirkutuphanesi_folder` alanını da hariç tutacak şekilde düzeltildi, regresyon
      testi eklendi.
- [ ] **Kuşeyrî (Letâifü'l-İşârât) OpenITI'de bulundu ama farklı bir biçimde:** `### ||` başlığı yok, bunun
      yerine ayet metnini doğrudan alıntılayan `# . | <ayet> | <yorum>` satır biçimi kullanıyor. Bu, Faz 5'in
      "riskli" dediği anchor-eşleştirme yöntemine daha yakın (yanlış alıntı riski), bilinçli olarak bu turda
      yapılmadı — ayrı, dikkatli bir parser/doğrulama gerekiyor.
- [ ] **Türkçe telifli tefsirler (Kur'an Yolu Tefsir, Ömer Nasuhi Bilmen, Süleyman Ateş, Diyanet Açıklamalı)
      hiç eklenmedi — kullanıcının kendi planı bunu istiyor:** otomatik internetten kopyalama yapılmayacak,
      resmî bağlantı/kullanıcının kendi PDF'si/izinli veri dosyası ile eklenecek. Kapsam dışı bırakıldı.
- [x] **Masaüstü senkronizasyonu sırasında gerçek bir veri kaybı riskiyle karşılaşıldı ve düzeltildi:**
      `tasklist | grep -i kutuphanem` kontrolü Türkçe "Kütüphanem.exe" adındaki "ü" harfini eşleştiremediği
      için uygulama gerçekte AÇIKKEN "kapalı" sanıldı; `tefsir.db`'nin masaüstü kopyasının üzerine yazma
      yarıda kesildi (1 GB'da durmuş, bozuk bir dosya bıraktı). Hemen fark edildi, önceden alınan yedekten
      geri yüklendi, uygulama doğru şekilde (Win32_Process/CommandLine ile) kapatılıp senkronizasyon
      checksum doğrulamasıyla tekrarlandı — masaüstündeki `catalog.db`/`tefsir.db` artık geliştirme
      kopyasıyla bayt bayt aynı doğrulandı.

## Tefsir/meal ekranı: hepsi otomatik değil, kendin seç (2026-09-28, kullanıcı isteğiyle)
- [x] Kütüphane 33 tefsire (16 Arapça + 17 Türkçe) çıkınca "ayet seçilince hepsi otomatik dolsun, istemediğini
      mezhep filtresiyle gizle" akışı kalabalıklaştı. Kullanıcı: "hepsi olmasın, gözükmesin, ben seçeyim" dedi.
      Artık ayet seçilince hiçbir tefsir/meal otomatik gözükmüyor; "Tefsir Seç" / "Meal Seç" düğmeleriyle açılan
      bir kaynak listesinden (Türkçe/Arapça gruplu, mezhep bilgisiyle) istediği kaynakları işaretliyor.
- [x] Seçim **kalıcı** (kullanıcı onayıyla): `user.db`'nin `settings` tablosuna kaydediliyor
      (`tefsir:selected-sources`, `meal:selected-sources`), bir dahaki ayete/oturuma geçince de aynı seçim
      duruyor — "benim favori tefsirlerim" gibi çalışıyor, spec §2.2'nin öngördüğü filtre fikrinin daha net hali.
      Eski mezhep-checkbox-ile-gizle yaklaşımı (`MezhepFilter`) tamamen kaldırıldı.
- [x] `listTafsirSources`/`listMealSources` IPC'leri eklendi (seçim ekranının o anki ayetten bağımsız,
      kütüphanedeki tüm kaynaklarla dolabilmesi için); yeniden kullanılabilir `SourcePicker.tsx` bileşeni yazıldı.
      12 test güncellendi/eklendi, hepsi geçiyor.

## Gerçek Türkçe tefsir çevirileri — tefsirkutuphanesi.net (2026-09-27, kullanıcı isteğiyle)
- [~] **Yapay zekâ çevirisi yerine gerçek kaynak:** kullanıcı "çeviri kısmında sıkıntılar var, Türkçe kaynak
      bulabilirsek daha iyi olur" dedi ve tefsirkutuphanesi.net'i gösterdi. Site 17 Türkçe tefsir/meal içeriyor;
      10 tanesi kütüphanedeki Arapça tefsirlerin birebir karşılığı (Celâleyn, Beyzâvî, Nesefî, Kurtubî,
      Dürrü'l-Mensûr, Ebüssuûd, Fahreddin Râzî, Taberî, İbn Kesîr, Keşşâf), 7'si yeni (Zâdü'l-Mesîr, Muhtasar
      Rûhu'l-Beyân, Elmalılı orijinal+sadeleştirilmiş, Besâiru'l-Kur'an, Fî Zılâli'l-Kur'an, Tefhimü'l-Kur'an).
- [x] **Site yapısı çözüldü:** eski, session tabanlı bir PHP uygulaması (changesession.php + gettext.php,
      sadece AJAX) ama her ayetin tefsiri, oturum/çerez gerektirmeyen sabit bir statik dosya olarak da
      sunuluyor: `/Kitaplar/Tefsir/{folder:02d}/{surah:03d}/{ayah:03d}.htm`. `folder`, menüdeki sıralamayla
      birebir aynı değil (folder 09'da boşluk var, book id 9-17 bu yüzden +1 kaymış) — her kitap gerçek
      `changesession.php` isteğiyle tek tek doğrulandı (bkz. `download_tefsirkutuphanesi.py`'nin BOOKS listesi).
      `robots.txt` tüm taramaya izin veriyor (`Disallow:` boş).
- [x] **Aynı kodlama hatası riski burada da vardı, önceden kontrol edildi:** sunucu yine charset bildirmiyor
      (import_lugat.py'deki hatayla aynı sınıf), ama elle doğrulandı: bazı kitaplar (Celâleyn, Elmalılı, Fizilal)
      ham UTF-8 bayt kullanıyor, bazıları (Keşşâf) salt ASCII + HTML varlıkları (`&acirc;` gibi) kullanıyor —
      `clean_text()` ikisini de güvenle ele alıyor (utf-8 decode + html.unescape, entity yoksa unescape no-op).
- [x] `download_tefsirkutuphanesi.py` (önbellekli, devam ettirilebilir indirici, sayfa başına gecikmeli) ve
      `import_tafsirkutuphanesi.py` (tefsir.db'ye aktarır) yazıldı, testler geçti (10 yeni test).
- [x] `TafsirEntry`'ye `language` alanı eklendi (`getTafsirsForAyah` artık `s.language` de döndürüyor);
      TafsirCompare ekranında Türkçe kaynaklar küçük bir "TR" rozetiyle, soldan sağa ve normal fontla gösteriliyor,
      "Türkçeye Çevir (yapay zekâ)" düğmesi zaten Türkçe olan kaynaklarda gizleniyor.
- [x] **Tamamlandı (2026-09-28):** 17 tefsirin tamamı indirildi (106.012 sayfa) ve içe aktarıldı (106.004 kayıt,
      17 kaynak). Doğrulama: 0 CJK/kodlama bozulması, 0 boş/aşırı kısa kayıt, FTS araması her yeni kaynakta
      test edildi ve çalışıyor. `catalog.db` + `tefsir.db` (artık 2,78 GB) paketli uygulamanın veri klasörüne
      senkronize edildi. Birkaç kaynakta (Beyzâvî -1, Dürrü'l-Mensûr -4, Besâir -1, İbn Kesîr -2) beklenenden
      birkaç kayıt eksik — kaynağın kendi sayfalarının boş/erişilemez çıkması, uydurulmadı.
- [x] **İki gerçek hata bulundu ve düzeltildi, saatler süren indirme sırasında canlı ortamda:**
      (1) Sunucu tek bir uzun oturumda bir noktada bağlantıyı koparıyor (`ConnectionResetError`) — `fetch_page`
      artık üstel beklemeyle 5 kez yeniden deniyor, bir kitap tüm denemelere rağmen başarısız olursa o kitap
      atlanıp devam ediliyor. (2) Bu ortam (Claude Code) bellek baskısı altında arka plan işlemini iki kez
      kendiliğinden durdurdu (bir hata değil, kaynak koruması) — kullanıcı onayıyla kaldığı yerden (önbellek
      sayesinde) yeniden başlatıldı.
- [x] **Üçüncü, farklı bir hata: sunucunun KENDİSİ tek bir sayfayı kalıcı olarak bozuk servis ediyor**
      (`/Kitaplar/Tefsir/15/003/010.htm`, İbn Kesîr 3:10) — taze bir `curl` isteğiyle bile doğrulandı, bizim
      önbelleğimizin veya ağ bağlantımızın sorunu değil. `import_source` artık böyle bir sayfayı (UTF-8 çok
      baytlı dizinin ortasında kesik) uyarı basıp atlıyor, tüm 17 kitaplık içe aktarmayı çökertmiyor.
- [x] İndiriciye ayrıca önbellek bütünlüğü kontrolü eklendi: önbellekteki bir dosya UTF-8 olarak decode
      edilemiyorsa (ör. bizim tarafımızda yarım kalmış bir yazma), bozuk sayılıp ağdan yeniden indiriliyor —
      "dosya var" kontrolü artık tek başına yeterli sayılmıyor.
- [ ] **Bilinen veri kalitesi notu:** Keşşâf gibi bazı kaynakların ham metninde satır sonu tirelemesi kalmış
      görünüyor (ör. "oku- nan" = "okunan") — kaynağın kendi PDF/dijitalleştirme kalıntısı, "orijinali bozma"
      kuralı gereği elle düzeltilmedi.
- [ ] Besâiru'l-Kur'an'ın müellifi sitenin kendi sayfasında net görünmüyor; `author: null` olarak bırakıldı,
      uydurulmadı — doğrulanırsa güncellenmeli.
- [ ] Telif durumu meal kararıyla aynı: site "Tüm hakları saklıdır" diyor, kişisel kullanım kararıyla eklendi;
      dağıtım söz konusu olursa yeniden değerlendirilmeli.
- [ ] Ham HTML önbelleği (`data/raw/tefsirkutuphanesi/`, ~106.012 küçük dosya) artık silinebilir — importer
      her zaman yeniden indirebilir; şu an sadece disk yer kaplıyor, henüz temizlenmedi.

## Hadis / tefsir / Kur'an denetiminden kapatilan iyilestirmeler (2026-10-02)
- [x] Hadislerde kitap bazli Arapca ve Turkce arama; kaynak edisyonu, kaynak ici numara ve varsa aktarilan grade bilgisi.
- [x] Global arama hadislerinde dahili kitap kodu yerine kitap adi, hadis numarasi, bolum ve Turkce metin.
- [x] Tefsirde sabit dort kaynak fallback'i kaldirildi; secilmeyen kaynak artik gosterilmiyor. Okuma bolumleri ve kopyalanabilir dijital kaynakli atif eklendi; AI ozet girdisi sinirlandi.
- [x] Kur'an metni Tanzil Uthmani kaynak metni ve ayet konumlariyla yenilendi: 6236 ayet, 604 sayfa, 30 cuz, 240 hizb ceyregi. Arayuze konum secicileri ve kaynak atfi eklendi.
- [x] Meal lisans bildirimi: Diyanet/Kur'an Yolu verisinde toplu yeniden dagitim izni acikca belgelenmedigi icin uygulama icinde kaynak notu gosteriliyor.
- [ ] Veri kapsam sinirlari devam ediyor: Musned-i Ahmed icin bu veri paketinde guvenilir Turkce edisyon yok; Kutub-i Sitte disindaki hadis kitaplari farkli numaralandirma/parser ve kaynak/lisans denetimi istiyor. Hadis bab basliklarinin kaynak dilinde olmasi ve bazi koleksiyonlarda kisi bazli grade bulunmamasi kaynak verisinin siniridir; ceviri/hukum uydurulmayacak.
- [ ] Dagitilabilir mobil/masaustu pakete Tanzil, hadis ve meal verisi eklemeden once metin/edisyon ve ceviri haklari birlikte incelenmeli. Atif tek basina ucuncu taraf ceviri haklarini vermez.
