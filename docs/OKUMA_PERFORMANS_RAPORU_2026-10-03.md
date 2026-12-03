# Okuma iyileştirmeleri ve performans ölçümü — 0.1.11

**Tarih:** 3 Ekim 2026  
**Kurulum:** Windows masaüstünde 0.1.11 yüklendi. Kurulu `app.asar` dosyasının SHA-256 özeti üretilen paketle eşleşti.

## Yapılan değişiklikler

1. **Kaynak bilgisi:** Tefsirdeki açılır kaynak kartına meal ve hadis de eklendi. Eser, müellif/çevirmen, kaynak URL'si, dijital veri kökeni, katalog notu ve varsa edisyon/numaralandırma gösteriliyor. Veritabanında doğrulanmamış baskı veya çevirmen adı uydurulmuyor; eksik açıkça belirtiliyor.
2. **Tefsir yükleme:** Eski ayet akışında tüm kaynakların uzun metinleri tek istekte gelebiliyordu. Yeni varsayılan okuma akışı seçili kaynakların başlıklarını, ardından yalnızca okunan kaynağın metnini getiriyor. Karşılaştırma ve metin filtresi seçili kaynakların tam metnini gerektiğinde açıyor. AI özeti için gereken metin ayrı isteniyor.
3. **Hadis okuma:** Arama ve kitap bölümü sonuçları 20'şer kayıtlık sayfalara ayrıldı. İlk 100 arama sonucu sınırı hadis ekranından kaldırıldı. Tek hadis açılıp geri dönüldüğünde sorgu, filtre, sayfa ve liste kaydırma konumu korunuyor. Arapça metin, kayıtlı Türkçe tercüme, kaynak ayrıntısı, isteğe bağlı açıklama ve not alanı ayrı okunuyor.
4. **Tefsir karşılaştırması:** Kaynak seçici seçilmiş eserleri öne alıyor ve yalnız seçilmişleri gösterme seçeneği sunuyor. Hazır kaynak seçimleri katlanabilir. Uzun metinler tek kaynak ve karşılaştırma görünümünde kaybolmadan parçalara ayrılıyor; her karşılaştırma kaynağında ayrı bölüm gezinmesi var. Genel tefsir aramasından gelen sonuç kendi kaynağında ve bulunan metin bölümünde açılıyor. Okuyucu içi arama bulunan bölüme geçiyor ve doğrudan eşleşen sözcüğü işaretliyor.

## Ölçüm

`importers/measure_reader_latency.py` kurulu SQLite veritabanlarını salt okunur açar. Aşağıdakiler aynı makinede sekiz tekrarın yaklaşık ortanca süresidir; işletim sistemi önbelleği ve başka işlemler süreleri değiştirir.

| İşlem | Ölçülen süre | Not |
| --- | ---: | --- |
| 1:1 için tüm 37 tefsir metni | 337–370 ms | Yaklaşık 1,78 milyon karakter |
| Örnek diğer ayetlerde tüm 36–38 metin | 411–457 ms | Gereksiz toplu yük |
| 1:1 için dört seçili kaynak başlığı | 0,1 ms'den az | Metin taşınmıyor |
| 1:1 için tek kaynak metni | Yaklaşık 0,2 ms | 35.507 karakter |
| Türkçe hadis arama sayfası (20 kayıt) | Yaklaşık 18 ms | Sorgu ve sıralama; sorguya göre değişir |
| Arapça uzun açıklama kaydı | Yaklaşık 0,3–0,4 ms | 47.419 karakter |
| Kısa hadis açıklaması | Yaklaşık 0,2 ms | Tek kayıt |
| Kurulu uygulama penceresinin görünmesi | 0,77 saniye | Bu makinede tek sıcak açılış ölçümü |

**Yorum:** İyileştirilen ana yol, ayet değiştirirken bütün tefsirleri taşımamak. Sorgu süreleri uygulamanın uçtan uca ekran çizim süresi değildir; özellikle uzun karşılaştırma metinlerinin React çizimi, disk soğuk açılışı ve düşük özellikli bilgisayarlar için ayrı etkileşim ölçümü gerekir. Kullanıcı kütüphanesindeki kaynak baskı künyelerini tamamlama, yeni klasik şerh verisi ve ravi zinciri bu sürümün kapsamına girmez.
