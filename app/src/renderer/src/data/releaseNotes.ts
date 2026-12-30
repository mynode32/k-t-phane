export type ReleaseTag = 'Yeni' | 'İyileştirme' | 'Düzeltme'

export interface ReleaseHighlight {
  tag: ReleaseTag
  title: string
  desc: string
  actionSection?: string
  actionLabel?: string
}

export interface ReleaseNoteEntry {
  version: string
  date: string
  headline: string
  highlights: ReleaseHighlight[]
}

export const LAST_SEEN_VERSION_KEY = 'kutuphanem:last-seen-version'

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '0.3.2',
    date: '30 Aralık 2026',
    headline: 'Tefsirde tek tefsirden sûre okuma, kitap sayfası modu ve ekol rehberi eklendi',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Sûre Boyu Tek Tefsir & Kitap Sayfası',
        desc: 'Tek bir müfessirden tüm sûreyi kaydırmadan sayfa sayfa okuyabilir, ok tuşlarıyla çevirebilirsin.',
        actionSection: 'tefsir',
        actionLabel: 'Tefsir’i Aç →',
      },
      {
        tag: 'Yeni',
        title: 'İlmî Ekol & Kaynak Rehberi',
        desc: 'Tefsir ve meallerde Ehl-i Sünnet dışı veya dikkat gerektiren kaynaklar gerekçesiyle işaretlendi.',
        actionSection: 'tefsir',
        actionLabel: 'İncele →',
      },
      {
        tag: 'Düzeltme',
        title: 'Kelime Kartı & Metin Düzeltmeleri',
        desc: 'Hadis/kitap kelime penceresi sadeleştirildi, tefsir yönlendirmeleri ve arama doğruluğu iyileştirildi.',
      },
    ],
  },
  {
    version: '0.3.1',
    date: '29 Aralık 2026',
    headline: 'Yeni Sünnet & Zikir bölümü ve kapsamlı Arapça–Türkçe sözlük eklendi',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Sünnet & Zikir Bölümü',
        desc: '6 vakit sünnet zikirleri, dokunmatik tesbih sayacı ve vakit hatırlatıcıları eklendi.',
        actionSection: 'zikir',
        actionLabel: 'Zikir’i Aç →',
      },
      {
        tag: 'Yeni',
        title: 'Kapsamlı Arapça–Türkçe Sözlük',
        desc: 'Harekeli/harekesiz hızlı arama ve yan manalarla yeni sözlük eklendi.',
        actionSection: 'lugat',
        actionLabel: 'Sözlüğü Aç →',
      },
      {
        tag: 'İyileştirme',
        title: 'Görünüm & Tema Düzeltmeleri',
        desc: 'Koyu ve aydınlık temalardaki renk uyumsuzlukları ve yazı görünümü iyileştirildi.',
      },
    ],
  },
  {
    version: '0.3.0',
    date: '16 Aralık 2026',
    headline: 'Mobilde Hoca Dersleri Düzeltmesi & Kullanıcı Kayıt Sistemi',
    highlights: [
      {
        tag: 'Düzeltme',
        title: 'Mobilde Hoca Dersleri Okuma & Geçiş Düzeltmesi',
        desc: 'Sûreni Bul → Hoca Dersleri bölümünde üst kısma hızlı ders geçiş çubuğu eklendi; mobilde derslere dokununca doğrudan okuma alanına geçiyor.',
        actionSection: 'sure_calis',
        actionLabel: 'Sûreni Bul’u Aç →',
      },
      {
        tag: 'Yeni',
        title: 'Zorunlu Ad ve Soyad Giriş Ekranı',
        desc: 'Uygulama açılışına zorunlu Ad ve Soyad giriş ekranı eklendi.',
      },
      {
        tag: 'Yeni',
        title: 'Gizli Yönetici (Kullanıcı Listesi) Paneli',
        desc: 'Ayarlar en altındaki sürüm yazısına 5 kez dokunarak açılan Yönetici paneli eklendi.',
        actionSection: 'ayarlar',
        actionLabel: 'Ayarlar’ı Aç →',
      },
    ],
  },
  {
    version: '0.2.9',
    date: '16 Aralık 2026',
    headline: 'Yeni Mushaf Hattı, Sadeleşen Kur’an Ekranı & Ekrana Sığdır',
    highlights: [
      {
        tag: 'Yeni',
        title: 'İnce ve Ferah Mushaf Hattı (Scheherazade New)',
        desc: 'Kur’an metinleri ince ve keskin harekeli Mushaf hattına geçirildi; “الله” lafızları sıcak altın rengiyle vurgulandı ve âyet numaraları yuvarlak rozet içine alındı.',
        actionSection: 'quran',
        actionLabel: 'Kur’an’ı Aç →'
      },
      {
        tag: 'İyileştirme',
        title: 'Sadeleşen Kur’an Ekranı & Satır İçi İniş Sebebi',
        desc: 'Gereksiz üst kalabalık (Hatim Karnesi, Hizb, ayrı Esbâb/Konu sekmeleri) kaldırıldı; İniş Sebebi doğrudan ilgili âyetin altında açılıyor.'
      },
      {
        tag: 'Yeni',
        title: 'Mushaf Sayfası Ekrana Sığdır & A-/A+ Boyut Ayarı',
        desc: 'Mushaf sayfaları tek ekrana kaydırmadan sığdırılabilir ve A-/A+ ile rahatça ayarlanabilir.'
      },
      {
        tag: 'İyileştirme',
        title: 'Sûreni Bul Ders Filtresi Sadeleştirildi',
        desc: 'Sûre listesi yalnızca “Tümü”, “Hoca Dersi Var” ve “Hoca Dersi Yok” olarak 3 net seçeneğe indirildi.',
        actionSection: 'sure_calis',
        actionLabel: 'Sûreni Bul →'
      }
    ]
  },
  {
    version: '0.2.8',
    date: '16 Aralık 2026',
    headline: 'Tek Hızlı Güncelleme & Ana Ekranda Geri Bildirim Kartı',
    highlights: [
      {
        tag: 'İyileştirme',
        title: 'Tek Pencerede Hızlı Güncelleme',
        desc: 'Artık telefonlarda kafa karıştıran iki ayrı güncelleme şeridi çıkmaz; arayüz güncellemeleri 200 MB APK indirmeden tek dokunuşla 2 saniyede yüklenir.'
      },
      {
        tag: 'Yeni',
        title: 'Ana Ekranda Görünür Geri Bildirim Kartı',
        desc: 'Öneri ve hata bildirimleri için ana ekranın hemen altına doğrudan “Geri Bildirim & Öneri Gönder” kartı eklendi.'
      }
    ]
  },
  {
    version: '0.2.7',
    date: '16 Aralık 2026',
    headline: '107 Sûre Dr. İhsan Şenocak Dersleri, 100 Sahâbî, Riyâzü’s-Sâlihîn Türkçe & Yeni Sade Ana Ekran',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Dr. İhsan Şenocak Tefsir Dersleri (107 Sûre · 498 Ders · Bakara 50 Yazılı Ders)',
        desc: '102 sûrenin yazılı ilmî ders notu ve 1.450+ açılır uzun kıssasına ek olarak, Bakara Sûresi’nin 50 dersi (66.7 saat) tam yazılı eklendi ve 498 derslik resmî YouTube arşivi âyet bazlı indekslendi.',
        actionSection: 'sure_calis',
        actionLabel: 'Sûreni Bul’u Aç →'
      },
      {
        tag: 'Yeni',
        title: 'Sahabe Arşivi 100 Sahâbîye Çıktı',
        desc: 'Hulefâ-yi Râşidîn, Aşere-i Mübeşşere, Hanım Sahâbîler, İlim ve Komutan öncülerinden toplam 100 sahâbînin kaynaklı Türkçe biyografisi hazır.',
        actionSection: 'sahabe',
        actionLabel: 'Sahabe Arşivini Aç →'
      },
      {
        tag: 'Yeni',
        title: 'Riyâzü’s-Sâlihîn Türkçe Tamamlandı (%98.7 · 1.854 Hadis)',
        desc: 'İmam Nevevî’nin Riyâzü’s-Sâlihîn eserindeki 1.854 hadisin Türkçe metni çevrimdışı veritabanına ve tam metin aramasına eklendi.',
        actionSection: 'hadis',
        actionLabel: 'Hadis Bölümüne Git →'
      },
      {
        tag: 'Yeni',
        title: 'Merkezî Güncelleme Penceresi (İndir → Yükle → Kullanıma Hazır)',
        desc: 'Yeni sürüm geldiğinde ana ekranda tek pencerede indirme, canlı yüzde takibi ve “Kullanıma Hazır!” başlatma deneyimi.'
      },
      {
        tag: 'İyileştirme',
        title: 'Yeni Sade Ana Ekran & Sûreni Bul Sadeleştirmesi',
        desc: 'Ana ekran Hilal amblemi ve 8 doğrudan kapıyla sadeleştirildi; Sûreni Bul’dan gereksiz sekmeler kaldırıldı.'
      },
      {
        tag: 'Düzeltme',
        title: 'Arka Plan Tıklama Sızıntısı Giderildi',
        desc: 'Açık menü, çekmece ve panellerin arkasındaki butonlara yanlışlıkla tıklanıp ekranların üst üste açılması tamamen çözüldü.'
      }
    ]
  },
  {
    version: '0.2.6',
    date: '12 Aralık 2026',
    headline: 'Android Uygulama İçi “Tek Tıkla Güncelle” (APK Otomatik Güncelleyici)',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Uygulama İçi Tek Tıkla APK Güncelleyici',
        desc: 'Yeni ikon, açılış ekranı veya veritabanı güncellemelerinde artık tarayıcıdan link aramaya gerek yok — uygulama içinde çıkan “Tek Tıkla Güncelle” çubuğu yeni sürümü canlı yüzdeyle indirip doğrudan Android kurulum penceresini açar.'
      },
      {
        tag: 'İyileştirme',
        title: 'Otomatik Sürüm ve Paket Kontrolü',
        desc: 'Uygulama açılışta hem OTA arayüz güncellemelerini hem de yeni Android APK paketlerini arka planda sessizce kontrol eder.'
      }
    ]
  },
  {
    version: '0.2.5',
    date: '12 Aralık 2026',
    headline: 'Android Yeni Hilal Açılış Ekranı & Tam Paket Güncellemesi',
    highlights: [
      {
        tag: 'İyileştirme',
        title: 'Android Açılış Ekranı ve Uygulama İkonu Yenilendi',
        desc: 'Tüm ekran çözünürlüklerindeki 11 Android açılış ekranı (splash) zümrüt-altın Hilal logosuyla güncellendi, eski ikon artıkları temizlendi ve Android sürüm kodu artırıldı.'
      },
      {
        tag: 'Yeni',
        title: 'Esbâb-ı Nüzûl Külliyatı (690 Rivayet · Sahîh Sened Filtresi)',
        desc: 'el-Vâhidî (Humeydân tahkîki, 445 rivayet) ve Mukbil el-Vâdiî (es-Sahîhu’l-Müsned, 173 sahîh rivayet) hem Masaüstü hem Android kurulumuna tam olarak dahil edildi.',
        actionSection: 'quran',
        actionLabel: 'Esbâb-ı Nüzûl’ü Aç →'
      },
      {
        tag: 'Düzeltme',
        title: 'Evren API v1 Onayı & Mobil Metin Seçim Çubuğu',
        desc: 'Android’de Evren API v1 şart onayı CORS’suz çalışır; metin seçim araç çubuğu sistem menüsüyle çakışmadan seçili metnin altında açılır.'
      }
    ]
  },
  {
    version: '0.2.4',
    date: '12 Aralık 2026',
    headline: 'Esbâb-ı Nüzûl Külliyatı (690 Rivayet), Mobil Seçim Çubuğu, Yeni Hilal Logo & Evren Onay Düzeltmesi',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Esbâb-ı Nüzûl Külliyatı 10 Kat Genişletildi (690 Rivayet · 81 Sûre · 500 Âyet)',
        desc: 'İmam el-Vâhidî’nin Esbâb-ı Nüzûl (Humeydân tahkîki, 445 rivayet) ve Mukbil b. Hâdî el-Vâdiî’nin es-Sahîhu’l-Müsned (173 sahîh senedli rivayet) eserleri entegre edildi. “✓ Sadece Sahîh Sened” filtresi ve sıhhat rozeti eklendi.',
        actionSection: 'quran',
        actionLabel: 'Esbâb-ı Nüzûl’ü Aç →'
      },
      {
        tag: 'Düzeltme',
        title: 'Evren API v1 Kullanım Şartları Onayı (Android CORS Düzeltmesi)',
        desc: 'Android uygulamasında Evren API kullanım şartları metnini okuma ve tek tıkla onaylama işlemi artık doğrudan native CapacitorHttp üzerinden CORS engeline takılmadan çalışır.',
        actionSection: 'ayarlar',
        actionLabel: 'Evren Ayarlarına Git →'
      },
      {
        tag: 'Düzeltme',
        title: 'Mobil Metin Seçim Çubuğu Konumu Düzeltildi',
        desc: 'Android’de seçili metnin üstünde açılan sistem menüsüyle çakışmaması için Kopyala · Paylaş · Vurgula · Not Yaz · İşaretle çubuğu artık seçimin altında temiz biçimde açılır.'
      },
      {
        tag: 'İyileştirme',
        title: 'Yeni Zümrüt-Altın Hilal Logosu Her Yerde Aktif',
        desc: 'Çok çözünürlüklü Windows ikonu (icon.ico), pencere/görev çubuğu ikonu ve uygulama içi üst menü logosu yeni Hilal tasarımıyla güncellendi.'
      }
    ]
  },
  {
    version: '0.2.3',
    date: '12 Aralık 2026',
    headline: '7 Okuma Teması, Metin Vurgulama/Not Çubuğu, Yeni Hilalli Logo & Kart İndirme',
    highlights: [
      {
        tag: 'Yeni',
        title: '7 Zengin Okuma Teması (Canlı Önizlemeli)',
        desc: 'Yumuşak Aydınlık, Tam Aydınlık, Saman Kağıdı, Karanlık Tema, Galaksi Teması, Gün Batımı ve Amber Gece paletleri eklendi. Hem üst bardaki Aa menüsünden hem Ayarlardan canlı önizlemeyle seçilebilir.',
        actionSection: 'ayarlar',
        actionLabel: 'Temaları Gör →'
      },
      {
        tag: 'Yeni',
        title: 'Evrensel Metin Seçim Çubuğu (Vurgula · Not Yaz · İşaretle · Paylaş)',
        desc: 'Uygulamanın herhangi bir yerinde metin seçtiğinde Kopyala, Paylaş, 4 renkli Vurgula, Not Yaz ve İşaretle araç çubuğu anında açılır; vurguların ve notların Çalışma Masasına kaydedilir.'
      },
      {
        tag: 'Yeni',
        title: 'Yeni Zümrüt-Altın Hilalli Kütüphanem Logosu',
        desc: 'Windows masaüstü, Android uygulama ikonu, Web/PWA ve uygulama içi üst menü yeni hilal-kitap-yıldız amblemiyle yenilendi.'
      },
      {
        tag: 'Düzeltme',
        title: 'PNG Kart İndirme (Android Galeriye Kaydet) & Evren API Onayı',
        desc: 'PNG paylaşım kartları artık Android’de doğrudan telefon galerisine (Pictures/Kutuphanem), Masaüstünde ise sorunsuz indirilir. Evren API kullanım şartları (HTTP 403) uygulama içinden tek tıkla okunup onaylanabilir ve API anahtarı kaydedilince “✓ Kaydedildi” bildirimi görünür.'
      }
    ]
  },
  {
    version: '0.2.2',
    date: '8 Aralık 2026',
    headline: 'Yeni Hadis Çalışma Masası & 366 Günlük Hikmet Havuzu',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Hadis: 10 Ana Çatı, %100 Türkçe Bablar & Konulara Göre Çalış',
        desc: 'Kütüb-i Sitte ve Muvattâ’daki tüm bab başlıkları (401 bölüm) eksiksiz Türkçeleştirilip 10 klasik ana çatı altında toplandı. 22 çalışma konusu, kitap gibi akıcı okuma, “Sadece Türkçe” ve “Senedi Gizle” modları ile Önceki/Sonraki hadis geçişi eklendi.',
        actionSection: 'hadis',
        actionLabel: 'Yeni Hadis Bölümünü Aç →'
      },
      {
        tag: 'Yeni',
        title: 'Her Gün Farklı Âyet, Sahîh Hadis ve Mecelle Kâidesi',
        desc: 'Ana sayfadaki “Günün Hikmeti” kartı artık 4 sabit örnek yerine 366 günlük doğrulanmış Âyet, 366 sahîh Hadis ve 100 Mecelle Kâidesi havuzundan her gün gece yarısı otomatik yenileniyor; ilgili Mecelle maddesine tek tıkla gidilebiliyor.',
        actionSection: 'home',
        actionLabel: 'Bugün Ekranına Bak →'
      }
    ]
  },
  {
    version: '0.2.1',
    date: '7 Aralık 2026',
    headline: 'Yeni Ashâb-ı Kirâm (Sahabe) Bölümü & Güncelleme Özeti',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Ashâb-ı Kirâm (Sahabe) Bölümü',
        desc: 'İlimler menüsüne 40 meşhur sahabe için çok kaynaklı derin Türkçe ilmî biyografiler (İbnü’l-Esîr, İbn Hacer, Zehebî, İbn Sa‘d, Kütüb-i Sitte menâkıb), orijinal Arapça Üsdü’l-Gâbe metinleri ve 4 yapay zekâ ilim modu eklendi.',
        actionSection: 'sahabe',
        actionLabel: 'Sahabe Bölümünü Aç →'
      },
      {
        tag: 'Yeni',
        title: 'Güncelleme Sonrası “Neler Değişti?” Özeti',
        desc: 'Artık hem masaüstünde hem telefonda yeni sürüm geldiğinde hangi özelliklerin ve düzeltmelerin eklendiğini tek bakışta görebilirsin.'
      },
      {
        tag: 'İyileştirme',
        title: 'Android Tefsir Aktarımı & Depolama Koruması',
        desc: 'tefsir (1).db gibi dosya adları otomatik tanınıyor, aktarım öncesi cihazdaki boş alan kontrol ediliyor, yarım kalan geçici dosyalar otomatik temizleniyor ve Wi-Fi indirme adresi düzeltildi.'
      }
    ]
  },
  {
    version: '0.2.0',
    date: '6 Aralık 2026',
    headline: 'Saf Okuma, Hıfz Modu, Âyet Dosyası & Gömülü Mobil Tefsir',
    highlights: [
      {
        tag: 'Yeni',
        title: 'Saf Kitap Okuma, Hıfz (Ezber) & Paylaşım Kartı',
        desc: 'Dikkat dağıtmayan tam ekran Mushaf okuma, kelime gizlemeli ücretsiz Hıfz modu, günlük okuma serisi ve tek tıkla PNG paylaşım kartı eklendi.'
      },
      {
        tag: 'Yeni',
        title: 'Tek Tık Âyet Dosyası (PDF/MD + İSNAD) & 5 Gömülü Türkçe Tefsir',
        desc: 'Bir âyetin tüm meal, tefsir, kelime-kök tahlili ve İSNAD dipnotları tek dosyada toplanıyor. Android APK artık 5 büyük Türkçe tefsirle (Taberî, İbn Kesîr, Kurtubî, Elmalılı, Celâleyn) çevrimdışı geliyor.'
      },
      {
        tag: 'Yeni',
        title: 'Kavram Arama & PC ↔ Telefon Senkronizasyonu',
        desc: 'Aramaya kavram/konu genişletme desteği ve sunucusuz .kutuphanem / Wi-Fi QR senkronizasyonu eklendi.'
      },
      {
        tag: 'Düzeltme',
        title: 'Çift Besmele, Kelime/Kök Ofseti & Koyu Tema Düzeltmeleri',
        desc: 'Tüm sûrelerdeki çift Besmele ve 112 sûrenin 1. âyetindeki kelime/kök kayması giderildi; koyu tema okunabilirliği ve PDF yazdırma iyileştirildi.'
      }
    ]
  }
]

export function normalizeAppVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '').replace(/-android$/i, '')
}

export function getReleaseNoteForVersion(rawVersion: string): ReleaseNoteEntry {
  const clean = normalizeAppVersion(rawVersion)
  return RELEASE_NOTES.find((r) => r.version === clean) ?? RELEASE_NOTES[0]
}

export function getLastSeenVersion(): string | null {
  try {
    return localStorage.getItem(LAST_SEEN_VERSION_KEY)?.trim() || null
  } catch {
    return null
  }
}

export function shouldShowWhatsNew(rawVersion: string): boolean {
  const clean = normalizeAppVersion(rawVersion)
  if (!clean) return false
  const seen = getLastSeenVersion()
  return seen !== clean
}

export function markWhatsNewSeen(rawVersion: string): void {
  const clean = normalizeAppVersion(rawVersion)
  if (!clean) return
  try {
    localStorage.setItem(LAST_SEEN_VERSION_KEY, clean)
  } catch {
    // ignore storage failures
  }
  try {
    if (typeof window !== 'undefined' && typeof window.api?.setSetting === 'function') {
      void window.api.setSetting('last_seen_version', clean)
    }
  } catch {
    // ignore
  }
}
