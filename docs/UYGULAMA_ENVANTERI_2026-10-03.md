# Kütüphanem — mevcut uygulama ve içerik envanteri

**Durum tarihi:** 3 Ekim 2026  
**Kapsam:** Windows'a kurulu Kütüphanem 0.1.10, kurulu kullanıcının yerel kütüphane veritabanları, paketlenmiş şerh arşivi ve bu klasördeki uygulama kodu.  
**Ölçüm yöntemi:** Sayılar `importers/inventory_app.py` ile kurulu veritabanlarından okunmuştur. Ekran işlevleri `app/src/renderer/src` ve `app/src/main` kodundan kontrol edilmiştir. Bir satırın varlığı, metnin ilmî bakımdan eksiksiz bir basım olduğunu tek başına kanıtlamaz.

## 1. Kısa resim

Kütüphanem, Türkçe arayüzlü bir Windows masaüstü İslami okuma ve araştırma uygulamasıdır. Temel içerik yerel SQLite veritabanlarında durur. Kur'an, tefsir, hadis, siyer, fıkıh kitapları, zikir, kelime/kök bilgisi, arama, notlar ve yer imleri tek arayüzde bulunur. Yapay zekâ bölümü ayrıca yerel Ollama veya ayarlanmış bir bulut servisi gerektirir.

| Alan | Kurulu durumdaki miktar | Önemli sınır |
| --- | ---: | --- |
| Kur'an | 114 sûre, 6.236 ayet | Arapça metin ve ayet konum bilgileri var. |
| Türkçe meal | 4 kaynak, toplam 24.940 kayıt | Kur'an Yolu'nda 6.232; diğer üç kaynakta 6.236 kayıt var. |
| Tefsir | 38 kaynak: 21 Arapça, 17 Türkçe; 219.968 kaynak kaydı | Bazı kaynaklar ayet aralığına tek metin bağlar; kayıt sayısı ayet kapsamıyla aynı olmayabilir. |
| Hadis | 8 koleksiyon, 62.939 hadis | 30.442 hadiste kayıtlı Türkçe çeviri var; Müsned-i Ahmed'de yok. |
| Hadis Arapça tafsîl | 13.294 hadise eşleşmiş kayıt | Yedi koleksiyonda var; Müsned-i Ahmed'de yok. Kayıt, belirli bir klasik müellife doğrulanmış atıf değildir. |
| Hadis kısa açıklama | 3.637 uygulama hadisine HadeethEnc eşleşmesi | 2.150 ayrı Arapça/Türkçe açıklama kaydı; tam klasik şerh değildir. |
| Genel kitaplar | 9 kitap, 5.178 bölüm kaydı | 1 siyer, 8 fıkıh kitabı; hepsi Arapça. |
| Fıkıh konu dizini | 5 konu, 352 kitap bölümü bağlantısı | Dört mezhep için tüm fıkıh konularını kapsayan sistematik karşılaştırma henüz yok. |
| Lügat | 130.030 morfoloji parçası, 77.429 kelime konumu, 3.570 bağımsız sözlük maddesi | Sözlük maddeleri 0.1.9 yükseltmesiyle kurulu veriye aktarıldı. |
| Zikir | 8 Arapça metin | Günlük tamamlama takvimi ve sayaç mevcut. |

### “Tam metin” ne demek?

- Tefsir tablosundaki sayı, **uygulamaya aktarılmış kaynak kaydıdır**; eserin bütün basımının karşılaştırmalı edisyonu anlamına gelmez. Örneğin Mâtürîdî'de 1.114 kayıt 6.234 ayete aralıklarla bağlanır.
- Hadis panelindeki “tam kaynak kaydı”, indirilen Arapça tafsîl alanının kesilmeden gösterilmesidir. Bazı kayıtlar uzun, bazıları birkaç cümle veya başka yere atıftır. İbn Hacer'in, Nevevî'nin veya başka belirli bir klasik şerhin tamamı diye sunulamaz.
- Türkçe HadeethEnc metni **kısa açıklamadır**. Hadise özel tam Türkçe klasik şerh korpusu bugün uygulamada yoktur.
- Ravi zincirleri ayrı kişilere bölünmüş, sorgulanabilir bir veri yapısı olarak yoktur. İsnad kimi hadislerin Arapça metninin içinde bulunabilir.

## 2. Ekranlar ve kullanıcı akışı

| Ekran | Bugünkü işlevler | Sınır / gözlem |
| --- | --- | --- |
| Keşfet / ana sayfa | Kitap vitrini, arama kutusu, son okunanlar, alanlara kısayollar ve örnek hadis bağlantısı. | Kitap kapakları tasarım öğesidir; gerçek baskı kapağı/künye değildir. |
| Kur'an-ı Kerim | Sûre seçimi, ayet okuma, Arapça metinde kelimeye tıklama, ayet arama, cüz/sayfa/hizb konumlarına atlama, okuma konumunu saklama. | Ayet metni yereldir; sesli tilavet ve kıraat karşılaştırması yok. |
| Tefsir | Seçilen ayette kaynakları listeleme; varsayılan tek kaynaklı okuma, karşılaştırma, üst üste/kolon görünümü, kaynak-dil-mezhep filtresi, kaynak profilleri, meal karşılaştırma, atıf kopyalama ve açılır kaynak künyesi. Uzun metin sayfalara ayrılır. | Bir ayette her kaynak bulunmayabilir. Yapay zekâyla çeviri/özet, model ve yapılandırma gerektirir. |
| Hadis | Bütün kitaplarda veya seçilen kitapta arama, kitap/bölüm gezme, numarayla gitme, sonuçtan tek hadis okumaya geçme ve sonuçlara dönme. Arapça asıl, varsa Türkçe çeviri, kaynak/değerlendirme, açılır şerh paneli. | Arama en çok 100 sonuç döndürür. Çevirisi olmayan hadis için isteğe bağlı yapay zekâ çevirisi vardır; bu basılı kaynak çevirisi yerine geçmez. |
| Zikir ve Evrâd | Günün virdleri, tamamlandı işareti, aylık takvim, tesbih sayacı. | Korpus 8 metinle sınırlı. Sayaç kalıcı kayıt değil, ekran durumudur. |
| Siyer | İbn İshâk kitabını bölüm bölüm okuma, bölüm/sayfa gezme, üç olaydan ilgili bölüme geçme. | Olay dizini yalnız 3 olay içerir; siyer için çok kaynaklı olay karşılaştırması yok. |
| Fıkıh | Beş konu üzerinden ilgili Arapça kitap bölümlerini yan yana görme, yapay zekâ özeti isteme. | 352 konu bağlantısı vardır; otomatik mezhep görüşü çıkarımı veya hüküm doğrulaması yok. |
| Lügat | Arapça başlık araması, ekran klavyesi, kök araması, kökten ayete geçiş, ayet kelimesinin morfoloji/Türkçe anlam bilgisi. | Bağımsız sözlükte 3.570 Vikisözlük maddesi var; bütün Arapça kelimeleri kapsamaz. |
| Genel Arama | Kur'an, tefsir, hadis ve kitap bölümlerinde arayıp ilgili okuyucuya geçme. | Tefsir 30, ayet 50, hadis 100 sonuçla sınırlandırılmış; tüm eşleşmeleri sayfalama henüz yok. |
| Favoriler | Yer imleri, notlar ve son okunanlar. | Kullanıcı verileri yerel `user.db` içinde tutulur. |
| Kişisel Kitaplık | PDF/EPUB dosyasını rafa ekleme, raf adı verme, harici görüntüleyiciyle açma, kaydı kaldırma. | PDF/EPUB uygulamanın kendi okuyucusunda açılmaz. |
| Yapay Zekâ Asistanı | Sohbet geçmişi, yeni sohbet, ayet ve kütüphane bağlamı, bulunan kaynaklara geçiş; Ollama veya elle ayarlanan bulut modeli. | İnternet/yerel model durumuna bağlıdır; üretilen yanıt kaynak metninin kendisi değildir. |

**Genel okuma görünümü:** Açık/koyu/sepya tema ve Arapça yazı büyütme kontrolleri vardır. Arapça için Amiri yazı tipi paketlenmiştir. Ayet, hadis ve kitap bölümlerine not/yer imi ekleme ile okuma konumunu saklama kodda yer alır.

## 3. Kur'an ve meal içeriği

Kurulu `quran.db` 114 sûre, 6.236 ayet, 6.236 ayet konum kaydı içerir. Konum kayıtları cüz, hizb çeyreği, sayfa, rükû ve varsa secde işaretini taşır. Kaynak bildirimi Tanzil metnini belirtir. Arapça metnin yanında aramaya uygun sade/normalize alanlar bulunur; okuyucu Uthmânî metni gösterir.

| Meal | Kayıt / 6.236 | Not |
| --- | ---: | --- |
| Elmalılı Muhammed Hamdi Yazır | 6.236 | `meal_sources` kaynağı. |
| Diyanet İşleri Başkanlığı | 6.236 | `meal_sources` kaynağı. |
| Kur'an Yolu | 6.232 | Dört ayette kayıt yok. |
| Ömer Nasuhi Bilmen | 6.236 | `meal_sources` kaynağı. |

## 4. Tefsir kataloğu ve kapsama

**Toplam:** 21 Arapça ve 17 Türkçe kaynak. “Kapsanan ayet”, kaydın ayet aralığı genişletildiğinde bulunan farklı ayet sayısıdır. Örneğin 1.114 Mâtürîdî kaydı 6.234 ayeti kapsar. 6.236 kapsama, metnin o tefsirin herhangi bir basımıyla harfiyen tam olduğunun bağımsız kontrolü değildir.

### 4.1 Arapça kaynaklar

| Eser / müellif | Kayıt | Kapsanan ayet |
| --- | ---: | ---: |
| Câmiu'l-Beyân — Taberî | 6.236 | 6.236 |
| Tefsîru'l-Kur'âni'l-Azîm — İbn Kesîr | 6.236 | 6.236 |
| el-Câmi' li Ahkâmi'l-Kur'ân — Kurtubî | 6.236 | 6.236 |
| Tefsîru'l-Celâleyn — Mahallî ve Suyûtî | 6.010 | 6.010 |
| Teysîru'l-Kerîmi'r-Rahmân — Sa'dî | 6.236 | 6.236 |
| Envârü't-Tenzîl — Beyzâvî | 3.811 | 3.811 |
| Medârikü't-Tenzîl — Nesefî | 6.159 | 6.159 |
| Rûhu'l-Meânî — Âlûsî | 6.236 | 6.236 |
| Meâlimü't-Tenzîl — Begavî | 6.236 | 6.236 |
| ed-Dürrü'l-Mensûr — Suyûtî | 5.284 | 5.284 |
| el-Muharrerü'l-Vecîz — İbn Atiyye | 6.236 | 6.236 |
| et-Tefsîrü'l-Müyesser — heyet | 6.236 | 6.236 |
| Mefâtîhu'l-Gayb — Fahreddin er-Râzî | 6.236 | 6.236 |
| İrşâdü'l-Akli's-Selîm — Ebüssuûd | 6.236 | 6.236 |
| el-Keşşâf — Zemahşerî | 6.236 | 6.236 |
| Tefsîru'l-Kummî — Ali b. İbrahim el-Kummî | 2.772 | 4.137 |
| Te'vîlâtü Ehli's-Sünne — Mâtürîdî | 1.114 | 6.234 |
| el-Bahrü'l-Muhît — Ebû Hayyân | 6.236 | 6.236 |
| et-Tahrîr ve't-Tenvîr — İbn Âşûr | 6.236 | 6.236 |
| el-Vecîz — Vâhidî | 1.510 | 1.510 |
| Fethu'l-Kadîr — Şevkânî | 6.236 | 6.236 |

### 4.2 Türkçe kaynaklar

Bu 17 kayıt grubu **Türkçe tefsir metinleridir**, hadis şerhi veya yalnız meal değildir. Bir kısmı klasik Arapça eserin Türkçe sürümü, bir kısmı Türkçe telif/sadeleştirme veya muhtasardır. Özellikle “Muhtasar Rûhu'l-Beyân” tam Rûhu'l-Beyân sayılmamalıdır.

| Eser / sürüm | Kayıt / kapsanan ayet |
| --- | ---: |
| Celâleyn Tefsiri | 6.236 |
| Beydâvî Tefsiri | 6.235 |
| Nesefî / Medârik Tefsiri | 6.236 |
| Kurtubî Tefsiri | 6.236 |
| Zâdü'l-Mesîr | 6.236 |
| ed-Dürrü'l-Mensûr Tefsiri | 6.232 |
| Ebüssuûd Tefsiri | 6.236 |
| Fahreddin Râzî Tefsiri | 6.236 |
| Taberî Tefsiri | 6.236 |
| Muhtasar Rûhu'l-Beyân | 6.236 |
| Hak Dini Kur'ân Dili — orijinal | 6.236 |
| Hak Dini Kur'ân Dili — sadeleştirilmiş | 6.236 |
| Besâiru'l-Kur'ân | 6.235 |
| İbn Kesîr Tefsiri | 6.234 |
| Fî Zılâli'l-Kur'ân | 6.236 |
| Tefhîmü'l-Kur'an | 6.236 |
| Keşşâf Tefsiri | 6.236 |

**Kaynak kökeni:** Katalogdaki Arapça tefsirlerin çoğu `spa5k/tafsir_api`, bir bölümü OpenITI; Türkçe kayıtlar `tefsirkutuphanesi.net` kökenli olarak işaretli. Katalogun lisans alanındaki eski “serbest” etiketleri yeniden dağıtım izninin bağımsız kanıtı sayılmamalıdır. Kaynak, baskı ve çevirmen künyeleri yayından önce tek tek doğrulanmalıdır.

## 5. Hadis kataloğu, çeviri, şerh ve değerlendirme

| Koleksiyon | Hadis | Bölüm | Kayıtlı Türkçe çeviri | Arapça tafsîl eşleşmesi | HadeethEnc kısa açıklama eşleşmesi | Değerlendirme kaydı |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Sahîh-i Buhârî | 7.589 | 98 | 7.521 | 4.021 | 767 | 0 |
| Sahîh-i Müslim | 7.563 | 57 | 7.380 | 839 | 685 | 0 |
| Sünen-i Ebû Dâvûd | 5.274 | 43 | 5.266 | 2.407 | 282 | 18.818 |
| Sünen-i Tirmizî | 3.998 | 43 | 3.769 | 1.181 | 292 | 13.812 |
| Sünen-i Nesâî | 5.765 | 52 | 629 | 2.205 | 287 | 17.045 |
| Sünen-i İbn Mâce | 4.343 | 31 | 4.319 | 2.265 | 193 | 16.183 |
| Muvattâ | 1.858 | 62 | 1.558 | 376 | 87 | 1.858 |
| Müsned-i Ahmed | 26.549 | 1.219 | 0 | 0 | 1.044 | 0 |
| **Toplam** | **62.939** | **1.605 farklı bölüm numarası** | **30.442** | **13.294** | **3.637** | **67.716** |

“Bölüm” sütunu hadislerin fiilen kullandığı bölüm numarası sayısıdır. `hadith_sections` dizininde toplam **1.620** bölüm satırı vardır; bazıları mevcut hadis kaydıyla eşleşmez.

**Çeviri kökeni:** 30.442 Türkçe hadis metni `hadith-api Türkçe edisyonu` etiketiyle duruyor; kaynakta çevirmen adı belirtilmemiş. Veritabanında yapay zekâ çevirisi olarak işaretlenmiş kalıcı hadis kaydı yok. Arayüz, eksik çeviriyi model varsa anlık üretebilir ve bunu ayrı işaretler. En büyük Türkçe açıklıklar Müsned-i Ahmed ve Nesâî'dedir.

**Arapça tafsîl:** Yedi koleksiyondaki 13.294 kayıt `Open-Hadith-Data` arşivinden hadis metni normalleştirilerek birebir eşleştirilmiş, uygulamanın kaynak dosyasına çevrimdışı eklenmiştir. Açılır panel kaynak kaydının tamamını gösterir. Bu arşiv belirli bir klasik şerh eserini ve müellifini kayıt başına güvenilir biçimde belirtmediği için “Fethu'l-Bârî”, “Nevevî şerhi” vb. diye adlandırılmıyor. Müsned-i Ahmed için bu arşivde tafsîl yoktur.

**Kısa açıklama:** HadeethEnc Arapça/Türkçe 2.150 açıklama kaydının uygulamadaki hadislerle toplam 3.637 eşleşmesi var. Aynı HadeethEnc kaydı birden çok hadise bağlanabilir. Bu metinler tam klasik şerh değil, kısa açıklamadır. Şerh paneli isteğe bağlı açılır; kayıt bulunmazsa boş durum bildirir.

**Değerlendirme:** 67.716 satır, 67.716 ayrı hadis anlamına gelmez; bir hadise birden çok değerlendirme kaydı düşebilir. Buhârî, Müslim ve Müsned-i Ahmed tabloda sıfır görünür; bu, hadislerin otomatik olarak “değerlendirmesiz/sahih değil” olduğu anlamına gelmez, yalnızca bu veri alanına kayıt aktarılmadığını gösterir.

**Ravi zinciri:** Hadisler `text_ar` alanında tam Arapça metin olarak saklanır. Ravi kişileri, zincir sırası, biyografi ve zincirler arası bağlantılar için ayrı tablolar yok. Dolayısıyla bugün “ravi kartı” veya isnad grafiği yok.

## 6. Siyer ve fıkıh kitapları

Genel kitap okuyucusunda **9 Arapça kitap ve 5.178 bölüm kaydı** var. Bölüm kaydı, doldurulmuş metinli bölüm sayısıyla aynı değil; başlık/üst bölüm satırları da var.

| Alan | Eser | Bölüm kaydı | Metinli bölüm |
| --- | --- | ---: | ---: |
| Siyer | Sîretü İbn İshâk | 69 | 68 |
| Hanefî | Muhtasaru'l-Kudûrî | 119 | 119 |
| Hanefî | el-Hidâye | 229 | 226 |
| Hanefî | Nûru'l-Îzâh | 380 | 337 |
| Hanefî | el-Câmiu's-Sağîr | 190 | 175 |
| Hanefî | el-Bināye fî Şerhi'l-Hidâye | 3.387 | 3.048 |
| Şâfiî | Muhtasaru'l-Müzenî | 483 | 480 |
| Mâlikî | Muhtasaru Halîl | 178 | 156 |
| Hanbelî | Muhtasaru'l-Hırakî | 143 | 128 |

Beş fıkıh konu bağlantısı: **namaz 179, zekât 83, hac 38, oruç 31, taharet/abdest 21** bölüm bağlantısı. Bunlar hüküm düzeyinde normalize edilmiş görüşler değil, ilgili kitap bölümlerine bağlantıdır. Siyer olay bağlantıları: **Fil Vakası 1, Habeşistan'a İlk Hicret 4, Uhud Gazvesi 1**.

## 7. Lügat, zikir ve kişisel veriler

- **Kelime katmanı:** 130.030 morfolojik parça, 77.429 ayet kelimesi/İngilizce gloss konumu ve 77.429 Türkçe anlam konumu var. Türkçe anlamı dolu olanlar **71.895**. Ayette kelimeye tıklamak parça, kök, lemma, telaffuz ve varsa Türkçe anlamı gösterebilir.
- **Bağımsız sözlük:** Vikisözlük kökenli 3.570 madde artık kurulu `dictionary_entries` tablosunda da var. Uygulama boş sözlüğü paketlenmiş kaynakla doldurur; var olan kayıtları silmez. Kök araması ayrı morfoloji verisini kullanır.
- **Zikir:** Sekiz metnin tamamı Delâilü'l-Hayrât hizbleridir: Pazartesi'den Pazar'a yedi günlük hizb ve ikinci bir Pazartesi hizbi. Tamamlanma takvimi vardır; kayıtlar kullanıcı veritabanına yazılır.
- **Kişisel veri:** Not, yer imi, okuma konumu, ayarlar, zikir günlüğü, kişisel PDF/EPUB rafının dosya yolları ve AI sohbet geçmişi `%APPDATA%/kutuphanem/data/user.db` içinde tutulur. PDF/EPUB dosyalarının kendisi bu veritabanına kopyalanmaz.

## 8. Teknik yapı ve veri konumu

- **Yığın:** Electron, React, TypeScript, Tailwind CSS, `better-sqlite3`; Windows NSIS kurucusu. Uygulama 0.1.10 sürüm etiketini kullanır.
- **Kurulu veri:** `%APPDATA%/kutuphanem/data/library` içinde `catalog.db`, `quran.db`, `tefsir.db`, `hadis.db`, `lugat.db`, `zikir.db`, `kitaplar.db`; kullanıcı verisi üst klasörde `user.db`. Veritabanları SQLite WAL kipindedir.
- **Paketlenmiş şerh:** `full_arabic_sharh.sqlite` uygulamanın `resources` klasöründe, yaklaşık 52 MB. HadeethEnc açıklamaları ayrı indeksli `hadeethenc.sqlite` dosyasından yalnız seçilen hadis için okunur (yaklaşık 6,4 MB); sözlük tohumu `dictionary_seed.sqlite` içindedir.
- **Büyüklük:** Kurulu tefsir DB'si yaklaşık **3,35 GB**, hadis DB'si **279 MB**, genel kitap DB'si **81,5 MB**. Bu sayılar dosya baytlarıdır; yedek ve kurulum alanı ayrıca gerekir.
- **Çevrimdışı davranış:** Yerel kitapları okumak için ağa gerek yoktur. Bulut AI çağrısı ağ gerektirir; Ollama yerel çalışabilir ama modelin ayrıca kurulu/çalışır olması gerekir.
- **Eski belgeler:** Kök `PRODUCT.md`, `sections.yaml` ve bazı yol haritası notları erken fazı anlatıyor; bugünkü uygulamada artık bulunan bölümleri “yapılmamış” yazabildikleri için güncel envanter olarak kullanılmamalıdır.

## 9. Bugün açık kalan boşlukların net listesi

1. Her hadis için tam Arapça ve tam Türkçe klasik şerh yok; mevcut Arapça eşleşme 13.294/62.939, Türkçe tam klasik şerh korpusu 0.
2. Müsned-i Ahmed'in 26.549 hadisinin hiçbirinde kayıtlı Türkçe çeviri veya uzun Arapça tafsîl eşleşmesi yok; 1.044 kısa HadeethEnc açıklama eşleşmesi var.
3. Yapılandırılmış ravi zinciri ve ravi biyografileri yok.
4. Tefsir kaynaklarının ayet kapsamı çoğunda yüksek olsa da metin-baskı eşitliği, çevirmen/künye ve yayın izni her kaynak için ayrı doğrulanmalı.
5. Genel arama sonuçları sayfalı değil; büyük sonuç kümeleri kesiliyor. Çok büyük tefsir metinleri için etkileşim süresi henüz ölçülmedi.
6. Fıkıh konu dizini yalnız 5 konu; siyer olay dizini yalnız 3 olay. Kişisel PDF/EPUB dosyaları uygulama içi okuyucuda açılmıyor.

**Tekrar üretim:** `python importers/inventory_app.py "$env:APPDATA\kutuphanem\data\library"` komutu kurulu veritabanlarının envanterini okuma kipinde verir. Geliştirme kopyası için parametresiz çalıştırılır.
