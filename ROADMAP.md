# Roadmap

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
- [ ] Tefsir metinlerinde tam metin arama ekranı henüz yok (tafsir_entries_fts veritabanında hazır, arayüzü yok).
- [ ] Şîa, İbâdiyye gibi mezheplerin ayet-hizalı tefsiri spa5k/tafsir_api'de bulunamadı; bunlar muhtemelen Faz 5'in
      OpenITI/Şâmile + segmentasyon işiyle gelecek.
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
- [ ] Hadis tam metin arama arayüzü yok (hadiths_fts veritabanında hazır, Kur'an aramasındaki gibi arayüz eklenmedi).
- [ ] Şîa hadisleri (Kütüb-i Erbaa) bu kaynakta yok; ayrı bir kaynak/importer gerekecek.
- [ ] Bölüm (bâb) adları kaynakta sadece İngilizce mevcut (ör. "Revelation") — Arapça/Türkçe karşılığı yok.

## Faz 4 — Lügat (2026-09-27)
- [x] Kur'an'ın tamamı için kelime kelime sarf (morfoloji) verisi içe aktarıldı: 130.030 morfolojik parça,
      1651 farklı kök — kaynak: Quranic Arabic Corpus (mustafa0x/quran-morphology mirror'ı).
- [x] Kur'an okuma ekranında kelimeye tıkla → kök, sarf bilgisi (Türkçeleştirilmiş: İsim/Fiil/Edat/Özel isim vb.),
      lügat (lemma) açılıyor (spec §2.4).
- [x] `searchByRoot` sorgusu ve IPC'si hazır (bir kökün Kur'an'da geçtiği her yeri bulur) ama henüz kendi ekranı yok.
- [ ] **Türkçe anlam eksik:** kelime paneli şu an sadece quran.com'un İngilizce kelime-kelime çevirisini
      gösteriyor ("(İng.)" etiketiyle, Türkçe diye yutturulmuyor). Gerçek bir Türkçe Arapça-Kur'an kelime
      sözlüğü verisi bulunamadı; Faz 8'in yerel yapay zekâsı bunu üretebilir, ya da ayrı bir Türkçe sözlük
      kaynağı araştırılmalı.
- [ ] Klasik sözlüklerin (Lisânü'l-Arab, el-Kâmûsü'l-Muhît, Tâcü'l-Arûs, es-Sıhâh, Müfredât, Lane's Lexicon)
      tam metni henüz içe aktarılmadı — bunlar temiz/yapılandırılmış veri olarak kolayca bulunamadı, ayrı bir
      araştırma gerektiriyor (muhtemelen Şâmile kaynaklı, Faz 5'in kapsamına daha yakın).
- [ ] Kelime tıklama sadece `text_uthmani`'nin boşlukla bölünmesiyle çalışıyor; Faz 9'da not edilen ~1735 ayetteki
      hatalı boşluk sorunu bu ayetlerde kelime hizalamasını da kaydırıyor (aynı kök sebep, aynı ertelenmiş çözüm).
- [ ] Kök arama ekranı (sonuçları listeleyip gezinme) henüz yapılmadı, sadece sorgu/IPC hazır.

## Faz 5 — Büyük korpus: sadece keşif adımı yapıldı (2026-09-27)
- [x] spec §2.2'nin "otomatik keşif" yönteminin 1. adımı: `importers/discover_openiti_tafsirs.py`,
      OpenITI'nin güncel katalog metadatasını (14.107 eser) tarayıp tefsir etiketli/başlıklı olanları buluyor,
      aynı eserin farklı dijitalleştirmelerini (Şâmile/JK/ShamAY/Şîa vb.) tekilleştiriyor. Sonuç: 221 tekil tefsir
      adayı, `data/seed/openiti_tafsir_candidates.csv` dosyasına yazıldı (catalog.yaml'a otomatik eklenmedi —
      spec'in kendi 3. adımı "kullanıcı kontrol edip düzeltir" diyor, bu yüzden bu bir inceleme listesi).
- [x] Listede Zeydiyye gibi Sünni-dışı kaynaklar da var (ör. "Zaydiyya0000297"), yani mezhep çeşitliliği için
      gerçek potansiyel mevcut.
- [ ] **Yapılmadı ve önemli boyutta iş gerektiriyor:** (1) adaylardan seçilenlerin gerçek metninin OpenITI'nin
      ayrı metin depolarından indirilmesi, (2) ayet-hizalı olmayan bu metinlerin ayetlere bölünmesi
      (segmentasyon) — bu, ayet metnini klasik nesir içinde çapa noktası olarak bulan bir eşleştirme algoritması
      gerektiriyor ve dinî bir metinde yanlış hizalama yanlış alıntıya yol açabileceğinden dikkatli
      doğrulanmadan canlıya alınmamalı. Bu yüzden bilinçli olarak yapılmadı, tek bir örnek üzerinde bile
      denenmedi; ayrı, dikkatli bir oturum gerektiriyor.
- [ ] Aynı yöntem hadis şerhleri, fıkıh ve diğer ilimler için de uygulanabilir (spec'in dediği gibi) ama henüz
      sadece tefsir için çalıştırıldı.

## Faz 6 — Zikir ve Evrâd (2026-09-27)
- [x] Delâilü'l-Hayrât'ın 8 hizbinin tamamı (haftanın 7 gününe + ek 8. hizbe göre) içe aktarıldı — sadece Arapça
      metin (kaynaktaki FR/EN/ID/FA/TR çevirileri, telif durumu belirsiz olduğu için alınmadı — projenin
      "modern çeviri gömülmez" kuralıyla tutarlı).
- [x] "Bugünün virdi" ekranı: uygulama açık gün hangisiyse o günün hizbini otomatik gösteriyor (spec §2.7).
- [x] Günlük "okudum" işaretleme, user.db'de tarihe göre kayıtlı (wird_log tablosu).
- [x] Zikir sayacı (tesbih) — say/sıfırla, oturum içi (kaydedilmiyor, kalıcı sayaç istenirse eklenebilir).
- [ ] Takvim görünümü (hangi gün ne okundu) henüz yok, sadece bugünün durumu gösteriliyor.
- [ ] Cevşenü'l-Kebîr, Hizbü'l-Bahr, Evrâd-ı Fethiyye, Evrâd-ı Bahâiyye, el-Hizbü'l-A'zam gibi diğer virdler
      henüz eklenmedi — Delâil dışında temiz/yapılandırılmış kaynak bulunamadı, ayrı araştırma gerekiyor.
- [ ] Tam ekran okuma modu / gece modu henüz yok (spec §2.7, genel tema sistemiyle birlikte Faz 9'da gelecek).

## Faz 9 (not yet started) — carried over from Faz 1
- [ ] Replace the placeholder app icon with real artwork.
- [ ] Kur'an metni gösterim kaynağını değerlendir: `ara-quranuthmanihaf` (fawazahmed0/quran-api) 1735 ayette
      hareke işaretiyle harf arasına gerçek bir boşluk koyuyor (ör. 2:2 "هُدࣰ ى" — font'a özel bir kodlama
      hatası, biz eklemedik). Arama zaten `text_simple`'dan indeksleniyor (bkz. Faz 1 review fix), yani arama
      etkilenmiyor; sorun sadece Kur'an okuma ekranındaki görsel boşluk. "Orijinal metni asla bozma" kuralı
      gereği otomatik düzeltme yapılmadı — Tanzil/alquran.cloud'un Uthmani baskısına geçmek veya farklı bir
      kaynak değerlendirmek gerekebilir.
- [ ] `tefsir_entries` şeması tek `ayah` sütunu kullanıyor (spec §4'teki `ayah_from/ayah_to` yerine). Faz 1'in
      5 tefsiri için yeterli (Celâleyn gibi ayet birleştiren tefsirlerde birleşen ayetler basitçe "tefsir
      bulunamadı" gösteriyor, ki bu doğru bir temsil). Faz 5'te OpenITI/Şâmile'den ayet-hizalı olmayan
      tefsirler eklenirken bu şemanın `ayah_from/ayah_to` aralığına genişletilmesi gerekecek.
