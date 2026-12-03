export interface DecisionNode {
  id: string
  question?: string
  hint?: string
  options?: { label: string; nextId: string }[]
  ruling?: {
    title: string
    verdict: string
    badge: 'Farz' | 'Vâcip' | 'Sünnet' | 'Câiz' | 'Bozulur' | 'Bozulmaz' | 'Gerekir' | 'Gerekmez'
    explanation: string
    source: string
  }
}

export interface HanefiDecisionTree {
  id: string
  title: string
  category: string
  summary: string
  startId: string
  nodes: Record<string, DecisionNode>
}

export const HANEFI_DECISION_TREES: HanefiDecisionTree[] = [
  {
    id: 'sehiv-secdesi',
    title: 'Namazda Sehiv Secdesi Gerekir mi?',
    category: 'Salât · Namaz',
    summary: 'Namazda unutma, terk veya tehir hâlinde Hanefî mezhebine göre hükmü adım adım tespit edin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Namazda unutarak veya yanılarak yaptığınız durum hangisine giriyor?',
        options: [
          { label: 'Bir FARZ terk edildi (ör. kıraat, rükû, secde, ka’de-i ahîre)', nextId: 'farz' },
          { label: 'Bir VÂCİP terk edildi veya tehîr edildi (ör. Fâtiha, zamm-ı sûre, ilk oturuş)', nextId: 'vacip' },
          { label: 'Bir SÜNNET terk edildi (ör. Sübhâneke, tekbirler, tesbihler)', nextId: 'sunnet' },
          { label: 'Rekât sayısında şüpheye düşüldü', nextId: 'suphe' }
        ]
      },
      farz: {
        id: 'farz',
        ruling: {
          title: 'Namaz İâde Edilir (Sehiv Secdesi Kurtarmaz)',
          verdict: 'Sehiv secdesi ile telâfi edilmez; namaz yeniden kılınır.',
          badge: 'Bozulur',
          explanation:
            'Hanefî mezhebinde rükün veya şart nevinden bir farz terk edildiğinde sehiv secdesi bu eksikliği kapatmaz. Eğer henüz namazdan çıkılmamışsa ve telâfi vakti geçmemişse o farz yerine getirilip tehir sebebiyle sehiv secdesi yapılır; aksi hâlde namaz iâde edilir.',
          source: 'el-Kudûrî, Bâbü Sücûdi’s-Sehv · Nûru’l-Îzâh'
        }
      },
      vacip: {
        id: 'vacip',
        question: 'Bu vâcip bilinçli (kasten) mi yoksa unutarak (sehven) mı terk edildi?',
        options: [
          { label: 'Unutarak / yanılarak (sehven)', nextId: 'vacip-sehven' },
          { label: 'Bile bile (kasten)', nextId: 'vacip-kasten' }
        ]
      },
      'vacip-sehven': {
        id: 'vacip-sehven',
        ruling: {
          title: 'Sehiv Secdesi Vâciptir',
          verdict: 'Son oturuşta Tahiyyât’tan sonra sağa selam verip iki secde yapılır, tekrar oturup Tahiyyât-Salli-Bârik-Rabbenâ okuyarak selam verilir.',
          badge: 'Gerekir',
          explanation:
            'Bir vâcibin unutularak terki, tehîri veya bir farzın tehîri (ör. ilk oturuşta Tahiyyât’tan sonra Salli-Bârik’e geçip gecikmek) durumunda sehiv secdesi vâcip olur ve namaz sahîh olarak tamamlanır.',
          source: 'el-Hidâye, Kitâbü’s-Salât · el-İhtiyâr'
        }
      },
      'vacip-kasten': {
        id: 'vacip-kasten',
        ruling: {
          title: 'Namazın İâdesi Vâciptir',
          verdict: 'Kasten vâcip terki tahrîmen mekruhtur; sehiv secdesi yetmez, namazın iâdesi vâcip olur.',
          badge: 'Vâcip',
          explanation:
            'Hanefî fakihlerine göre namazın vâciplerinden birini bile bile terk eden kimse günahkâr olur ve namazı noksanla edâ edilmiş sayılır; bu yüzden vakti içinde (ve fetvaya göre sonrasında) iâdesi vâciptir.',
          source: 'Reddü’l-Muhtâr · Merâkı’l-Felâh'
        }
      },
      sunnet: {
        id: 'sunnet',
        ruling: {
          title: 'Sehiv Secdesi Gerekmez',
          verdict: 'Sünnet veya âdâbın terki sebebiyle sehiv secdesi yapılmaz; namaz sahîhtir.',
          badge: 'Gerekmez',
          explanation:
            'Sübhâneke, Eûzü-Besmele, rükû ve secde tesbihleri gibi sünnetlerin unutulması sehiv secdesini gerektirmez.',
          source: 'Nûru’l-Îzâh, Bâbü Sücûdi’s-Sehv'
        }
      },
      suphe: {
        id: 'suphe',
        question: 'Rekât sayısında şüphe ilk defa mı başınıza geliyor, yoksa sık sık mı oluyor?',
        options: [
          { label: 'İlk defa oldu ve kalbim bir tarafa yatmadı', nextId: 'suphe-ilk' },
          { label: 'Sık sık oluyor; galip zannıma (ağır basan tarafa) göre hareket edebiliyorum', nextId: 'suphe-galip' }
        ]
      },
      'suphe-ilk': {
        id: 'suphe-ilk',
        ruling: {
          title: 'Namazı Yeniden Kılmak Gerekir (Veya Az Olana Göre Tamamlanır)',
          verdict: 'İlk kez şüphelenip hiçbir tarafa meyledemeyen kimse namazı yeniden kılar.',
          badge: 'Vâcip',
          explanation:
            'İmam Ebû Hanîfe’ye göre ömründe ilk defa rekât sayısında şüpheye düşen kimse namazını yeni baştan kılar. Şüphe tekrar ediyorsa galip zannına göre hareket eder; galip zan yoksa az olan rekâtı esas alır, her rekâtın sonunu son oturuş ihtimaliyle oturarak tamamlar ve sonunda sehiv secdesi yapar.',
          source: 'el-Kudûrî · el-Mültekâ, Bâbü Sücûdi’s-Sehv'
        }
      },
      'suphe-galip': {
        id: 'suphe-galip',
        ruling: {
          title: 'Galip Zanna Göre Devam + Sehiv Secdesi',
          verdict: 'Ağır basan rekât sayısına göre namaz tamamlanır; düşünme sebebiyle bir rükün miktarı gecikme olduysa sehiv secdesi yapılır.',
          badge: 'Gerekir',
          explanation:
            'Şüphe hâlinde kalbin meylettiği taraf esas alınır. Düşünmekle bir rükün (3 tesbih) miktarı vakit geçmişse sehiv secdesi vâcip olur.',
          source: 'el-Hidâye · Reddü’l-Muhtâr'
        }
      }
    }
  },
  {
    id: 'seferilik',
    title: 'Seferîlik (Yolculuk) Hükmü Oluştu mu?',
    category: 'Salât · Seferîlik',
    summary: 'Mesafe, ikamet süresi ve mukîm imama uyma şartlarına göre Hanefî seferîlik hükmünü belirleyin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Gideceğiniz yer, yaşadığınız şehrin meskûn sınırlarından itibaren en az 90 km (18 fersah / 3 merhale) uzaklıkta mı?',
        options: [
          { label: 'Evet, 90 km veya daha uzak', nextId: 'ikamet' },
          { label: 'Hayır, 90 km’den kısa', nextId: 'mukim' }
        ]
      },
      mukim: {
        id: 'mukim',
        ruling: {
          title: 'Mukîmsiniz (Seferîlik Oluşmaz)',
          verdict: '4 rekâtlı farz namazlar tam (4 rekât) kılınır.',
          badge: 'Farz',
          explanation:
            'Hanefî mezhebinde sefer mesafesi orta yürüyüşle 3 gün (yaklaşık 90 km / 18 fersah) olarak takdir edilmiştir. Bundan kısa yolculuklarda kasr-ı salât (kısaltma) ruhsatı başlamaz.',
          source: 'el-Kudûrî, Bâbü Salâti’l-Müsâfir · el-İhtiyâr'
        }
      },
      ikamet: {
        id: 'ikamet',
        question: 'Gittiğiniz yerde kesintisiz 15 gün veya daha fazla kalmaya niyet ettiniz mi?',
        options: [
          { label: 'Hayır, 15 günden az kalacağım (veya ne zaman döneceğim belli değil)', nextId: 'seferi' },
          { label: 'Evet, 15 gün veya daha fazla kalacağım', nextId: 'mukim-ikamet' }
        ]
      },
      seferi: {
        id: 'seferi',
        ruling: {
          title: 'Seferîsiniz — 4 Rekâtlı Farzlar 2 Rekât Kılınır',
          verdict: 'Öğle, ikindi ve yatsı farzlarını 2 rekât kılmak Hanefî mezhebinde azîmet (vâcip) hükmündedir.',
          badge: 'Vâcip',
          explanation:
            'Şehrin yerleşim sınırlarından çıkınca seferîlik başlar. Mukîm bir imama uyulmadığı sürece 4 rekâtlı farzlar 2 rekât kılınır. Mukîm imama uyulursa imama tâbi olarak 4 rekât tamamlanır.',
          source: 'el-Hidâye · Nûru’l-Îzâh, Bâbü Salâti’l-Müsâfir'
        }
      },
      'mukim-ikamet': {
        id: 'mukim-ikamet',
        ruling: {
          title: 'Vardığınız Yerde Mukîm Sayılırsınız',
          verdict: 'Yolda giderken seferîsiniz; ancak 15+ gün kalmaya niyetle vardığınız şehirde namazları tam (4 rekât) kılarsınız.',
          badge: 'Farz',
          explanation:
            'Hanefî mezhebine göre bir beldede 15 gün veya daha fazla ikamet niyetiyle bulunan kimse vatan-ı ikamet edinmiş sayılır ve namazlarını tam kılar.',
          source: 'el-Mültekâ · Reddü’l-Muhtâr'
        }
      }
    }
  },
  {
    id: 'zekat-nisab',
    title: 'Zekât Yükümlülüğü Kontrolü',
    category: 'Zekât · Mâlî İbadet',
    summary: 'Nisab, havâic-i asliyye, borç düşümü ve havelân-ı havl (1 kamerî yıl) şartlarını kontrol edin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Temel ihtiyaçlarınız (ev, araba, zarurî eşya) ve vadesi gelmiş borçlarınız düşüldükten sonra elinizde 80,18 gr altın (veya karşılığı nakit/ticaret malı) değerinde varlık var mı?',
        options: [
          { label: 'Evet, nisab miktarı veya üzerinde', nextId: 'havl' },
          { label: 'Hayır, nisabın altında kalıyor', nextId: 'gerekmez' }
        ]
      },
      havl: {
        id: 'havl',
        question: 'Bu nisab miktarına ulaşmanızın üzerinden 1 kamerî yıl (354 gün) geçti mi?',
        hint: 'Hanefî mezhebinde yılın başında ve sonunda nisaba sahip olmak yeterlidir; yıl içi dalgalanmalar yılı kesmez.',
        options: [
          { label: 'Evet, 1 kamerî yıl doldu', nextId: 'farz' },
          { label: 'Hayır, henüz 1 yıl dolmadı', nextId: 'bekle' }
        ]
      },
      farz: {
        id: 'farz',
        ruling: {
          title: 'Zekât Vermeniz Farzdır (%2,5 · 1/40)',
          verdict: 'Nisaba ulaşmış artıcı (nâmî) mallarınızın kırkta biri (%2,5) zekât olarak verilir.',
          badge: 'Farz',
          explanation:
            'Hanefî mezhebinde altın, gümüş, nakit para ve ticaret malları birbirine eklenerek hesaplanır. Borçlar düşüldükten sonra kalan net zekâta tâbi varlığın 1/40’ı (%2,5) Tevbe 9/60’ta belirtilen hak sahiplerine temlik edilir.',
          source: 'el-Kudûrî, Kitâbü’z-Zekât · el-İhtiyâr'
        }
      },
      bekle: {
        id: 'bekle',
        ruling: {
          title: 'Havelân-ı Havl Dolunca Farz Olur',
          verdict: 'Henüz 1 kamerî yıl dolmadığı için şu an zekât farz değildir; ancak peşin (ta’cîl) verilmesi câizdir.',
          badge: 'Câiz',
          explanation:
            'Nisab sahibi kimsenin yıl dolmadan zekâtını peşin olarak fakirlere vermesi Hanefî mezhebinde câiz ve geçerlidir.',
          source: 'el-Hidâye, Kitâbü’z-Zekât'
        }
      },
      gerekmez: {
        id: 'gerekmez',
        ruling: {
          title: 'Zekât Yükümlülüğü Yoktur',
          verdict: 'Nisab miktarına ulaşmayan maldan zekât gerekmez; dileyen nâfile sadaka verebilir.',
          badge: 'Gerekmez',
          explanation:
            'Zekâtın farz olması için temel ihtiyaçlar ve borçlar haricinde nisab miktarı nâmî mala sahip olmak şarttır.',
          source: 'Nûru’l-Îzâh, Kitâbü’z-Zekât'
        }
      }
    }
  },
  {
    id: 'abdest-bozan',
    title: 'Abdesti Bozan / Bozmayan Hâller',
    category: 'Tahâret · Abdest',
    summary: 'Hanefî mezhebinin kendine has abdest ölçülerini (kan akması, uyku, kusma, kahkaha) kontrol edin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Karşılaştığınız durum hangisi?',
        options: [
          { label: 'Vücuttan kan / irin çıkması', nextId: 'kan' },
          { label: 'Uyuklama / uyuma hâli', nextId: 'uyku' },
          { label: 'Kusma hâli', nextId: 'kusma' },
          { label: 'Namazda gülme / kahkaha', nextId: 'gulme' }
        ]
      },
      kan: {
        id: 'kan',
        question: 'Çıkan kan veya irin, çıktığı yaranın dışına taştı / aktı mı?',
        options: [
          { label: 'Evet, yara kenarından dışarı aktı/yayıldı', nextId: 'bozulur-kan' },
          { label: 'Hayır, sadece yara üzerinde göründü, akmadı', nextId: 'bozulmaz-kan' }
        ]
      },
      'bozulur-kan': {
        id: 'bozulur-kan',
        ruling: {
          title: 'Abdest Bozulur (Hanefî Mezhebi)',
          verdict: 'Çıktığı yerin dışına taşan/akan kan veya irin Hanefî mezhebinde abdesti bozar.',
          badge: 'Bozulur',
          explanation:
            'Hanefî mezhebine göre necasetin çıktığı mahalden temiz bölgeye taşması (seylân) abdesti bozar.',
          source: 'el-Kudûrî · Nûru’l-Îzâh, Bâbü Nevâkıdi’l-Vudû'
        }
      },
      'bozulmaz-kan': {
        id: 'bozulmaz-kan',
        ruling: {
          title: 'Abdest Bozulmaz',
          verdict: 'Yara ağzında kalıp dışarı taşmayan kan abdesti bozmaz.',
          badge: 'Bozulmaz',
          explanation:
            'Kan sadece iğne ucu kadar görünür ve etrafına yayılmazsa seylân gerçekleşmediği için abdest devam eder.',
          source: 'el-Hidâye · Merâkı’l-Felâh'
        }
      },
      uyku: {
        id: 'uyku',
        question: 'Uykunuz nasıldı?',
        options: [
          { label: 'Yatarak, yaslanarak veya oturma yeri tam yerleşmeden uyudum', nextId: 'bozulur-uyku' },
          { label: 'Makat yere tam yerleşmiş hâlde (desteksiz oturarak) uyukladım', nextId: 'bozulmaz-uyku' }
        ]
      },
      'bozulur-uyku': {
        id: 'bozulur-uyku',
        ruling: {
          title: 'Abdest Bozulur',
          verdict: 'Mafsalların gevşemesine yol açan yatma veya bir şeye yaslanarak uyuma abdesti bozar.',
          badge: 'Bozulur',
          explanation:
            'Yaslanılan şey çekildiğinde düşecek kadar derin yaslanarak uyumak veya uzanarak uyumak abdesti bozar.',
          source: 'Nûru’l-Îzâh, Bâbü Nevâkıdi’l-Vudû'
        }
      },
      'bozulmaz-uyku': {
        id: 'bozulmaz-uyku',
        ruling: {
          title: 'Abdest Bozulmaz',
          verdict: 'Makat yere tam yerleşmiş hâlde, hiçbir şeye yaslanmadan oturarak uyuklamak abdesti bozmaz.',
          badge: 'Bozulmaz',
          explanation:
            'Sahâbenin yatsı namazını beklerken oturdukları yerde başları öne eğilerek uyuklamaları ve yeniden abdest almadan namaz kılmalarına dair sahîh rivayetler esas alınır.',
          source: 'el-İhtiyâr · el-Hidâye'
        }
      },
      kusma: {
        id: 'kusma',
        question: 'Kusma ağız dolusu (tutulamayacak miktarda) muydu?',
        options: [
          { label: 'Evet, ağız dolusu idi', nextId: 'bozulur-kusma' },
          { label: 'Hayır, ağız dolusu değildi (az miktardı)', nextId: 'bozulmaz-kusma' }
        ]
      },
      'bozulur-kusma': {
        id: 'bozulur-kusma',
        ruling: {
          title: 'Abdest Bozulur',
          verdict: 'Ağız dolusu kusma (taam, su veya safra) Hanefî mezhebinde abdesti bozar.',
          badge: 'Bozulur',
          explanation:
            'Ağızı dolduran ve zorlukla tutulabilen miktardaki kusma abdesti bozar; balgam ise İmâm-ı Âzam ve İmam Muhammed’e göre abdesti bozmaz.',
          source: 'el-Kudûrî · el-Mültekâ'
        }
      },
      'bozulmaz-kusma': {
        id: 'bozulmaz-kusma',
        ruling: {
          title: 'Abdest Bozulmaz',
          verdict: 'Ağız dolusu olmayan az kusma abdesti bozmaz.',
          badge: 'Bozulmaz',
          explanation: 'Ancak aynı bulantı sebebiyle peş peşe gelip toplamı ağız dolusuna ulaşırsa İmam Ebû Yûsuf’a göre bozar.',
          source: 'el-Hidâye · Reddü’l-Muhtâr'
        }
      },
      gulme: {
        id: 'gulme',
        question: 'Rükû ve secdeli bir namazda, yanındakilerin duyacağı şekilde (kahkaha ile) mi güldünüz?',
        options: [
          { label: 'Evet, namazda kahkaha attım', nextId: 'bozulur-kahkaha' },
          { label: 'Hayır, sadece tebessüm ettim (veya namaz dışındaydım)', nextId: 'bozulmaz-gulme' }
        ]
      },
      'bozulur-kahkaha': {
        id: 'bozulur-kahkaha',
        ruling: {
          title: 'Hem Namaz Hem Abdest Bozulur',
          verdict: 'Bâliğ kimsenin rükû ve secdeli namazda kahkaha ile gülmesi hem namazı hem abdesti bozar.',
          badge: 'Bozulur',
          explanation:
            'Bu hüküm Hanefî mezhebinin meşhur istihsan delillerindendir; konuyla ilgili mürsel/meşhur hadis kıyasın önüne geçirilmiştir.',
          source: 'el-Kudûrî · el-Hidâye, Bâbü Nevâkıdi’l-Vudû'
        }
      },
      'bozulmaz-gulme': {
        id: 'bozulmaz-gulme',
        ruling: {
          title: 'Abdest Bozulmaz',
          verdict: 'Namaz dışında kahkaha veya namazda sessiz tebessüm abdesti bozmaz.',
          badge: 'Bozulmaz',
          explanation: 'Namazda sadece kendisinin duyacağı kadar gülme (dahik) namazı bozar ama abdesti bozmaz; tebessüm ise ne namazı ne abdesti bozar.',
          source: 'Nûru’l-Îzâh'
        }
      }
    }
  },
  {
    id: 'oruc-keffaret',
    title: 'Oruç Bozuldu mu? Kaza mı, Keffâret mi?',
    category: 'Savm · Oruç',
    summary: 'Unutarak yeme, kasten bozma, tedavi/ilaç ve kusma hâllerinde Hanefî oruç hükmünü öğrenin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Oruçluyken gerçekleşen durum hangisidir?',
        options: [
          { label: 'Oruçlu olduğumu tamamen unutarak yedim / içtim', nextId: 'unutma' },
          { label: 'Ramazan orucunu bile bile, özürsüz yeme/içme ile bozdum', nextId: 'keffaret' },
          { label: 'Hata ile boğazıma su kaçtı veya akşam oldu sanıp erken açtım', nextId: 'kaza' },
          { label: 'Kendiliğinden kustum (ağız dolusu bile olsa)', nextId: 'kusma' }
        ]
      },
      unutma: {
        id: 'unutma',
        ruling: {
          title: 'Oruç Bozulmaz — Devam Edilir',
          verdict: 'Unutarak yiyip içmek orucu bozmaz; hatırlandığı an ağız temizlenip oruca devam edilir.',
          badge: 'Bozulmaz',
          explanation:
            'Hz. Peygamber (s.a.v.) “Kim oruçlu olduğunu unutarak yer veya içerse orucunu tamamlasın; şüphesiz onu Allah yedirip içirmiştir” (Buhârî, Savm 26) buyurmuştur.',
          source: 'el-Kudûrî, Kitâbü’s-Savm · Nûru’l-Îzâh'
        }
      },
      keffaret: {
        id: 'keffaret',
        ruling: {
          title: 'Hem Kaza Hem Keffâret Gerekir',
          verdict: '1 gün kaza + kesintisiz 60 gün (2 kamerî ay) keffâret orucu veya gücü yetmiyorsa 60 fakiri doyurma gerekir.',
          badge: 'Vâcip',
          explanation:
            'Hanefî mezhebine göre niyetli bir Ramazan orucunu meşrû mazeret olmaksızın besleyici/keyif verici bir şey yiyip içerek veya cinsel ilişkiyle kasten bozmak hem kazayı hem keffâreti gerektirir.',
          source: 'el-Hidâye · el-İhtiyâr, Kitâbü’s-Savm'
        }
      },
      kaza: {
        id: 'kaza',
        ruling: {
          title: 'Sadece Kaza Gerekir (Keffâret Yoktur)',
          verdict: 'O günün orucu bozulmuştur; Ramazan’dan sonra gününe gün 1 gün kaza edilir.',
          badge: 'Farz',
          explanation:
            'Abdest alırken hata ile boğaza su kaçması, imsak çıktığı hâlde çıkmadı sanarak yeme veya güneş battı zannıyla erken iftar etme hâllerinde kasıt bulunmadığı için keffâret düşer, sadece kaza gerekir.',
          source: 'el-Mültekâ · Nûru’l-Îzâh, Kitâbü’s-Savm'
        }
      },
      kusma: {
        id: 'kusma',
        ruling: {
          title: 'Kendiliğinden Kusmak Orucu Bozmaz',
          verdict: 'İrade dışı gelen kusma miktarı ne olursa olsun orucu bozmaz; ancak kişi kendi zorlamasıyla ağız dolusu kusarsa kaza gerekir.',
          badge: 'Bozulmaz',
          explanation:
            'Hanefî mezhebinde istem dışı kusma oruca zarar vermez; kendi isteğiyle (parmak atarak vb.) ağız dolusu kusma hâlinde ise sadece kaza vâcip olur.',
          source: 'el-Kudûrî · Reddü’l-Muhtâr'
        }
      }
    }
  },
  {
    id: 'hac-ihram',
    title: 'İhram Yasakları (Dem mi, Sadaka mı?)',
    category: 'Hac · İhram',
    summary: 'Hac ve umrede ihramlıyken işlenen yasakların Hanefî mezhebindeki cezasını tespit edin.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'İhramlıyken gerçekleşen yasak hangisine giriyor?',
        options: [
          { label: 'Dikişli elbise giyme veya koku sürünme (tam bir gün/gece veya büyük uzva)', nextId: 'dem' },
          { label: 'Bir saatten az dikişli elbise veya tek tırnak kesme / az koku', nextId: 'sadaka' },
          { label: 'Kokusuz sabun kullanma, şemsiye tutma, kemer/saat takma', nextId: 'caiz' }
        ]
      },
      dem: {
        id: 'dem',
        ruling: {
          title: 'Dem (Koyun/Keçi Kurbanı) Gerekir',
          verdict: 'Harem bölgesinde kesilmek üzere 1 koyun veya keçi (dem) cezası gerekir.',
          badge: 'Vâcip',
          explanation:
            'Hanefî mezhebine göre büyük bir uzvun tamamına koku sürmek, bir gündüz veya bir gece boyunca dikişli giysi giymek ya da başı/yüzü örtmek (mazeretsiz) tam bir cinayet sayılır ve dem gerektirir.',
          source: 'el-Kudûrî · el-Hidâye, Bâbü’l-Cinâyât'
        }
      },
      sadaka: {
        id: 'sadaka',
        ruling: {
          title: 'Fıtır Sadakası Miktarı Sadaka Gerekir',
          verdict: 'Tam bir güne ulaşmayan kısa süreli ihlâlde veya tek bir tırnak kesmede 1 fıtır sadakası (fitre) verilir.',
          badge: 'Vâcip',
          explanation:
            'İhram yasağı kısa süreli veya kısmî kaldığında Hanefî mezhebinde dem yerine fıtır sadakası miktarı tasadduk kâfidir.',
          source: 'el-İhtiyâr · el-Mültekâ, Kitâbü’l-Hac'
        }
      },
      caiz: {
        id: 'caiz',
        ruling: {
          title: 'İhram Yasağı Değildir (Câizdir)',
          verdict: 'Herhangi bir ceza (dem veya sadaka) gerekmez.',
          badge: 'Câiz',
          explanation:
            'Kokusuz sabunla yıkanmak, başa değmeden şemsiye kullanmak, para kemeri veya saat takmak ihrama zarar vermez.',
          source: 'Nûru’l-Îzâh · Reddü’l-Muhtâr'
        }
      }
    }
  },
  {
    id: 'namaz-bozan',
    title: 'Namazı Bozan / Bozmayan Hâller',
    category: 'Salât · Müfsidât',
    summary: 'Namaz içinde konuşma, hareket (amel-i kesîr), kıbleden dönme ve okuma hatası ölçüleri.',
    startId: 'start',
    nodes: {
      start: {
        id: 'start',
        question: 'Namaz içinde karşılaştığınız durum nedir?',
        options: [
          { label: 'Unutarak veya bilerek dünyevî bir söz söyledim', nextId: 'konusma' },
          { label: 'Namazda hareket ettim (telefon kapatma, kaşınma, elbise düzeltme)', nextId: 'hareket' },
          { label: 'Göğsüm kıbleden tamamen döndü', nextId: 'kible' }
        ]
      },
      konusma: {
        id: 'konusma',
        ruling: {
          title: 'Namaz Bozulur',
          verdict: 'Hanefî mezhebinde namaz içinde unutarak dahi olsa insan kelâmı konuşmak namazı bozar.',
          badge: 'Bozulur',
          explanation:
            'İster kasten ister unutarak söylensin, namaz dışı konuşma veya birinin selamını sözle almak namazı ifsâd eder ve namaz yeniden kılınır.',
          source: 'el-Kudûrî · Nûru’l-Îzâh, Bâbü Mâ Yufsidü’s-Salât'
        }
      },
      hareket: {
        id: 'hareket',
        question: 'Hareket dışarıdan bakan birinin sizi namazda değilmiş gibi göreceği kadar yoğun muydu (Amel-i Kesîr)?',
        options: [
          { label: 'Evet, iki elle veya peş peşe 3+ kez yoğun hareket ettim', nextId: 'hareket-kesir' },
          { label: 'Hayır, tek elle tek/iki küçük hareketle (ör. telefonu sessize aldım)', nextId: 'hareket-kalil' }
        ]
      },
      'hareket-kesir': {
        id: 'hareket-kesir',
        ruling: {
          title: 'Amel-i Kesîr Sebebiyle Namaz Bozulur',
          verdict: 'Dışarıdan bakanın namazda olmadığınızı zannedeceği yoğun hareket namazı bozar.',
          badge: 'Bozulur',
          explanation:
            'Hanefî fakihlerinin fetvaya esas ölçüsüne göre, uzaktan bakan bir kimsenin o kişiyi namaz kılmıyor sanacağı derecedeki hareket (amel-i kesîr) namazı geçersiz kılar.',
          source: 'el-Hidâye · Reddü’l-Muhtâr'
        }
      },
      'hareket-kalil': {
        id: 'hareket-kalil',
        ruling: {
          title: 'Namaz Bozulmaz (Amel-i Kalîl)',
          verdict: 'Tek elle yapılan kısa ve zarurî bir hareket (ör. çalan telefonu kapatmak) namazı bozmaz.',
          badge: 'Bozulmaz',
          explanation:
            'Az hareket (amel-i kalîl) namazın sıhhatine mâni değildir; ancak gereksiz yere yapmak tenzîhen mekruhtur.',
          source: 'Nûru’l-Îzâh · el-İhtiyâr'
        }
      },
      kible: {
        id: 'kible',
        ruling: {
          title: 'Göğüs Kıbleden Dönerse Namaz Bozulur',
          verdict: 'Mazeretsiz olarak göğsün kıble yönünden 45°’den fazla sapması namazı bozar; sadece başı çevirmek mekruh olup namazı bozmaz.',
          badge: 'Bozulur',
          explanation:
            'İstikbâl-i kıble namazın devam şartlarındandır; göğsü kıbleden ayırmak namazı ifsâd eder.',
          source: 'el-Kudûrî · el-Mültekâ'
        }
      }
    }
  }
]
