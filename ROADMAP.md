# Roadmap

## Faz 1 — İskelet (MVP)
- [x] Electron uygulaması + masaüstü ikonu
- [x] library.db/user.db ayrımı + migration sistemi + git
- [x] Ayarlanabilir veri klasörü + bölümlere ayrılmış veritabanı
- [x] Kur'an metni içe aktarımı + okuma ekranı
- [x] 5 tefsir + ayet karşılaştırma ekranı

## Faz 9 (not yet started) — carried over from Faz 1
- [ ] Replace the placeholder app icon with real artwork.
- [ ] Bundle a proper Quranic Arabic font (Amiri/KFGQPC) instead of relying on system fonts.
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
