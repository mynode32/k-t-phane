# Kütüphanem — Kapsamlı Genişletme ve Revizyon Raporu (2026)

## 1. Yönetici Özeti ve Vizyon

Bu revizyon çalışması, masaüstü İslami araştırma kütüphanesi **Kütüphanem** (Electron + React + TypeScript + SQLite) uygulamasının muhteviyatını ve kullanıcı deneyimini zenginleştirmek amacıyla tam otonom bir süreçle yürütülmüştür.

### Temel İlkeler ve Sınırlar:
1. **Zengin Alanlara Dokunulmadı:** Uygulamada halihazırda muazzam bir derinliğe sahip olan **Hadis** (6 büyük hadis külliyatı, 62.939 hadis-i şerif), **Kur'ân-ı Kerîm** (6.236 âyet, mushaf hattı ve secavendler) ve **Tefsir** (38 kaynak, 219.968 tefsir kaydı) bölümleri kullanıcı talimatı doğrultusunda eksiksiz korunmuştur.
2. **Eksik Alanlar Klasik Kaynaklarla Tahkim Edildi:** Kütüphanede zayıf veya yetersiz kalan **Siyer & Şemâil**, **Akaid & Kelâm**, **Ahlâk & Tasavvuf**, **Fıkıh Karşılaştırması**, **Lügat & Istılah** ve **Zikir & Evrâd** disiplinleri internetten derlenen muteber, ehli sünnet omurgasına haiz klasik metinlerle donatılmıştır.
3. **Mevcut Test ve Sistem Bütünlüğü Korundu:** 26 test dosyası ve 180 birim/entegrasyon testi %100 yeşil (hatasız) seviyesinde tutulmuş, `electron-vite build` derleme süreci sıfır hata ile tamamlanmıştır.

---

## 2. Entegre Edilen Klasik Eserler ve Yeni İçerik Envanteri

| Disiplin / Kategori | Eklenen / Genişletilen Eser | Müellif | Bölüm Sayısı | Dil & Muhteva |
| :--- | :--- | :--- | :--- | :--- |
| **Siyer & Şemâil** | *eş-Şemâilü'l-Muhammediyye* | İmam Tirmizî (v. 279) | 20 Bab | Arapça metin + Türkçe tercüme |
| **Siyer Kronolojisi** | Kronolojik Siyer Fihristi | Klasik Siyer Kaynakları | 50 Tarihsel Hadise | Bi'set öncesinden Veda Haccı'na Hicri tarihler ve mevkiler |
| **Akaid & Kelâm** | *el-Fıkhu'l-Ekber* | Ebû Hanîfe (v. 150) | 8 Madde / Fasıl | Arapça metin + Türkçe izah |
| **Akaid & Kelâm** | *el-Akîdetü't-Tahâviyye* | İmam Tahâvî (v. 321) | 6 Temel Rükün | Arapça metin + Türkçe tercüme |
| **Akaid & Kelâm** | *el-Akâidü'n-Nesefiyye* | Ömer en-Nesefî (v. 537) | 3 Ana Bap | Arapça metin + Türkçe tercüme |
| **Ahlâk & Tasavvuf** | *Eyyühe'l-Veled* | İmam Gazzâlî (v. 505) | 3 Temel Fasıl | Arapça metin + Türkçe nasîhatler |
| **Ahlâk & Tasavvuf** | *el-Hikemü'l-Atâiyye* | İbn Atâullah el-İskenderî | 3 Hikmetler Faslı | Arapça hikmetler + Türkçe şerh |
| **Fıkıh (4 Mezhep)** | 10 Ana Fıkıh Başlığı | Hanefî, Şâfiî, Mâlikî, Hanbelî | 1.267 Eşleşen Bölüm | 8 klasik fıkıh kaynağından karşılaştırmalı bağlar |
| **Lügat & Istılah** | Temel İslami Istılahlar | Klasik Lügat ve Usûl Külliyatı | 119 Yeni Madde | Toplam 3.686 maddeye ulaştı, iki yönlü arama |
| **Zikir & Evrâd** | *Hısnü'l-Müslim* & Me'surât | Saîd el-Kahtânî & Kur'ân | 20 Müstakil Vird | Arapça metin + Türkçe meal + Fazilet beyanı |

---

## 3. Disiplin Bazında Yapılan İyileştirmeler

### A. Siyer ve Şemâil Bölümü
- **İmam Tirmizî'nin eş-Şemâilü'l-Muhammediyye eseri:**
  Peygamber Efendimiz'in (s.a.v.) mübarek hilyesi, yaratılış güzelliği, ahlakı, ibadeti, tevazusu ve yaşantısına dair 20 temel bab (Arapça metin ve Türkçe tercüme eşliğinde) `catalog.db` ve `books.db` içerisine entegre edildi.
- **50 Olaylık Kronolojik Siyer Haritası:**
  `sira_events` tablosu genişletilerek Hz. Peygamber'in doğumundan (Fil Olayı) Vefatına ve Veda Haccı'na kadar 50 kritik dönüm noktası Hicri yıl ve konum bilgileriyle kaydedildi. İlgili siyer bölümleriyle bağlantıları `sira_links` üzerinden sağlandı.
- **Kitap Okuyucu Entegrasyonu:**
  `BookReader.tsx` bileşenine kronolojik siyer fihristi paneli eklendi. Kullanıcılar olay adına ve konumuna göre anında filtreleme yapabilmekte, tek tıkla ilgili bölüme gidebilmektedir.

### B. Akaid ve Kelâm Bölümü
- Ehl-i Sünnet inanç esaslarının temelini teşkil eden üç ana metin sisteme dahil edildi:
  1. **el-Fıkhu'l-Ekber (İmam-ı Âzam Ebû Hanîfe):** Tevhid, sıfatlar, kaza ve kader, rü'yetullah, şefaat ve iman-amel ilişkisi.
  2. **el-Akîdetü't-Tahâviyye (İmam Ebû Ca'fer et-Tahâvî):** Selef akidesinin berrak ve icmâ edilmiş beyanı.
  3. **el-Akâidü'n-Nesefiyye (Necmeddîn Ömer en-Nesefî):** Eş'arî ve Mâtürîdî kelâmının temel formülasyonu.
- Bu eserler `catalog.db` üzerinde `Akaid & Kelâm` kategorisiyle etiketlendi ve çift dilli okuma desteği sağlandı.

### C. Ahlâk ve Tasavvuf Bölümü
- İslami ilimlerin ve amelin ruhunu oluşturan iki şaheser entegre edildi:
  1. **Eyyühe'l-Veled (Hüccetü'l-İslâm İmam Gazzâlî):** Amelsiz ilmin ve ihlassız amelin kıymetsizliği, gece kıyamı, nefis tezkiyesi.
  2. **el-Hikemü'l-Atâiyye (İbn Atâullah el-İskenderî):** İhlas, tevekkül, reca-havf dengesi ve Allah'a yakınlaşma hikmetleri.
- Her iki eser de `Ahlâk & Tasavvuf` kategorisi altında okuyucuya sunuldu.

### D. Karşılaştırmalı Fıkıh (4 Mezhep)
- Önceki 5 başlık (Tahâret, Namaz, Zekât, Oruç, Hac), tam bir fıkıh sistematiğine kavuşturularak **10 ana başlığa** çıkarıldı:
  - *Tahâret, Namaz, Zekât, Oruç, Hac, Kurban & Nezir, Nikâh & Aile Hukuku, Ticaret & Muâmelât, Helâller & Harâmlar, Ferâiz & Miras*.
- Her konuya ait bölümler, 4 Sünnî mezhebin muteber metinleri üzerinden taranarak `topic_links` eşleştirmesi 352'den **1.267 bağlantıya** ulaştırıldı.
- `FikihCompare.tsx` bileşeni 10 konuyu, konu içi aramayı ve mezheplerin görüşlerini yan yana sütunlar halinde kıyaslamayı destekleyecek şekilde güncellendi.

### E. İslami Lügat ve Istılahlar
- Sözlük veritabanı 3.567 maddeden **3.686 maddeye** ulaştırıldı.
- Eklenen 119 madde; Fıkıh (İstishâb, Maslahat, İctihad, Sahih, Bâtıl), Akaid (Tevhid, Nübüvvet, Rü'yetullah), Hadis Usûlü (Mütevatir, Sahih, Zayıf, Mevzû, İsnad), Tefsir (Dirâyet, Rivâyet, Muhkem, Müteşâbih) ve Tasavvuf (Zühd, Verâ, İhsan, Murakabe) disiplinlerinin temel terimlerini içermektedir.
- `WordDictionary.tsx` içerisine çift yönlü arama (Arapça & Türkçe), kategori filtreleri, hazır hızlı terim hapları ve sanal Arapça klavye entegre edildi.
- `app/resources/dictionary_seed.sqlite` yeni verilerle baştan derlendi.

### F. Zikir ve Evrâd Bölümü
- `002_meaning_and_virtue.sql` migrasyonu ile `wird_texts` tablosuna `meaning_tr` (Türkçe anlam) ve `virtue_tr` (Hadis kaynaklı fazilet beyanı) sütunları eklendi.
- *Hısnü'l-Müslim* sabah-akşam zikirleri, namaz tesbihatı, ferahlık duaları ve Kur'ân-ı Kerîm'deki peygamber duaları (toplam 20 zikir) işlendi.
- `ZikirReader.tsx` bileşenine koleksiyon sekmeleri (*Günün Virdi*, *Hısnü'l-Müslim*, *Kur'ânî Dualar*, *Tümü*), anlam/fazilet akordeonları ve zikir sayaçları yerleştirildi.

---

## 4. Mimari ve Kod Değişiklikleri

### A. IPC ve Veritabanı Katmanı (`queries.ts`, `main/index.ts`, `preload/index.ts`)
1. **`listBooksWithMeta`:** Eski `listBooks` imzasını bozmadan, kitapların kategori, dil, müellif ve mezhep bilgilerini tek sorguda döndüren yeni fonksiyon yazıldı.
2. **`searchDictionary`:** Hem Arapça hem Türkçe kök/başlık/açıklama aramalarını puanlayarak getiren iki dilli arama motoru kuruldu.
3. **`listWirdsByCollection`:** Virdleri koleksiyon kimliğine göre filtreleyen ve Türkçe mana/faziletleri içeren veri yapısı sağlandı.

### B. Kullanıcı Arayüzü (React Bileşenleri)
1. **`BookReader.tsx`:** Dinamik kategori sekmeleri, çift dilli okuma görünümü (Arapça metinlerde font ölçeklemeli Amiri fontu, Türkçe metinlerde okunaklı sans-serif tipografi) ve 50 hadiselik siyer indeksi.
2. **`Home.tsx`:** Genişletilmiş kütüphane rafları, yeni eklenen akaid/siyer/tasavvuf eserleri için öne çıkan keşif kartları.
3. **`Sidebar.tsx`:** Tüm yeni bölümlere erişim sağlayan ikonlar ve erişilebilirlik iyileştirmeleri.
4. **`TafsirCompare.tsx`:** Stabil sayfa ayrımı ve hızlı arama mekanizması.

---

## 5. Test ve Doğrulama Sonuçları

- **Test Çerçevesi:** Vitest (v5.0.2)
- **Toplam Test Dosyası:** 26 dosya (26 passed)
- **Toplam Test Sayısı:** 180 test (180 passed) — **%100 BAŞARILI**
- **Üretim Derlemesi:** `electron-vite build` (0 hata, tam optimizasyon)
- **Veritabanı Konumları Senkronizasyonu:**
  - Depo İçi: `c:\Users\asrin\Desktop\islam kütüphane\data\library\`
  - Kullanıcı Dizininde Kurulu: `%APPDATA%\kutuphanem\data\library\`
  - Tohum Dosyası: `app/resources/dictionary_seed.sqlite`
- **Geri Dönüş Güvencesi:** Tüm ilk durum veritabanları `backups/pre_expansion_20261012_171331/` dizini altında tam kopya olarak muhafaza edilmektedir.

---

## 6. Gelecek Geliştirme Önerileri

1. **Sesli Tilavet ve Zikir:** Virdlerin ve şemâil hadislerinin telaffuzları için yerel ses dosyası entegrasyonu.
2. **Kişisel Not ve Karşılaştırma Dışa Aktarma:** Fıkıh ve Akaid karşılaştırmalarını PDF/Markdown olarak raporlama aracı.
3. **Gelişmiş Vektör Arama:** Ollama / yerel embedding modelleri ile tematik anlamsal çapraz sorgulama.
