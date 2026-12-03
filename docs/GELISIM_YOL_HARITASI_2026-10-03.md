# Kütüphanem — gelecek planı ve iyileştirme önerileri

**Hazırlanma tarihi:** 3 Ekim 2026  
**Dayanak:** [Mevcut uygulama envanteri](UYGULAMA_ENVANTERI_2026-10-03.md), kurulu masaüstü verisi ve uygulama kodu.  
**Hedef:** Kütüphanem'i güvenilir kaynakları açıkça gösteren, hızlı ve uzun süre okumaya uygun bir araştırma kütüphanesine dönüştürmek. Bu belge yapılmış işlerin listesi değil, öncelikli karar ve uygulanabilir iş planıdır.

**Başlanan işler (0.1.9):** Kurulu sözlükte eksik olan 3.570 Vikisözlük maddesi paketlenip boş sözlüğe otomatik aktarılır hâle getirildi; mevcut `lugat.db` yükseltmeden önce yedeklendi. HadeethEnc'in 10,8 MB renderer JSON yüklemesi kaldırıldı; 2.150 açıklama ve 3.786 eşleşme ilişkisi 6,4 MB indeksli SQLite arşivinden hadis başına okunuyor. Bu, veri yükleme biçimini iyileştirir; etkileşim süresi için ayrı ölçüm hâlâ gereklidir.

**Devam (0.1.10):** Tefsir kartlarına kaynak/kayıt ayrıntısı eklendi. Kurulu ve proje kütüphanelerinin ana tablo satır sayılarını karşılaştıran salt okunur betik eklendi; 24 tabloda sayılar eşit. Tam künye manifestosu ve metin düzeyi eşitlik denetimi sonraki iş olarak duruyor.

**Tamamlanan okuma dilimi (0.1.11):** Meal ve hadis kaynak panelleri genişletildi. Hadis araması ve bölüm listesi sayfalandı; seçilen hadisten arama sayfasına ve kaydırma yerine dönüş eklendi. Tefsir varsayılan olarak yalnızca okunan kaynak metnini yüklüyor; kaynak seçimi, uzun metin bölümleri ve arama sonucundan ilgili kaynak/bölüme geçiş yenilendi. Yerel sorgu ve açılış ölçümleri [performans raporunda](OKUMA_PERFORMANS_RAPORU_2026-10-03.md). Kaynak kataloglarında bulunmayan gerçek baskı/çevirmen künyeleri ve klasik hadis şerhi/ravi veri kapsamı sonraki içerik işidir.

## 1. Ürün yönü

Uygulamanın güçlü yanı aynı ayet veya konu için birden fazla eseri tek yerde açması. Bu gücü koruyup üç ekseni geliştirmek gerekir:

1. **Kaynak güvenilirliği:** Metnin hangi eser, baskı, çeviri ve veri kaydından geldiği görünür olmalı. Kısa açıklama, tam kaynak kaydı, çeviri ve yapay zekâ çıktısı birbirine karışmamalı.
2. **Okuma rahatlığı:** Kullanıcı ayeti veya hadisi bulduktan sonra liste ve kontrol kalabalığı kaybolmalı; asıl metin, tercüme ve isteğe bağlı şerh iyi bir hiyerarşiyle okunmalı.
3. **Hız ve çevrimdışılık:** 3,35 GB tefsir kütüphanesinde bile ilk açılış ve ayet geçişi akıcı olmalı. Ağ gerektiren özellikler ayrı ve açık biçimde sunulmalı.

### Başarıyı nasıl ölçeceğiz?

| Ölçü | İlk hedef | Nasıl doğrulanır? |
| --- | --- | --- |
| İçerik doğruluğu | Gösterilen her tefsir/hadis açıklamasında gerçek kaynak türü ve künye açık | Kaynak seçimi ve örnek kayıt incelemesi |
| Eşleşme güvenliği | Yanlış hadise bağlanmış şerh tespit edilmemesi | Metin parmak izi + örneklem üzerinden insan kontrolü |
| Okuma akışı | Bir arama sonucundan hadisi açıp sonuçlara aynı konumda dönebilme | Kullanıcı akış incelemesi |
| Performans | Tipik ayet/hadis geçişinin bekletmeden açılması | Farklı uzunlukta kayıtlar ve düşük özellikli PC'de ölçüm |
| Erişilebilirlik | Arapça/Türkçe metinler büyütülebilir ve klavyeyle gezilebilir | Klavye ve uzun okuma oturumu incelemesi |
| Kapsama açıklığı | Arşivde olmayan çeviri/şerh açıkça “yok” görünür | Kaynağı eksik örnek hadislerde kontrol |

Belirli milisaniye veya yüzde hedefleri, önce mevcut makinedeki başlangıç ölçümü alındıktan sonra konmalıdır; bu belgede ölçülmemiş performans rakamı vaat edilmiyor.

## 2. Öncelik sırası

### P0 — mevcut durumu güvenilir ve tamamlanmış hâle getirme

| İş | Neden önce? | Bitti sayma ölçütü |
| --- | --- | --- |
| **Kurulu sözlük verisini eşitle — yapıldı** | Başlangıçta geliştirme DB'sinde 3.570 madde, kurulu DB'de 0 vardı. | Kurulu veride 3.570 madde var; boş sözlük açılışta paketlenmiş tohumla dolduruluyor, dolu sözlüğe dokunulmuyor. |
| **Kaynak manifestosu oluştur — kısmen başladı** | Tefsir okuyucusunda eser, müellif, dil, dijital köken ve katalog notu artık açılabiliyor; gerçek baskı/çevirmen künyeleri eksik. | Her kaynakta eser, müellif, dil, baskı/çevirmen, elde ediliş adresi, sürüm ve doğrulama durumu kayıtlı; meal/hadis dahil arayüzde uygun kısmı açılabilir. |
| **Hadis açıklama etiketlerini kesinleştir** | 13.294 Arapça tafsîl kaydı, belirli klasik şerh kitabıyla eş tutulmamalı. | Panelde “Arapça tafsîl kaydı”, “HadeethEnc kısa açıklama”, “tam Türkçe şerh yok” ayrımı tutarlı; boş kayıt yanıltıcı görünmez. |
| **Veri bütünlüğü ve yükseltme süreci — kısmen başladı** | `lugat.db` için yedek alındı; 24 ana tabloda kurulu/proje satır sayıları eşit. Metin eşitliği ve tüm veri kümelerinde otomatik yedek henüz yok. | Güncelleme öncesi yedek, kaynak sürümü, kayıt sayısı, değişiklik raporu ve geri dönüş yolu var; kullanıcı notları korunur. |
| **Yükleme yavaşlığı için ölçüm** | Kullanıcı daha önce kaynak yüklenirken yavaşlama ve yanıt alamama gördü. | İlk açılış, kaynak seçimi, ayet ve hadis açılışı için zaman ölçümleri tutulur; en pahalı sorgu/parça saptanır. |

### P1 — hadis ve tefsir okuma deneyimi

**Hadis okuyucu:**

1. Sonuç listesini sanal kaydırmalı ve sayfalı yap; kitap filtresi, sonuç sayısı ve sıralama açık olsun. Seçilen hadisten geri dönünce sorgu, sayfa ve kaydırma konumu korunsun.
2. Tek hadis sayfasında sıra: kitap/bölüm/numara → Arapça metin → kayıtlı Türkçe tercüme → açılır açıklamalar → ravi/kaynak bilgisi → not/yer imi. Arapça ve Türkçe aynı kutuya sıkışmasın.
3. Şerh panelinde kaynaklar sekme veya kompakt kaynak listesiyle seçilsin; uzun Arapça metin bölüm başlıklarına ayrılabiliyorsa gezinme eklensin. Metnin kendisi kesilmesin, ilk yükleme yalnız panel açılınca yapılsın.
4. “Bu hadis için şu veri var” göstergesi ekle: Türkçe tercüme, Arapça tafsîl, kısa açıklama, değerlendirme, yapılandırılmış ravi. Kullanıcı olmayan şeyi aramasın.
5. Aynı hadisin farklı koleksiyonlardaki varyantlarını yalnız metin benzerliğiyle otomatik aynı hadis ilan etme. Eşleşme adayları ayrı doğrulama sürecinden geçsin.

**Tefsir okuyucu:**

1. Varsayılan tek sütun okuma korunmalı; “karşılaştır” açılınca 2–3 kaynak seçimine odaklanılmalı. 38 kaynak aynı anda görünürse okuma zorlaşır.
2. Kaynak seçici Arapça/Türkçe, müellif, tefsir türü ve mezhep etiketleriyle filtrelenebilir; seçilen setler adlandırılıp tekrar çağrılabilir.
3. Kaydın ayet aralığı görünür olmalı. Özellikle Mâtürîdî ve Kummî gibi aralık kullanan kaynaklarda aynı metnin neden birkaç ayette göründüğü anlaşılmalı.
4. Arapça asıl ve Türkçe sürüm eşleştirildiğinde “bu baskının birebir çevirisi” iddiası ancak künye doğrulanmışsa gösterilmeli. Yoksa iki kaynak yan yana okunur ama eşdeğerlik iddiası kurulmaz.
5. Arama sonucundan doğrudan ilgili metnin paragrafına atlama ve aranan sözcüğü vurgulama eklenmeli.

**Görsel yön:** Premium kitap hissi için güçlü metin hiyerarşisi, rahat satır aralığı, sınırlı okuma genişliği, Arapça Amiri ile uyumlu Türkçe yazı tipi, ölçülü sıcak zemin ve az çerçeve kullanılmalı. Uzun metinde sticky bir mini kaynak/ayet başlığı yararlı olur. Açık/koyu/sepya temalarının her birinde gerçek içerikle kontrast kontrolü yapılmalı. Dekoratif kapaklar kaynak baskısı izlenimi yaratmamalı.

### P2 — içerik derinliği

#### 2.1 Hadis şerhi: “Her kitapta Arapça ve Türkçe” hedefine gerçek yol

Bugünkü veri **13.294 Arapça tafsîl eşleşmesi** ve **3.637 kısa HadeethEnc eşleşmesi** sağlıyor; bu, 62.939 hadisin tamamını veya tam Türkçe klasik şerhi karşılamıyor. Hedefe gidilecek yol:

1. Koleksiyon bazında **belirli şerh eseri** seç: örneğin Buhârî, Müslim, Ebû Dâvûd, Tirmizî, Nesâî, İbn Mâce, Muvattâ ve Müsned-i Ahmed için kaynak künyesi ayrı kararlaştırılsın. “İnternette metin var” ile “her hadis için aranabilir, eşleştirilebilir şerh var” farklı durumlardır.
2. Her eser için dijital metnin **bölüm/hadis başlıkları, baskı numaraları ve kaynak kimliği** çıkarılsın. Tek kaydın tam metni saklansın; yalnız özet kopyalanmasın.
3. Eşleştirme önce kaynak içi numara ve isnad/metin başına göre aday üretsin; otomatik eşleşmeler metin parmak iziyle kontrol edilsin. Belirsiz eşleşmeler kullanıcıya kesin şerh diye gösterilmesin.
4. Türkçe şerh için **ayrı gerçek çeviri/telif metni** gerekir. Arapçayı anlık yapay zekâ ile çevirmek, klasik Türkçe şerh eklemekle aynı şey değildir; AI çevirisi kullanılacaksa açıkça o şekilde işaretlenmeli ve bölümler arasında tutarlılık korunmalı.
5. Kaynak kapsaması panelde ve kaynak kataloğunda sayı olarak gösterilsin: koleksiyon başına hadis sayısı, Arapça uzun kayıt, Türkçe tam kayıt, kısa açıklama, eşleştirme güveni.
6. Her eser için bir küçük örneklemde uzman/okur kontrolü yapılmadan bütün korpus “tam” ilan edilmesin. Özellikle “önce açıklandı” diyen Arapça kayıtlar eksiksiz açıklama olarak sayılmasın.

**İlk somut içerik dilimleri:** Buhârî ve Müslim'de yüksek okuma talebi olan bölümler; sonra Ebû Dâvûd/Tirmizî; sonrasında Nesâî, İbn Mâce, Muvattâ ve büyük Müsned korpusu. Bu sıralama, tüm koleksiyonlarda birer kaynak bulma hedefini ortadan kaldırmaz; eşleştirmeyi yönetilebilir partilere ayırır.

#### 2.2 Türkçe hadis tercümesi

- Müsned-i Ahmed: 26.549 hadiste kayıtlı Türkçe çeviri yok. İlk ihtiyaç, kaynaklı ve numaralandırması eşlenebilen bir Türkçe korpus.
- Nesâî: 5.765 hadisin yalnız 629'unda kayıtlı Türkçe çeviri var. Eksik 5.136 kayıt için kaynak ve sıra kontrolü yapılmalı.
- Mevcut 30.442 çeviride çevirmen bilgisi kaynak veride yok; künye doğrulaması içerik projesinin parçası olmalı.
- Kayıtlı tercüme, AI tercümesi ve editör düzeltmesi ayrı veri alanlarında sürümlenmeli.

#### 2.3 Ravi zinciri

Mümkün, fakat mevcut hadis metnindeki isimleri rastgele ayıklayıp güvenilir zincir göstermek doğru olmaz. Gerekli veri modeli: `hadith_id → isnad segmentleri → ravi kimliği → sıra → kaynak ifadesi`, ayrıca ravi ad varyantları ve biyografi kaynağı. Önce bir koleksiyonda örnek isnadlar doğrulanıp küçük açılır ravi kutusu kurulmalı. Eksik veya tartışmalı zincirde “doğrulanmadı” etiketi kullanılmalı. Hadis metninin içindeki ham isnad, yapılandırılmış zincir gibi gösterilmemeli.

#### 2.4 Tefsir, siyer, fıkıh ve zikir içerik açığı

- Arapça Beyzâvî (3.811), Vâhidî (1.510), Kummî (4.137 ayet), Celâleyn (6.010), Nesefî (6.159) gibi kısmi kapsama kayıtlarının nedenleri incelenmeli: kaynak gerçekten kısa mı, aralık mı, aktarım hatası mı?
- Türkçe kaynaklardaki 1–4 eksik ayet somut olarak listelenip gerçek kaynakla karşılaştırılmalı; boşluğu başka tefsir metniyle otomatik doldurmamalı.
- Siyerde 3 olay yerine doğrulanmış olay dizini genişletilmeli; eser içindeki olay yeri ve tarih bilgisi kaynakla birlikte verilmeli.
- Fıkıhta 5 konu bir başlangıç dizini. Yeni konular eklenirken mezhep “görüşü” kitap alıntısından bağımsız, editoryal doğrulanmış veri olarak tutulmalı.
- Zikir metinlerinde kaynak, rivayet/sıhhat açıklaması, Türkçe anlam ve tekrar sayısı ancak doğrulanmış veriyle eklenmeli.

### P3 — keşif, kişisel çalışma ve AI

1. **Genel arama:** Şimdiki ilk 30/50/100 sonuç sınırları yerine sayfalama, kitap/kaynak filtresi, Arapça harekesiz arama, Türkçe eş anlamlı arama ve sonuç içinde bağlam. “Toplam X eşleşme, ilk Y gösteriliyor” bilgisi olsun.
2. **Kişisel çalışma:** Notlara etiket, not içinde arama, ayet/hadis/kitap alıntısının sabit referansı, okuma listeleri. Kullanıcı verisi dışa/içe aktarılabilir olmalı.
3. **PDF/EPUB:** Bugün harici uygulama açılıyor. Gelecekte dahili okuyucu, bölüm işaretleri, seçili metinden not ve okuma ilerlemesi eklenebilir; dosya biçimi/DRM sınırları açık olmalı.
4. **AI asistan:** Kütüphaneden çekilen gerçek parçalar ve tıklanabilir kaynak referansları yanıtın yanında görünmeli. Kaynak bulunmadığında uydurma alıntı üretmemeli. Yerel model ile bulut modelinin gizlilik/ağ farkı arayüzde belli olmalı. AI metni hiçbir zaman eserin kendi metni gibi etiketlenmemeli.
5. **Okuma planları:** Sûre, kitap veya konu için kaldığın yer, haftalık hedef ve okuma geçmişi. Günlük kullanım için yararlı olabilir; bildirim/rozet kalabalığı okuma ekranını doldurmamalı.

## 3. Performans ve mimari çalışma listesi

| Alan | Bugünkü bulgu | Uygulanabilir iyileştirme |
| --- | --- | --- |
| Tefsir DB | Yaklaşık 3,35 GB; uzun kayıtlar mevcut | Sorgu planı/indeks incelemesi, ayet başına yalnız seçili kaynakları çekme, uzun metni panel açılınca yükleme, kısa ömürlü önbellek. |
| HadeethEnc | 10,8 MB renderer parçası 0.1.9'da kaldırıldı | İndeksli SQLite sorgusu eklendi; şimdi gerçek panel açılış süresi ölçülmeli. |
| Hadis arama | FTS ve 100 sonuç sınırı | Sayfalı sorgu ve sonuç içi vurgulama; büyük sonuçta bütün metinleri ilk istekte taşımama. |
| Genel arama | Dört veri türünü birden döndürüyor | Bölüm bazında artımlı sonuç ve iptal edilebilir istek; tekrar aramada eski sonucun geç gelmesini önleme. |
| Büyük şerh | Bazı tek kayıtlar on binlerce karakter | Metni kesmeden bölümleme/sanal görünüm, yükleme göstergesi ve etkileşim gecikmesi ölçümü. |
| Güncelleme | İçerik DB'leri kurulu kullanıcı klasöründe | Şema/veri sürümü, içerik manifestosu, atomik güncelleme ve yedek; `user.db` korunmalı. |
| Bulut AI ayarı | Anahtar ayarlar veritabanında değer olarak tutuluyor | Yayıma çıkmadan önce Windows kimlik bilgisi kasası veya eşdeğer güvenli saklama; anahtar asla loga yazılmasın. |

Performans çalışması kod değişikliğinden önce birkaç senaryoda ölçümle başlamalı: ilk açılış; Fâtiha 1:1 tefsir kaynak seçimi; çok uzun Râzî/Âlûsî metni; hadis araması; 50 KB üzeri tafsîl açılması; genel arama. Ölçüm olmadan “hızlandı” demek güvenilir olmaz.

## 4. Kaynak yönetişimi ve yayın hazırlığı

Bu uygulama kişisel kullanımda büyümüş; başka kişilere dağıtılacaksa içerik bilgisi ürünün bir parçası hâline gelmeli.

- Her içerik kümesinin **kökeni, sürümü, indirildiği tarih, çevirmeni, metin biçimi, eşleştirme yöntemi** saklansın.
- Modern Türkçe çeviriler ve dijitalleştirmeler için yayın/yeniden dağıtım şartları kaynak bazında doğrulansın. Katalogdaki “serbest” veya “kişisel kullanım kararı” satırları tek başına izin belgesi değildir.
- Esere özgü hata bildirme mekanizması olsun: ayet/hadis kimliği, kaynak, yanlışlık türü, düzeltilen metin ve revizyon geçmişi.
- Arapça özgün metnin ekranda kesilmediği veya başka kaynakla sessizce birleştirilmediği düzenli kontrol edilsin.
- Uygulama sürümü 0.1.10'a yükseltildi; içerik paketi sürümünün ayrıca gösterilmesi hâlâ yapılacak.

## 5. Önerilen uygulama sırası

1. **Gerçek veri eşitliği:** Kurulu sözlük düzeltildi ve yükseltme öncesi yedeklendi. Sıradaki iş kurulu/geliştirme DB fark raporunu ve bütün veri kümeleri için düzenli yedeği otomatikleştirmek.
2. **Kaynak ekranı:** Tefsir/meal/hadis/şerh için ortak künye bileşeni ve “metin türü” etiketlerini tamamla.
3. **Okuma akışı:** Hadis sonuçlarına dönüş ve sayfalama; tefsir tek sütun/karşılaştırma düzeni; boş kayıtların net açıklaması.
4. **Performans:** Ölçümlere göre HadeethEnc'i sorgulanabilir küçük arşive taşı ve uzun içerik yüklemeyi geciktir.
5. **İçerik pilotu:** Bir hadis koleksiyonu için adı doğrulanmış klasik Arapça şerh ve karşılık gelen Türkçe metni küçük, elle kontrol edilmiş örneklemde bağla. Kaynak ve eşleştirme kuralı oturmadan 62.939 kayda toplu yayma.
6. **Genişleme:** Kalan koleksiyonlar, ravi veri modeli, Türkçe eksikleri, siyer/fıkıh dizinleri, dahili kişisel okuyucu.
7. **Yayın paketi:** Kaynak koşulları, yedek/güncelleme süreci, içerik sürümü, erişilebilirlik ve düşük özellikli cihaz kontrolü tamamlanınca dış dağıtım.

## 6. Özellikle kaçınılacak yanlış ürün iddiaları

- “Bütün hadislerin tam Arapça ve Türkçe şerhi var”: bugün yok.
- “13.294 Arapça kayıt, belirli klasik şerh kitabının tam metnidir”: kaynak verisi bu atfı doğrulamıyor.
- “38 tefsirin tamamı bütün ayetlerde ve bütün baskısıyla var”: bazıları kısmi/aralıklı.
- “Fıkıh ekranı dört mezhebin her konuda kesin hükmünü karşılaştırıyor”: bugün 5 konu ve ilgili bölüm bağlantıları var.
- “AI cevabı kaynak metnidir”: modelin ürettiği açıklama ile kaynak alıntısı ayrı tutulmalı.
- “Sözlük her Arapça kelimeyi kapsıyor”: bugün kurulu uygulamada 3.570 Vikisözlük maddesi var, tam genel sözlük değil.

Bu sınırlamaları görünür kılmak uygulamanın değerini düşürmez; okurun neyi gerçek kaynak, neyi açıklama veya eksik veri olarak okuduğunu anlamasını sağlar.
