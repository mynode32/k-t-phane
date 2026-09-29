# Changelog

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
