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
