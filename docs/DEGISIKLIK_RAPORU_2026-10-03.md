# Kütüphanem — son değişikliklerin ayrıntılı raporu

**Tarih:** 3 Ekim 2026  
**Bu raporun kapsamındaki sürüm:** 0.1.10  
**Kapsam:** Son iki geliştirme dilimi (0.1.9 ve 0.1.10) ile bunların hemen öncesinde eklenen hadis açıklama altyapısı. Bu rapor bütün uygulama özelliklerinin tekrarı değildir; tamamı için [uygulama envanterine](UYGULAMA_ENVANTERI_2026-10-03.md), devam planı için [yol haritasına](GELISIM_YOL_HARITASI_2026-10-03.md) bakılabilir.

**Sonraki kurulu sürüm:** 0.1.11. Kaynak, okuma ve hız değişiklikleri [0.1.11 raporunda](OKUMA_PERFORMANS_RAPORU_2026-10-03.md) anlatılır.

## 1. Kullanıcının göreceği farklar

### Lügat artık kurulu masaüstünde dolu

Geliştirme klasöründeki `lugat.db` içinde 3.570 Türkçe Vikisözlük maddesi vardı, fakat kurulu masaüstü veritabanında `dictionary_entries` boştu. Bu yüzden Lügat ekranının serbest sözlük araması sonuç vermiyordu. Maddeler `dictionary_seed.sqlite` adlı küçük yerel pakete aktarıldı. Uygulama açılışında kurulu sözlük boşsa bu maddeleri tek işlem içinde ekliyor. Sözlükte veri zaten varsa mevcut kayıtları silmiyor veya üzerine yazmıyor.

**Görünen sonuç:** Arapça kelime başlığıyla yapılan sözlük araması artık 3.570 maddelik kaynakta sonuç bulabilir. Kur'an kelime anlamı ve kök araması aynı ekranın ayrı veri katmanları olarak çalışmaya devam eder. Vikisözlük bütün Arapça kelimeleri kapsamadığı için bulunmayan sözcükler olabilir.

### Hadis açıklama paneli daha küçük veri istiyor

Önceki yöntem, HadeethEnc'in yaklaşık 10,8 MB'lık JSON dosyasını panel ilk açıldığında renderer tarafına yükleyip 2.150 kaydın tamamını ayrıştırıyordu. Şimdi aynı veri, yaklaşık 6,4 MB'lık `hadeethenc.sqlite` dosyasında indeksli duruyor. Panel açıldığında yalnız seçilen hadisle eşleşen kısa açıklama kayıtları isteniyor.

**Görünen sonuç:** Açılır “Şerh ve açıklamalar” panelinin görünüşü ve kısa açıklama metinleri korunur; yükleme yöntemi değişir. Aynı kaydın birden çok hadise bağlandığı durumlar korunur: arşivde 2.150 açıklama, 3.786 bağlantı ve 3.637 farklı uygulama hadisi anahtarı vardır. Arapça uzun tafsîl ayrı `full_arabic_sharh.sqlite` kaynağında kalır.

**Sınır:** Renderer'a büyük JSON gönderilmemesi teknik bir iyileştirmedir. Gerçek açılış süresinin ne kadar değiştiği henüz süre ölçümüyle belirlenmedi; “X kat hızlandı” denmiyor.

### Tefsir okurken kaynak ayrıntısı açılabiliyor

Tek sütun tefsir okuyucusuna ve karşılaştırma kartlarına **“Kaynak ve metin bilgisi”** açılır bölümü eklendi. İçinde eser adı, müellif, dil, dijital verinin köken adresi ve katalog notu gösterilir. Bir kaynak satırı birkaç ayete ortaksa ayet aralığı da açıklanır. Baskı ve varsa çevirmen katalogda doğrulanmamışsa bölüm bunu açıkça söyler.

**Görünen sonuç:** Okur metnin kendi ayetine tekil mi, ayet aralığına mı bağlandığını ve dijital verinin nereden geldiğini ekranı terk etmeden görebilir. Kaynak adresi isteğe bağlı açılan bağlantıdır; tefsir metnini okumak için tarayıcıya geçmek gerekmez.

## 2. Değiştirilen veri akışı ve dosyalar

| Dosya / alan | Değişiklik | Neden |
| --- | --- | --- |
| `importers/build_dictionary_seed.py` | Mevcut proje sözlüğünden 3.570 maddeyi paketlenebilir SQLite dosyasına çıkarır. | Kurulu uygulama ile geliştirme verisinin ayrışmasını gidermek. |
| `app/resources/dictionary_seed.sqlite` | Vikisözlük kaynak etiketli maddelerin çevrimdışı tohumu. | Açılışta eksik sözlüğü ağ kullanmadan doldurmak. |
| `app/src/main/db/dictionarySeed.ts` | Boş sözlüğe işlem bütünlüğü içinde aktarım. | Yarım aktarım ve mevcut verinin silinmesini önlemek. |
| `app/src/main/db/connection.ts` | Veritabanı şeması kurulduktan sonra sözlük tohumu çağrısı. | Eski kurulumlar da açılışta eksik veriyi tamamlasın. |
| `importers/build_hadeethenc_db.py` | Arapça/Türkçe kısa açıklamaları ve hadis eşleşmelerini indeksli SQLite'a dönüştürür. | Büyük JSON'u renderer'da topluca açmamak. |
| `app/resources/hadeethenc.sqlite` | 2.150 kısa açıklama ve 3.786 hadis–açıklama bağlantısı. | Çevrimdışı hadis başına sorgu. |
| `app/src/main/db/hadeethEnc.ts`, `app/src/main/index.ts`, `app/src/preload/index.ts` | Hadise ait kısa açıklamalar için yerel sorgu ve IPC köprüsü. | Renderer'a yalnız gerekli kayıtları göndermek. |
| `app/src/renderer/src/components/HadithCommentary.tsx` | JSON/dinamik büyük yükleme kaldırıldı; panel yerel sorguyu çağırıyor. | Önceki büyük veri aktarımını ortadan kaldırmak. |
| `app/src/main/db/queries.ts` | Tefsir kaydına katalog notu ve ayet başlangıç/bitiş bilgisi eklendi. | Okur kaynak ve metin kapsamını görebilsin. |
| `app/src/renderer/src/components/TafsirCompare.tsx` | Tek okuma ve karşılaştırmaya açılır kaynak bölümü eklendi. | Kaynak bilgisi okuma ekranında erişilebilir olsun. |
| `importers/compare_library_snapshots.py` | Kurulu/proje veritabanlarının 24 ana tablo satır sayısını salt okunur karşılaştırır. | Sonraki güncellemelerde eksik aktarımı erken görmek. |
| `app/package.json`, `app/package-lock.json` | Sürüm 0.1.10 ve iki yeni veri kaynağının Windows paketine eklenmesi. | Masaüstü kurulumunun gerçek kod/veriyle aynı olması. |
| `CHANGELOG.md`, envanter ve yol haritası | Yapılan işler ile açık kalan sınırlar güncellendi. | Belgelerin kurulu sürümle uyuşması. |

## 3. Önceki hadis açıklama çalışmasının kesin durumu

Hemen önceki dilimde yedi hadis koleksiyonuna ait **13.294** Arapça tafsîl kaydı, normalize edilmiş Arapça hadis metni birebir eşleşerek uygulama içindeki uzun açıklama arşivine bağlandı. Bu kayıt panelde kesilmeden gösterilir. HadeethEnc'in **3.637 farklı uygulama hadisine** denk gelen Arapça/Türkçe açıklamaları ise ayrı ve “kısa açıklama” olarak adlandırılır.

Bu ikisi birleştirilip “bütün hadislerin tam şerhi” diye sunulmadı. Müsned-i Ahmed'de uzun Arapça tafsîl yok; hiçbir koleksiyona doğrulanmış tam Türkçe klasik şerh korpusu eklenmiş değil. Belirli İbn Hacer/Nevevî eserlerine otomatik müellif atfı yapılmıyor. Yapılandırılmış ravi zinciri ve ravi biyografisi de henüz yok.

## 4. Veri güvenliği ve kurulum

- Sözlük aktarımı öncesi kurulu `lugat.db`, SQLite yedekleme yöntemiyle `%APPDATA%/kutuphanem/data/backups/lugat-before-seed-2026-10-03.db` konumuna kopyalandı.
- Yeni kurucu `Kütüphanem Setup 0.1.10.exe` üretildi ve mevcut masaüstü uygulamasına kuruldu.
- Kurucunun çıkış kodu **0** idi. Kurulu `app.asar` ile üretilen paketin SHA-256 değerleri eşleşti. 0.1.9 paketindeki sözlük, HadeethEnc ve uzun Arapça şerh kaynakları da kurulu/üretilen dosyalar arasında birebir eşleşmişti.
- Kurulu uygulama normal masaüstü kipinde açıldı. Geliştirme terminalinde bulunan `ELECTRON_RUN_AS_NODE=1` değişkeniyle başlatılırsa Electron pencere açmadan Node kipinde çıkar; bu, masaüstü ikonunun normal çalışma ortamının özelliği değildir. Bu tanı sırasında kullanıcı verisi değiştirilmedi.
- Kurulu sözlükte **3.570** madde görüldü. `compare_library_snapshots.py` raporunda yedi içerik veritabanının **24 ana tablosunun satır sayısı** proje kopyasıyla eşit çıktı.

**Doğrulamanın sınırı:** Satır sayısı eşitliği bütün metinlerin aynı olduğunun kanıtı değildir. Bu turda süre ölçümü veya kapsamlı ekran otomasyonu yapılmadı. Üretilen Windows paketinin derlenmesi ve kurulumu tamamlandı.

## 5. Kalan yol haritası işleri

1. **Kaynak manifestosu:** Tefsirde mevcut katalog bilgisi açılabiliyor; gerçek baskı/çevirmen, edinim tarihi, sürüm ve doğrulama durumu her kaynak için henüz tamamlanmadı. Meal/hadis/tafsîl için ortak kaynak paneli de eksik.
2. **Performans ölçümü:** İlk açılış, tefsir seçimi, büyük metin ve hadis paneli gerçek sürelerle ölçülmeli. Sonuçlara göre sorgu/arayüz dar boğazları düzeltilmeli.
3. **Veri bütünlüğü:** 24 tablonun sayısı eşit. Sonraki adım metin parmak izi, sürüm manifestosu ve tüm veri kümeleri için düzenli yedek/geri dönüş akışı.
4. **Okuma akışı:** Hadis arama sonuçlarının sayfalaması, uzun sonuç listesi, geri dönüş konumu ve tefsir kaynak seçiminde düzenleme.
5. **İçerik:** Hadislerde tam ve müellifi belli Arapça/Türkçe şerh, Türkçe tercüme açıkları ve ravi zinciri için doğrulanmış, eser bazlı veri hâlâ gerekiyor.

Bu rapordaki sayılar ve kurulum durumu 3 Ekim 2026'daki yerel uygulamaya aittir; yeni içerik ithalatında tekrar ölçülmelidir.
