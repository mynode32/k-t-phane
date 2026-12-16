import type { SahabeProfile } from './sahabeTypes'

const CLASSICAL_CORE = [
  'İbn Hacer, el-İsâbe',
  'İbnü’l-Esîr, Üsdü’l-Gâbe',
  'Zehebî, Siyeru A‘lâmi’n-Nübelâ',
  'İbn Sa‘d, et-Tabakâtü’l-Kübrâ'
]

export const SAHABE_PART_8: SahabeProfile[] = [
  {
    id: 'ukbe-bin-amir',
    name: 'Hz. Ukbe b. Âmir el-Cühenî',
    nameAr: 'عقبة بن عامر الجهني',
    epithet: 'Mısır Valisi · Kurrâ, Fakih, Şair ve Okçuluk Üstadı',
    category: 'ilim',
    tags: ['Kur’an Kıraati', 'Mısır Valisi', 'Okçuluk', 'Fıkıh & Ferâiz', 'Suffe', 'Rodos Seferi'],
    lifespan: 'M. 600 – H. 58 / M. 678 (Kahire)',
    conversion: 'H. 1 (Resûlullah’ın Medine’ye hicretinin ilk günlerinde)',
    tribe: 'Cüheyne kabilesi (Ebû Hammâd Ukbe b. Âmir b. Abs el-Cühenî)',
    oneLiner: 'Medine’de koyunlarını bırakıp Resûlullah’a (s.a.v.) koşarak Suffe’ye katılan, Muavvizeteyn sûrelerinin nüzulüne şahitlik eden, Şam ve Mısır fetihlerinin kahramanı ve Mısır valisi büyük âlim sahâbî.',
    quote: {
      text: 'Dilini tut, evin sana geniş gelsin (fitneden uzak dur) ve günahlarına ağla!',
      context: '“Kurtuluş nedir yâ Resûlallah?” sorusuna Peygamber Efendimiz’den (s.a.v.) aldığı meşhur nebevî tavsiye'
    },
    sections: {
      lifeAndIslam:
        'Cüheyne kabilesine mensup olan Hz. Ukbe b. Âmir, Resûlullah (s.a.v.) Medine’ye hicret ettiğinde şehir dışında koyunlarını güdüyordu. Peygamber’in geliş haberini alır almaz sürüsünü bırakıp huzura koştu; biat edip Müslüman oldu ve hemen Ehl-i Suffe arasına katılarak kendini ilme ve Resûlullah’ın (s.a.v.) hizmetine adadı. Seferlerde Peygamber Efendimiz’in (s.a.v.) binitinin yularını tutma şerefine sık sık nail olduğu için “Sâhibü’l-bagle” lakabıyla da anıldı.\n\nBir yolculuk sırasında Resûlullah’ın (s.a.v.) bineğinin terkisinde giderken Efendimiz (s.a.v.) kendisine daha önce benzeri görülmemiş iki sûre —Felak ve Nâs (Muavvizeteyn) sûrelerini— öğretti ve bunları her namazın ardından okumasını tavsiye etti. Uhud’dan itibaren bütün gazvelere katılarak hem ilimde hem de cihadda ön safta yer aldı.',
      historicalRole:
        'Hulefâ-yi Râşidîn döneminde Şam fetihlerine katıldı; Dımaşk’ın fethinin müjdesini Hz. Ömer’e Medine’ye bizzat ulaştıran elçi oldu. Ardından Amr b. Âs komutasındaki orduda Mısır’ın fethinde büyük yararlılıklar gösterdi ve Fustat’ta yerleşti.\n\nMuâviye döneminde Hicrî 44 yılında Mısır valiliğine tayin edildi ve üç yıl boyunca Mısır’ı adaletle yönetti. Ardından Akdeniz’deki deniz seferlerine katılarak Rodos üzerine düzenlenen donanma harekâtında komutanlık yaptı. Yaşlılığında bile okçuluk talimlerini aksatmaması, “Kuvvet ok atmaktır!” hadisini hayatına tatbik etmesinin en canlı delili oldu.',
      scholarlyLegacy:
        'Hz. Ukbe b. Âmir, Mısır ilim okulunun kurucu sahâbîlerindendir; Kur’an kıraati, fıkıh, ferâiz (miras hukuku), şiir ve hitabet alanlarında derin bilgiye sahipti. Kendi el yazısıyla kaleme aldığı özel bir Mushaf’ı asırlar boyunca Mısır’da muhafaza edildi. Çok güzel ve tesirli bir sesle Kur’an okur, tilaveti esnasında kendisi de dinleyenler de gözyaşlarına hâkim olamazdı.\n\nKendisinden **55 hadis** rivayet edilmiştir (7’si müttefekun aleyh, 7’si yalnız Buhârî’de, 19’u yalnız Müslim’de). Muavvizeteyn sûrelerinin fazileti, okçuluk ve askerî hazırlık, dilin korunması, komşuluk ve alışveriş hukukuna dair hadisleri İslam kaynaklarında temel referanstır. İbn Abbâs, Câbir b. Abdullah ve Ebû Ümâme gibi sahâbîlerin yanı sıra Mısırlı büyük tâbiîn âlimleri ondan rivayette bulundu.',
      characterAndLegacy:
        'İlim, ibadet ve cihad dengesini şahsında birleştiren müstesna bir mücahit âlimdi. Ölüm döşeğinde iken çocuklarına üç vasiyette bulundu: “Resûlullah’tan (s.a.v.) yalnız güvendiğiniz kimselerden hadis alın; borçlanmaktan sakının; şiirle uğraşıp kalbinizi Kur’an’dan alıkoymayın.”\n\nHicrî 58 yılında Kahire’de vefat etti ve Mukattam Dağı eteklerine defnedildi; kabri bugün Kahire’de ziyaret edilen meşhur sahâbî makamlarındandır.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'İslam’a Girişi ve Suffe Talebeliği', detail: 'Sürüsünü bırakıp Resûlullah’a (s.a.v.) koştu, biat edip Suffe’de ilim tahsiline başladı.' },
      { period: 'H. 3–9', title: 'Gazveler ve Muavvizeteyn Sûreleri', detail: 'Uhud’dan itibaren gazvelere katıldı; Resûlullah’tan (s.a.v.) bizzat Felak ve Nâs sûrelerini öğrendi.' },
      { period: 'H. 14–20', title: 'Şam Fetih Müjdecisi ve Mısır Fethi', detail: 'Dımaşk fethini Medine’ye müjdeledi; ardından Mısır’ın fethinde görev aldı.' },
      { period: 'H. 44–47', title: 'Mısır Valiliği ve Deniz Seferleri', detail: 'Mısır’ı yönetti ve Rodos deniz seferinde komutanlık yaptı.' },
      { period: 'H. 58 / M. 678', title: 'Kahire’de Vefatı', detail: 'Mısır ilim ve kıraat geleneğine derin izler bırakarak Mukattam eteklerine defnedildi.' }
    ],
    hadithSearchTerms: ['Ukbe b. Âmir', 'Ukbe bin Amir', 'عقبة بن عامر الجهني'],
    relatedIds: ['amr-bin-as', 'abdullah-bin-amr', 'muaviye-bin-ebi-sufyan', 'ebu-hureyre', 'omer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ukbe-b-amir'
  },
  {
    id: 'numan-bin-besir',
    name: 'Hz. Nu‘mân b. Beşîr',
    nameAr: 'النعمان بن بشير',
    epithet: 'Hicretten Sonra Ensar’da Doğan İlk Çocuk · Hatip, Kadı ve Kûfe-Humus Valisi',
    category: 'ilim',
    tags: ['Ensar’ın İlk Doğumu', 'Hadis', 'Helâl-Haram Hadisi', 'Kûfe Valisi', 'Hitabet & Şiir', 'Şam Kadısı'],
    lifespan: 'H. 2 / M. 623 – H. 65 / M. 684 (Humus)',
    conversion: 'Hicrî 2 yılında Medine’de Müslüman Ensar ailesinde doğdu',
    tribe: 'Ensar — Hazrec (Ebû Abdullah en-Nu‘mân b. Beşîr b. Sa‘d)',
    oneLiner: 'Hicretten on dört ay sonra Ensar’dan doğan ilk çocuk; “Helâl bellidir, haram bellidir” ve “Müminler bir bedenin uzuvları gibidir” gibi İslam’ın en temel hadislerini nakleden hatip, şair ve vali sahâbî.',
    quote: {
      text: 'Müminler birbirlerini sevmede, birbirlerine merhamet etmede ve şefkat göstermede tek bir beden gibidirler; bedenin bir uzvu rahatsızlandığında diğer uzuvları da uykusuzluk ve ateşle ona ortak olur.',
      context: 'İslam kardeşliğini en veciz şekilde tasvir eden ve Buhârî ile Müslim’de yer alan meşhur hadis rivayeti'
    },
    sections: {
      lifeAndIslam:
        'Babası Beşîr b. Sa‘d (İkinci Akabe ve Bedir gazisi) ile annesi Amre bint Revâha’nın (Abdullah b. Revâha’nın kız kardeşi) evladı olan Hz. Nu‘mân, Hicrî 2 yılının başlarında Medine’de doğdu ve hicretten sonra Ensar arasında dünyaya gelen ilk bebek oldu. Doğduğunda annesi onu Resûlullah’a (s.a.v.) götürdü; Peygamber Efendimiz (s.a.v.) hurma çiğneyip damağına sürerek (tahnîk) ona “Nu‘mân” adını verdi ve hayır dua etti.\n\nÇocukluk yıllarından itibaren Resûlullah’ın (s.a.v.) meclisinde yetişti. Babası Beşîr ona özel bir bağışta bulunup Resûlullah’ı (s.a.v.) şahit tutmak istediğinde, Efendimiz’in (s.a.v.) “Bütün çocuklarına aynısını verdin mi?” diye sorup “Allah’tan korkun ve çocuklarınız arasında adaletli davranın” buyurması, İslam aile hukukunda çocuklar arası eşitlik ilkesinin temel delili olarak Nu‘mân’ın şahsında tarihe geçti. Resûlullah (s.a.v.) vefat ettiğinde henüz sekiz-dokuz yaşlarında olmasına rağmen keskin zekâsı sayesinde işittiği hadisleri eksiksiz muhafaza etti.',
      historicalRole:
        'Hz. Osman’ın şehadetinin ardından yaşanan siyasi çalkantılarda Emevî tarafında yer aldı; Şam’a giderek Muâviye’nin yakın çevresinde bulundu. Güçlü hitabeti ve adil yönetimi sebebiyle önce Yemen, ardından **Dımaşk kadılığı**, **Kûfe valiliği** ve son olarak **Humus valiliği** görevlerine getirildi.\n\nKûfe valiliği sırasında (H. 59–60) Hz. Hüseyin’in elçisi Müslim b. Akîl’in Kûfe’ye gelmesi üzerine kan dökmekten ve sertlikten kaçınarak hikmetli, yumuşak bir tutum benimsedi; bu itidalli duruşu sebebiyle Yezîd tarafından görevden alınıp yerine Ubeydullah b. Ziyâd atandı. Yezîd’in vefatından sonra Humus’ta Abdullah b. Zübeyr’e biat etmesi üzerine Mercirâhit olayları sırasında Hicrî 65 yılında şehit edildi.',
      scholarlyLegacy:
        'Hz. Nu‘mân b. Beşîr’den **114 hadis** rivayet edilmiştir (5’i Buhârî ve Müslim’de müşterek, 1’i yalnız Buhârî’de, 4’ü yalnız Müslim’de). Sayıca mütevazı görünse de naklettiği hadisler İslam hukuk ve ahlâk sisteminin ana direklerindendir: “**Helâl bellidir, haram bellidir; ikisi arasında şüpheli şeyler vardır... Dikkat edin, bedende bir et parçası vardır, o salih olursa bütün beden salih olur; işte o kalptir**” hadisi, İmam Nevevî’nin *Kırk Hadis*’inde ve fıkıh usulünde İslam’ın dört temel esasından biri sayılmıştır.\n\nAyrıca toplumsal sorumluluğu anlatan **“Gemi Hadisi”**, duanın ibadet olduğunu bildiren hadis ve çocuklar arasında bağışta adalet hadisi hep onun kanalıyla ümmete ulaşmıştır. Şa‘bî, Sâlim b. Ebü’l-Ca‘d ve Simâk b. Harb gibi büyük Kûfeli tâbiîn âlimleri ondan hadis nakletti. Aynı zamanda fasih bir hatip ve güçlü bir şair olarak Arap edebiyat tarihinde seçkin bir yer edindi.',
      characterAndLegacy:
        'Cömertliği, belâgati, kan dökmekten sakınan merhametli idareciliği ve sade ahlâkıyla tanındı. Kûfe minberinde iken bile sık sık Resûlullah’ın (s.a.v.) kıtlık günlerinde karınlarını doyuracak adi hurma dahi bulamadıkları zamanları anlatarak halkı şükre ve dünya malına kapılmamaya davet ederdi.\n\nDayısı Abdullah b. Revâha’dan tevarüs eden şiir kabiliyetiyle İslam ahlâkını ve Ensar’ın faziletini terennüm etti. Hicrî 65 yılında altmış üç yaşlarında Humus yakınlarında şehit edilerek dünyadan ayrıldı.'
    },
    milestones: [
      { period: 'H. 2 / M. 623', title: 'Ensar’da Hicret Sonrası İlk Doğum', detail: 'Medine’de doğdu; bizzat Resûlullah (s.a.v.) tarafından tahnîk edilip hayır dua aldı.' },
      { period: 'H. 8–10', title: 'Bağışta Adalet ve Temel Hadislerin Hıfzı', detail: 'Çocuk yaşta olmasına rağmen helâl-haram ve adalet hadislerini doğrudan Resûlullah’tan (s.a.v.) belledi.' },
      { period: 'H. 53–59', title: 'Şam Kadılığı ve Kûfe Valiliği', detail: 'Yargı ve valilik görevlerinde bulundu; Kûfe’de kan dökülmesine karşı yumuşak siyaset izledi.' },
      { period: 'H. 64–65', title: 'Humus Valiliği ve Şehadeti', detail: 'Humus’ta valilik yaparken Mercirâhit karışıklıkları esnasında Hicrî 65 yılında şehit edildi.' }
    ],
    hadithSearchTerms: ['Nu‘mân b. Beşîr', 'Numan bin Besir', 'النعمان بن بشير'],
    relatedIds: ['abdullah-bin-revaha', 'muaviye-bin-ebi-sufyan', 'osman', 'sehl-bin-sad', 'cabir-bin-abdullah'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'numan-b-besir'
  },
  {
    id: 'salim-mevla-ebi-huzeyfe',
    name: 'Hz. Sâlim Mevlâ Ebî Huzeyfe',
    nameAr: 'سالم مولى أبي حذيفة',
    epithet: 'Kur’an’ın Dört Büyük Üstadından Biri · Muhâcirlerin İmamı ve Yemâme Şehidi',
    category: 'ilim',
    tags: ['Kur’an Hıfzı', 'Dört Kurrâ', 'Bedir', 'Yemâme Şehidi', 'Kuba İmamı', 'Mevâlî'],
    lifespan: 'M. 595 – H. 12 / M. 633 (Yemâme)',
    conversion: 'Mekke dönemi (ilk Müslümanlardan)',
    tribe: 'İstahr (İran) asıllı — Ebû Huzeyfe b. Utbe’nin âzatlısı ve evlatlığı',
    oneLiner: 'Resûlullah’ın (s.a.v.) “Kur’an’ı dört kişiden öğrenin” diye işaret ettiği seçkin kurrâdan biri; hicretten önce Kuba’da aralarında Hz. Ömer’in de bulunduğu muhacirlere imamlık eden ve Yemâme’de Kur’an’ı göğsünde koruyarak şehit düşen kahraman.',
    quote: {
      text: 'Eğer benim yüzümden düşman safları yarılıp Müslümanlara saldırırsa, ne kötü bir Kur’an hâmili (taşıyıcısı) olurum!',
      context: 'Yemâme Savaşı’nda her iki eli kesildiği hâlde sancağı göğsüne bastırırken söylediği ölümsüz söz'
    },
    sections: {
      lifeAndIslam:
        'Aslen İran’ın İstahr bölgesinden olan Hz. Sâlim, köle olarak Mekke’ye getirilmiş, Ensar’dan Süheyle bint Süheyl’in (Ebû Huzeyfe b. Utbe’nin eşi) mülkiyetindeyken Allah rızası için âzat edilmişti. Ebû Huzeyfe onu çok sevdiği için evlatlık edindi ve İslam’da evlatlığın öz baba adıyla çağrılması emri (Ahzâb 33/5) ininceye kadar “Sâlim b. Ebî Huzeyfe”, sonrasında ise “Sâlim Mevlâ Ebî Huzeyfe” adıyla tanındı.\n\nMekke’de erken dönemde Müslüman oldu ve kendini tamamen Kur’an-ı Kerîm’in hıfzına ve tilavetine adadı. Resûlullah’tan (s.a.v.) önce Medine’ye hicret eden ilk muhacir kafilesiyle Kuba’ya ulaştı; Kur’an’ı en iyi bilen kişi olduğu için aralarında Hz. Ömer, Ebû Seleme ve Âmir b. Rebîa gibi büyük sahâbîlerin bulunduğu cemaate imamlık yaptı. Bu olay, İslam’da üstünlüğün soy veya statüde değil takva ve Kur’an ilminde olduğunun en parlak göstergesiydi.',
      historicalRole:
        'Bedir, Uhud, Hendek ve sonraki bütün gazvelere efendisi ve kardeşi mesabesindeki Ebû Huzeyfe ile omuz omuza katıldı. Hicrî 8 yılında Mekke’nin fethi sonrasında Hâlid b. Velîd’in Benî Cezîme seriyyesinde yer aldı; yanlışlıkla esirlerin öldürülmesine karşı çıkarak İslam savaş hukukunun adaletini savundu.\n\nHz. Ebû Bekir’in hilafetinde yalancı peygamber Müseylimetülkezzâb’a karşı yapılan **Yemâme Savaşı**’nda (H. 12) muhacirlerin sancağını taşıdı. Çarpışmanın en şiddetli anında önce sağ eli kesildi, sancağı sol eline aldı; sol eli de kesilince kollarıyla sancağı boynuna ve göğsüne bastırarak Âl-i İmrân 146. âyetini okudu. Kısa süre sonra ağır yaralanıp şehit düştü; başını koyduğu yerde hemen yanında azatlısı olduğu Ebû Huzeyfe’nin de şehit bedeni bulunuyordu.',
      scholarlyLegacy:
        'Hz. Sâlim, Resûlullah’ın (s.a.v.) “**Kur’an’ı şu dört kişiden öğrenin: Abdullah b. Mes‘ûd, Sâlim Mevlâ Ebî Huzeyfe, Muâz b. Cebel ve Übey b. Ka‘b**” hadisiyle bizzat tezkiyesine mazhar olan dört büyük Kur’an üstadından biridir. İbn Sa‘d ve Zehebî gibi kaynaklar, onun Resûlullah (s.a.v.) hayattayken Kur’an’ı tamamen ezberleyip cem‘ eden sahâbîlerden olduğunu kaydeder.\n\nBir gece mescidde onun Kur’an tilavetini dinleyen Peygamber Efendimiz (s.a.v.) “Ümmetimin içinde Sâlim gibi kimseler yaratan Allah’a hamdolsun!” buyurarak kıraatindeki huşuyu ve güzelliği övdü. Hz. Ömer, vefat döşeğinde halife adayı düşünürken “**Eğer Ebû Huzeyfe’nin âzatlısı Sâlim hayatta olsaydı, şûrâya bile gerek kalmadan onu halife tayin ederdim; çünkü o Allah’ı çok severdi**” diyerek onun iman, ilim ve devlet dirayetindeki yüce makamını ebedîleştirdi.',
      characterAndLegacy:
        'Soy ve makam farklarını ortadan kaldıran İslam kardeşliğinin en nurânî timsallerindendir. Kölelikten gelip Kureyş’in en seçkin şahsiyetlerine imamlık yapması ve Hz. Ömer tarafından hilafete en layık isim olarak anılması, sahabe toplumunun liyakat ölçüsünü gösterir.\n\nYemâme’de aralarında onun da bulunduğu yetmişi aşkın kurrânın şehadeti, Kur’an-ı Kerîm’in ilk kez Mushaf hâlinde cem‘ edilmesinin doğrudan vesilesi oldu. Böylece Hz. Sâlim, hem hayatıyla hem şehadetiyle Kur’an’ın muhafazasına hizmet ederek tarihe geçti.'
    },
    milestones: [
      { period: 'M. 614', title: 'Mekke’de İmanı ve Âzat Edilmesi', detail: 'Erken dönemde Müslüman olup hürriyetine kavuştu ve kendini Kur’an hıfzına adadı.' },
      { period: 'H. 1 / M. 622', title: 'Kuba’da Muhacirlere İmamlık', detail: 'Kur’an’ı en iyi bilen kişi olarak Hz. Ömer dâhil ilk muhacirlere namaz kıldırdı.' },
      { period: 'H. 2–9', title: 'Bedir ve Gazveler · Dört Kurrâ Övgüsü', detail: 'Bedir’den itibaren tüm gazvelere katıldı; Resûlullah’ın (s.a.v.) Kur’an öğretimi için önerdiği dört kişiden biri oldu.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme’de Sancaktarlık ve Şehadet', detail: 'İki elini kaybetmesine rağmen sancağı bırakmayarak Ebû Huzeyfe ile yan yana şehit düştü.' }
    ],
    hadithSearchTerms: ['Sâlim Mevlâ Ebî Huzeyfe', 'Salim Mevla Ebi Huzeyfe', 'سالم مولى أبي حذيفة'],
    relatedIds: ['abdullah-bin-mesud', 'ubey-bin-kab', 'muaz-bin-cebel', 'omer', 'zeyd-bin-sabit'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'salim-mevla-ebi-huzeyfe'
  },
  {
    id: 'abdullah-bin-ummu-mektum',
    name: 'Hz. Abdullah b. Ümmü Mektûm',
    nameAr: 'عبد الله بن أم مكتوم',
    epithet: 'Resûlullah’ın Müezzini · Medine’ye On Üç Kez Vekil Bırakılan Âmâ Sahâbî',
    category: 'ilkler',
    tags: ['Müezzin', 'Abese Sûresi', 'İlk Muallim', 'Medine Vekili', 'Kadisiye', 'İlk Müslüman'],
    lifespan: 'M. 585 – H. 15 / M. 636 (Kadisiye)',
    conversion: 'Mekke dönemi (ilk Müslümanlardan, Hz. Hatice’nin dayıoğlu)',
    tribe: 'Kureyş — Benî Âmir b. Lüey (Amr veya Abdullah b. Kays)',
    oneLiner: 'Abese sûresinin nüzulüne vesile olan, Mus‘ab b. Umeyr ile birlikte Medine’ye gönderilen ilk Kur’an muallimi, Mescid-i Nebevî’nin Bilâl-i Habeşî ile birlikte müezzini ve Kadisiye’de sancağı taşıyan kahraman âmâ sahâbî.',
    quote: {
      text: 'Sancağı bana verin! Çünkü ben gözleri görmeyen biriyim, kaçamam; beni iki safın arasına yerleştirin!',
      context: 'Kadisiye Savaşı’nda görme engeline rağmen İslam sancağını talep ederken söylediği tarihî söz'
    },
    sections: {
      lifeAndIslam:
        'Asıl adı Amr (veya Abdullah) b. Kays olup annesi Âtike’nin lakabına nispetle “İbn Ümmü Mektûm” diye tanındı; Hz. Hatice’nin dayısının oğluydu. Doğuştan görme engelli (âmâ) olmasına rağmen İslam’ın en erken günlerinde Mekke’de iman etti ve yoğun işkencelere sabırla göğüs gerdi.\n\nBir gün Resûlullah (s.a.v.) Kureyş’in ileri gelenlerini İslam’a davet ederken İbn Ümmü Mektûm yanına gelip “Yâ Resûlallah, Allah’ın sana öğrettiğinden bana da öğret!” dedi; Efendimiz’in (s.a.v.) meclisteki daveti bölünmesin diye hafifçe yüzünü çevirmesi üzerine **Abese sûresinin ilk on âyeti** (80/1–10) nazil oldu. O günden sonra Resûlullah (s.a.v.) onu her gördüğünde hırkasını altına serer ve “Merhaba ey kendisi yüzünden Rabbimin beni uyardığı zat!” diyerek iltifat ederdi.',
      historicalRole:
        'Birinci Akabe Biatı’nın ardından Medine halkına Kur’an öğretmek üzere **Mus‘ab b. Umeyr** ile birlikte gönderilen ilk iki muallimden ve ilk muhacirlerden biri oldu. Hicretten sonra Mescid-i Nebevî’de Bilâl-i Habeşî ile birlikte Resûlullah’ın (s.a.v.) resmî müezzinliğini yaptı; Ramazan gecelerinde Bilâl ilk ezanı, İbn Ümmü Mektûm ise fecir doğduğunda sahuru bitiren ikinci ezanı okurdu.\n\nPeygamber Efendimiz (s.a.v.) gazvelere ve seferlere çıktığında **on üç defa** onu Medine’de kendi yerine vekil (emîr ve imam) bıraktı; bu uygulama, engelli bireylerin toplumsal ve idarî liderlikte en üst görevlere getirilebileceğinin nebevî kanıtı oldu. Cihad âyeti (Nisâ 4/95) indiğinde görme engeli sebebiyle üzülünce “özür sahipleri müstesna” (gayru üli’d-darar) ifadesi vahiyle indirildi. Buna rağmen Hz. Ömer dönemindeki **Kadisiye Savaşı**’na (H. 15) zırhını giyip katıldı ve İslam ordusunun siyah sancağını elinde tutarak savaşın sonuna kadar sebat etti.',
      scholarlyLegacy:
        'Medine’nin ilk Kur’an muallimi olarak Evs ve Hazrec’in pek çok mensubuna Kur’an-ı Kerîm’i öğretti. Mescid-i Nebevî’de beş vakit namazın ve Ramazan imsak vaktinin düzenlenmesinde ezan sünnetinin ilk uygulayıcısı oldu. Kendisinden cemaatle namazın önemi ve ezan ahkâmına dair rivayetler nakledilmiştir.\n\nÖzellikle evi mescide uzak olduğu ve rehberi bulunmadığı hâlde cemaate katılmak için ruhsat istediğinde Resûlullah’ın (s.a.v.) “Ezanı işitiyor musun? Öyleyse icabet et!” buyurması, fıkıh kitaplarında cemaatle namazın ehemmiyetine dair temel delillerden biri olarak yer almıştır.',
      characterAndLegacy:
        'Görme engelini hiçbir zaman bir mazeret veya pasiflik sebebi görmeyen, aksine ilim, ibadet, idarecilik ve cihadda zirveye ulaşan eşsiz bir azim abidesidir. Geceleri Mescid-i Nebevî’ye el yordamıyla yürüyüp cemaati kaçırmaması, sahabe arasında hayranlık uyandırırdı.\n\nKadisiye Savaşı’nda sancağı taşırken şehit düştüğü (bazı rivayetlere göre ise savaştan sonra Medine’ye dönüp orada vefat ettiği) nakledilir. Adı hem Kur’an-ı Kerîm’in Abese sûresinde hem de İslam medeniyetinin ezan ve liyakat tarihinde ebedîleşmiştir.'
    },
    milestones: [
      { period: 'M. 615', title: 'Abese Sûresinin Nüzulü', detail: 'İlim öğrenme iştiyakı sebebiyle Abese sûresinin ilk âyetlerine vesile oldu; Resûlullah’ın özel iltifatına mazhar oldu.' },
      { period: 'M. 621–622', title: 'Medine’nin İlk Kur’an Muallimi', detail: 'Mus‘ab b. Umeyr ile birlikte hicretten önce Medine’de Kur’an ve İslam öğreticiliği yaptı.' },
      { period: 'H. 1–10', title: 'Mescid-i Nebevî Müezzinliği ve 13 Kez Medine Vekilliği', detail: 'Bilâl-i Habeşî ile birlikte müezzinlik yaptı; gazvelerde on üç defa Medine’ye emîr vekili tayin edildi.' },
      { period: 'H. 15 / M. 636', title: 'Kadisiye’de Sancaktarlık', detail: 'Özürlü olmasına rağmen Kadisiye Savaşı’na katılıp İslam ordusunun sancağını taşıdı.' }
    ],
    hadithSearchTerms: ['İbn Ümmü Mektûm', 'Abdullah bin Ümmü Mektum', 'ابن أم مكتوم'],
    relatedIds: ['bilal-i-habesi', 'musab-bin-umeyr', 'sad-bin-ebi-vakkas', 'hatice', 'omer'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'ibn-ummu-mektum'
  },
  {
    id: 'hassan-bin-sabit',
    name: 'Hz. Hassân b. Sâbit',
    nameAr: 'حسان بن ثابت',
    epithet: 'Şâirü’n-Nebî · Resûlullah’ın ve İslam Davetinin Resmî Şairi',
    category: 'ilim',
    tags: ['Şâirü’n-Nebî', 'Edebiyat & Şiir', 'Ensar', 'Mescid Minberi', 'İslam Müdafaası', 'Cebrâil Duası'],
    lifespan: 'M. 563 – H. 54 / M. 674 (Medine)',
    conversion: 'H. 1 (Resûlullah’ın Medine’ye hicretiyle birlikte, ~60 yaşında)',
    tribe: 'Ensar — Hazrec, Benî Neccâr (Ebü’l-Velîd Hassân b. Sâbit el-Ensârî)',
    oneLiner: '“Resûlullah’ın şairi” unvanıyla ölümsüzleşen, Mescid-i Nebevî’de kendisi için kurulan özel minberden şiirleriyle İslam’ı ve Peygamber’i savunan, Efendimiz’in “Allah’ım onu Rûhulkudüs ile destekle!” duasına mazhar büyük Arap şairi.',
    quote: {
      text: 'Senden daha güzelini gözüm asla görmedi; senden daha mükemmelini hiçbir anne doğurmadı. Sen her türlü kusurdan berî yaratıldın; sanki dilediğin gibi yaratıldın.',
      context: 'Resûlullah’ın (s.a.v.) eşsiz şemâilini tasvir eden en meşhur na‘t beyitlerinden'
    },
    sections: {
      lifeAndIslam:
        'Hicretten yaklaşık altmış yıl önce Medine’de Hazrec’in Benî Neccâr kolunda doğan Hz. Hassân b. Sâbit, Cahiliye döneminde Gassânî ve Lahmî saraylarında büyük itibar gören, Arap yarımadasının en güçlü şairlerinden biriydi. Altmış yaşlarına geldiğinde İslam’la şereflendi; böylece ömrünün altmış yılını Cahiliye’de, altmış yılını da İslam’da geçiren “muhadram” şairlerin en meşhuru oldu.\n\nMekke müşrik şairlerinin Resûlullah’a (s.a.v.) ve Müslümanlara yönelik ağır hicivleri üzerine Peygamber Efendimiz (s.a.v.) Ensar’a hitaben “Silahlarıyla Allah’a ve Resûlü’ne yardım edenleri, dilleriyle de yardım etmekten alıkoyan nedir?” buyurunca Hassân hemen ayağa kalkıp “Ben hazırım yâ Resûlallah!” dedi. Efendimiz (s.a.v.), Kureyş’in soy bilgisini en iyi bilen Hz. Ebû Bekir’e gidip müşriklerin zayıf noktalarını öğrenmesini ve kendi nesebini incitmeden onları hicvetmesini emretti.',
      historicalRole:
        'Resûlullah (s.a.v.), Hassân b. Sâbit için Mescid-i Nebevî’nin içinde özel bir **minber** kurdurdu; Hassân bu minbere çıkıp müşrik şairlere cevap veriyor, İslam’ın izzetini ve gazvelerdeki zaferleri terennüm ediyordu. Peygamber Efendimiz (s.a.v.) onun şiirlerini dinlerken “**Allah’ım, onu Rûhulkudüs (Cebrâil) ile destekle!**” diye dua eder, “Hassân’ın şiirleri müşriklere ok yağmurundan daha şiddetli gelir” buyururdu.\n\nHicrî 9 yılında Medine’ye gelip şiir ve hitabet yarışmasıyla meydan okuyan Benî Temîm heyetinin şairini şiiriyle susturunca bütün heyet Müslüman oldu. Yaşlılığı ve tabiatının hassasiyeti sebebiyle fiilî savaşlara katılamasa da söz cephesinde İslam’ın en keskin kılıcı oldu. Resûlullah’ın (s.a.v.) vefatında kaleme aldığı mersiyeler, İslam edebiyatının ilk ve en dokunaklı na‘t ve mersiye şaheserleri arasında yer aldı.',
      scholarlyLegacy:
        'Hz. Hassân b. Sâbit, İslam edebiyatında **na‘t-ı şerif** ve **İslamî şiir** geleneğinin kurucusudur. *Dîvân*’ında yer alan kasideler yalnızca yüksek edebî değer taşımakla kalmaz, aynı zamanda Bedir, Uhud, Hendek, Mekke’nin Fethi ve Heyetler Yılı’na (Senetü’l-Vüfûd) dair birinci elden tarihî vesika niteliği taşır. İbn İshâk ve İbn Hişâm’ın *Sîre* eserleri onun şiirleriyle zenginleşmiştir.\n\nDil, belâgat ve Kur’an kelimelerinin eski Arapça bağlamını anlamada müfessirler ve dilciler sıkça onun beyitlerini delil (şâhid) olarak kullanmışlardır. Ayrıca doğrudan Resûlullah’tan (s.a.v.) birkaç hadis de rivayet etmiştir. Hz. Âişe, onun şerefini korur ve “Hassân’a dil uzatmayın, çünkü o Resûlullah’ı (s.a.v.) savunurdu” derdi.',
      characterAndLegacy:
        'Söz sanatındaki kudretini tamamen tevhid davasının ve Peygamber sevgisinin hizmetine vakfetmiş bir gönül ve kalem eridir. Hz. Osman’a büyük bir sadakatle bağlıydı; onun şehadetinin ardından derin üzüntü içinde mersiyeler yazdı.\n\nÖmrünün son yıllarında gözlerini kaybetti; buna rağmen hafızasındaki beyitler ve Resûlullah’a (s.a.v.) dair hâtıralarıyla Medine meclislerinin saygın çınarı oldu. Hicrî 54 (bazı kaynaklara göre 40 veya 50) yılında yüz yirmi yaşlarında Medine’de vefat etti.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'İslam’ı Kabulü ve Şâirü’n-Nebî Unvanı', detail: 'Altmış yaşında Müslüman olup şiir kudretini İslam davasının hizmetine adadı.' },
      { period: 'H. 2–8', title: 'Mescid-i Nebevî Minberi ve Cebrâil Duası', detail: 'Kendisi için kurulan minberden müşrik şairlere cevap verdi ve Resûlullah’ın (s.a.v.) özel duasına erdi.' },
      { period: 'H. 9 / M. 630', title: 'Benî Temîm Heyetine Karşı Şiir Zaferi', detail: 'Heyetler Yılı’nda Temîm şairini mağlup ederek kabilenin İslam’a girişine vesile oldu.' },
      { period: 'H. 11 / M. 632', title: 'Resûlullah’a (s.a.v.) Yazdığı Mersiyeler', detail: 'Peygamber Efendimiz’in vefatı üzerine İslam edebiyatının en meşhur mersiyelerini kaleme aldı.' },
      { period: 'H. 54 / M. 674', title: 'Medine’de Vefatı', detail: 'Yüz yirmi yıllık ömrünün ardından İslam şiirinin kurucusu olarak dünyadan ayrıldı.' }
    ],
    hadithSearchTerms: ['Hassân b. Sâbit', 'Hassan bin Sabit', 'حسان بن ثابت'],
    relatedIds: ['kab-bin-malik', 'abdullah-bin-revaha', 'sabit-bin-kays', 'ebu-bekir', 'aise'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'hassan-b-sabit'
  },
  {
    id: 'kab-bin-malik',
    name: 'Hz. Ka‘b b. Mâlik',
    nameAr: 'كعب بن مالك',
    epithet: 'İslam’ın Üç Büyük Şairinden Biri · Doğruluğu Kur’an’la Övülen Tebük Tövbekârı',
    category: 'ilim',
    tags: ['Akabe Biatı', 'Tebük & Tevbe Sûresi', 'Şair Sahâbî', 'Sıdk & Doğruluk', 'Ensar', 'Hadis'],
    lifespan: 'M. 598 – H. 50 / M. 670 (Medine)',
    conversion: 'İkinci Akabe Biatı (M. 622)',
    tribe: 'Ensar — Hazrec, Benî Seleme (Ebû Abdullah Ka‘b b. Mâlik el-Ensârî)',
    oneLiner: 'İkinci Akabe Biatı’na katılan, Hassân b. Sâbit ve Abdullah b. Revâha ile birlikte İslam’ın üç büyük şairinden biri olan ve Tebük Seferi sonrası yalan mazeret uydurmayıp dosdoğru itirafıyla Tevbe sûresi 118. âyetle affedilen büyük sahâbî.',
    quote: {
      text: 'Allah’a yemin ederim ki, İslam’a hidayet edildikten sonra Allah’ın bana lütfettiği en büyük nimet, o gün Resûlullah’a (s.a.v.) yalan söylemeyip dosdoğru konuşmam oldu!',
      context: 'Tebük Seferi’nden geri kalışını dürüstçe itiraf etmesi ve elli gün sonra tövbesinin kabulü üzerine söylediği meşhur söz'
    },
    sections: {
      lifeAndIslam:
        'Hazrec kabilesinin Benî Seleme kolundan olan Hz. Ka‘b b. Mâlik, hicretten önce İkinci Akabe Biatı’na katılarak Resûlullah’a (s.a.v.) biat eden yetmiş üç Ensar arasında yer aldı. Hicretin hemen ardından Peygamber Efendimiz (s.a.v.) onu Talha b. Ubeydullah ile (bir rivayete göre Zübeyr b. Avvâm ile) kardeş ilân etti.\n\nBedir Savaşı hariç —ki Bedir’e yalnızca kervan takibi niyetiyle çıkıldığı için katılamamıştı— Uhud, Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn dâhil bütün gazvelerde ön safta savaştı. Uhud Savaşı’nda Peygamber Efendimiz’in (s.a.v.) öldürüldüğü şayiası yayıldığında O’nu miğferinin altındaki gözlerinden ilk tanıyan ve “Ey Müslümanlar müjde! Resûlullah buradadır!” diye haykıran kahraman odur; bu savaşta Resûlullah (s.a.v.) ile zırhlarını değiştirip on yedi yerinden yaralandı.',
      historicalRole:
        'Hassân b. Sâbit ve Abdullah b. Revâha ile birlikte İslam davetini şiirle savunan üç büyük Ensar şairinden biriydi. Hassân müşriklerin soylarındaki kusurları hicvederken, Ka‘b b. Mâlik ise savaş meydanlarındaki cesaret, izzet ve Allah yolunda cihad ruhunu destansı beyitlerle işlerdi. Şairleri eleştiren Şuarâ sûresi 224. âyeti indiğinde telaşla Resûlullah’a (s.a.v.) koşmuş, hemen ardından iman edip salih amel işleyen şairleri istisna eden 227. âyetin inmesiyle büyük sevinç yaşamıştır.\n\nHayatının en unutulmaz imtihanı Hicrî 9 yılındaki **Tebük Seferi** oldu. Maddi imkânı ve sağlığı yerinde olduğu hâlde hazırlığını erteleye erteleye ordudan geri kaldı. Sefer dönüşünde seksen kadar münafık uydurma mazeretlerle yeminler ederken, Ka‘b b. Mâlik hiçbir yalana sığınmadan “Yâ Resûlallah, hiçbir mazeretim yoktu” diyerek gerçeği söyledi. Kendisi gibi doğruyu söyleyen Mürâre b. Rebî‘ ve Hilâl b. Ümeyye ile birlikte elli gün süren ağır bir toplumsal boykot (tecrit) imtihanından geçti; Gassân kralından gelen iltica teklifini bile ateşe atıp reddetti. Nihayet **Tevbe sûresi 117–119. âyetler** nazil olarak tövbelerinin kabul edildiği müjdelendi ve ümmete “sadıklarla beraber olun!” emri verildi.',
      scholarlyLegacy:
        'Hz. Ka‘b b. Mâlik’ten **80 hadis** rivayet edilmiştir (3’ü Buhârî ve Müslim’de müşterek, 1’i yalnız Buhârî’de, 2’si yalnız Müslim’de). Tövbe hadisesini kendi ağzından bütün psikolojik derinliğiyle anlattığı uzun rivayet, Sahîh-i Buhârî ve Müslim’in en edebî ve ibret verici metinlerinden biri kabul edilir; İslam ahlâkında **sıdk (doğruluk)** ve **tövbe-i nasûh** kavramlarının temel ders kitabıdır.\n\nOğulları Abdullah, Ubeydullah, Abdurrahman, Muhammed ve Ma‘bed ile Câbir b. Abdullah ve İbn Abbâs ondan hadis nakletmiştir. Şiirleri İslam tarihinin ilk dönem megâzî ve siyer kaynaklarında önemli yer tutar.',
      characterAndLegacy:
        'Tövbesinin kabul edildiği gün şükrünün bir nişanesi olarak bütün malını Allah yoluna sadaka vermek istemiş, Resûlullah (s.a.v.) “Malının bir kısmını kendine alıkoy, bu senin için daha hayırlıdır” buyurunca Hayber’deki payını muhafaza edip geri kalanını infak etmiştir. O günden vefatına kadar dilinden tek bir yalan çıkmaması için azami titizlik göstermiştir.\n\nHz. Osman’ın şehadetinden sonra fitneden uzak durmuş, ömrünün son yıllarında gözlerini kaybetmiştir. Hicrî 50 yılında yetmiş yedi yaşlarında Medine’de vefat etmiştir.'
    },
    milestones: [
      { period: 'M. 622', title: 'İkinci Akabe Biatı', detail: 'Medine’den gelip Resûlullah’a (s.a.v.) biat eden yetmiş üç seçkin Ensar arasında yer aldı.' },
      { period: 'H. 3 / M. 625', title: 'Uhud’da Resûlullah’ı İlk Tanıyan Kahraman', detail: 'Peygamber’in hayatta olduğunu orduya müjdeledi ve on yedi yara alarak savaştı.' },
      { period: 'H. 9 / M. 630', title: 'Tebük İmtihanı ve Tevbe Sûresi 118. Âyet', detail: 'Yalan mazeret uydurmayıp doğruyu söyledi; elli günlük imtihanın ardından Kur’an âyetiyle affedildi.' },
      { period: 'H. 50 / M. 670', title: 'Medine’de Vefatı', detail: 'Doğruluk, tövbe ve İslamî şiir mirasıyla yetmiş yedi yaşında dünyadan ayrıldı.' }
    ],
    hadithSearchTerms: ['Ka‘b b. Mâlik', 'Kab bin Malik', 'كعب بن مالك'],
    relatedIds: ['hassan-bin-sabit', 'abdullah-bin-revaha', 'talha-bin-ubeydullah', 'cabir-bin-abdullah', 'osman'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'kab-b-malik'
  },
  {
    id: 'abdullah-bin-revaha',
    name: 'Hz. Abdullah b. Revâha',
    nameAr: 'عبد الله بن رواحة',
    epithet: 'Mûte’nin Üçüncü Komutanı ve Şehidi · İslam Şairi ve Akabe Nakîbi',
    category: 'komutan',
    tags: ['Mûte Şehidi', 'Akabe Nakîbi', 'Şair Sahâbî', 'Bedir', 'Vahiy Kâtibi', 'Ensar'],
    lifespan: 'M. 582 – H. 8 / M. 629 (Mûte / Ürdün)',
    conversion: 'İkinci Akabe Biatı (M. 622 — on iki nakîbden biri)',
    tribe: 'Ensar — Hazrec, Benî Hâris (Ebû Muhammed Abdullah b. Revâha)',
    oneLiner: 'İkinci Akabe’nin on iki nakîbinden biri, Resûlullah’ın (s.a.v.) üç büyük şairinden ve kâtiplerinden, Hayber gelirlerini adaletle takdir eden emin sahâbî ve Mûte Savaşı’nın üçüncü komutanı olarak şehadete yürüyen büyük kahraman.',
    quote: {
      text: 'Ey nefsim! Yemin ederim ki mutlaka ineceksin; ister gönüllü ol, ister gönülsüz! Neden cennete girmekten çekiniyorsun?',
      context: 'Mûte Savaşı’nda Zeyd ve Ca‘fer’in şehadetinden sonra sancağı devralıp şehadete yürürken okuduğu meşhur recez'
    },
    sections: {
      lifeAndIslam:
        'Hazrec kabilesinin Benî Hâris kolundan olan Hz. Abdullah b. Revâha, İslam öncesinde Medine’de okuryazar az sayıdaki kişiden biri ve güçlü bir şairdi. İkinci Akabe Biatı’na katılarak Hazrec’i temsil eden on iki nakîbden (temsilciden) biri seçildi. İslam’a girdikten sonra dostu Ebü’d-Derdâ’nın evindeki putu kırıp onun da hidayetine vesile oldu.\n\nBedir, Uhud, Hendek, Hudeybiye ve Hayber gazvelerinin tamamına katıldı; Bedir zaferinin müjdesini Medine’nin yukarı mahallelerine ulaştıran müjdeci olarak görevlendirildi. Resûlullah’ın (s.a.v.) vahiy ve mektup kâtipliğini yaptı. Hicrî 7 yılında kaza umresi için Mekke’ye girilirken Resûlullah’ın (s.a.v.) devesi Kusvâ’nın yularını tutarak “Açılın ey kâfir çocukları yolundan!” diye başlayan iman dolu recezini okudu; Hz. Ömer Harem’de şiir okunmasına müdahale edince Efendimiz (s.a.v.) “Bırak onu ey Ömer! Onun sözleri müşriklere ok yağmurundan daha tesirlidir” buyurdu.',
      historicalRole:
        'Hayber’in fethinden sonra arazinin ürününü yarı yarıya paylaştırmak üzere Resûlullah (s.a.v.) tarafından güvenilir uzman (hâris) tayin edildi. Hayber Yahudileri lehlerine karar vermesi için mücevher toplayıp rüşvet teklif edince, “Sizin bana sunduğunuz bu şey haramdır, biz haram yemeyiz! Sizi sevmemem, size adaletsizlik yapmama asla sebep olmaz!” diyerek İslam adaletinin zirvesini sergiledi; Yahudiler bile “İşte gökler ve yer bu adaletle ayakta duruyor!” demek zorunda kaldılar.\n\nHicrî 8 yılının Cemâziyelevvel ayında Bizans’a karşı gönderilen **Mûte Seferi**’nde Resûlullah (s.a.v.) üçüncü komutan olarak onu belirledi: “Zeyd şehit olursa Ca‘fer, Ca‘fer şehit olursa Abdullah b. Revâha sancağı alsın!” Ordu Maân’da yüz bini aşan Bizans-Gassânî ordusunu görünce tereddüt yaşandığında, Abdullah b. Revâha tarihî bir hitabe yaparak “Ey insanlar! Biz düşmanla sayı ve güçle değil, Allah’ın bizi şereflendirdiği şu din ile savaşırız. Önümüzde iki güzellikten biri var: Ya zafer ya şehadet!” diyerek ordunun maneviyatını şahlandırdı. Zeyd b. Hârise ve Ca‘fer b. Ebî Tâlib’in şehadetinden sonra sancağı devralıp kahramanca çarpıştı ve şehit düştü.',
      scholarlyLegacy:
        'Resûlullah’ın (s.a.v.) “**Kardeşiniz Abdullah b. Revâha asla boş ve çirkin söz söylemez**” övgüsüne mazhar olan büyük bir İslam şairiydi. Şiirlerinde tevhidi, ahiret bilincini, iman kardeşliğini ve şehadet arzusunu işledi. Karşılaştığı dostlarına “Gel, bir saat iman edelim (Allah’ı zikredip ahireti tefekkür edelim)!” demesi, sahabenin iman tazeleme kültürünün sembolü hâline geldi.\n\nKur’an’da şairlerin kınandığı Şuarâ 224. âyeti indiğinde derin üzüntü duymuş, hemen ardından iman edip salih amel işleyen şairleri öven 227. âyetin nüzulüyle teselli bulmuştur. Kendisinden az sayıda hadis rivayet edilmiş, ayrıca Hayber’deki adalet uygulaması fıkıh kitaplarında müsâkât ve tarafsızlık hükmünün emsali sayılmıştır.',
      characterAndLegacy:
        'Derin bir Allah korkusu ve zühd sahibiydi. Meryem sûresi 71. âyetini (“Sizden oraya uğramayacak hiç kimse yoktur”) okuduğunda gözyaşlarına boğulur, “Sırat’tan geçip geçemeyeceğimi bilemiyorum” diye ağlardı. Seferlere en önce çıkıp en son dönen, gece namazlarını ve Kur’an tilavetini aksatmayan ihlâslı bir mücahitti.\n\nMûte’de şehit düştüğü an Medine’de Mescid-i Nebevî minberinde bulunan Resûlullah (s.a.v.), gözlerinden yaşlar akarak Zeyd, Ca‘fer ve Abdullah b. Revâha’nın şehadetini ashabına anbean haber verdi ve onların cennette altın tahtlar üzerinde yükseltildiklerini müjdeledi. Kabri bugün Ürdün’ün Kerak bölgesindeki Mûte’de, Zeyd ve Ca‘fer ile aynı külliyede yer almaktadır.'
    },
    milestones: [
      { period: 'M. 622', title: 'İkinci Akabe Biatı ve Nakîblik', detail: 'Hazrec kabilesinin temsilcisi (nakîb) olarak Resûlullah’a (s.a.v.) biat etti.' },
      { period: 'H. 2 / M. 624', title: 'Bedir Zaferi Müjdecisi', detail: 'Bedir’de savaştı ve zafer haberini Medine’ye ulaştırdı.' },
      { period: 'H. 7 / M. 628', title: 'Hayber Adaleti ve Kaza Umresi', detail: 'Hayber’de rüşveti reddedip adaletle taksimat yaptı; Kaza Umresi’nde Mekke’ye şiirle girdi.' },
      { period: 'H. 8 / M. 629', title: 'Mûte Komutanlığı ve Şehadeti', detail: 'Üçüncü komutan olarak sancağı devraldı ve Bizans ordusuna karşı kahramanca şehit düştü.' }
    ],
    hadithSearchTerms: ['Abdullah b. Revâha', 'Abdullah bin Revaha', 'عبد الله بن رواحة'],
    relatedIds: ['zeyd-bin-harise', 'cafer-bin-ebi-talib', 'ebud-derda', 'hassan-bin-sabit', 'kab-bin-malik'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'abdullah-b-revaha'
  },
  {
    id: 'sabit-bin-kays',
    name: 'Hz. Sâbit b. Kays',
    nameAr: 'ثابت بن قيس بن شماس',
    epithet: 'Hatîbü’n-Nebî · Resûlullah’ın Hatibi, Cennetle Müjdelenen ve Yemâme Şehidi',
    category: 'ilkler',
    tags: ['Hatîbü’n-Nebî', 'Cennet Müjdesi', 'Hucurât Sûresi', 'Yemâme Şehidi', 'Ensar', 'Hitabet'],
    lifespan: 'M. 585 – H. 12 / M. 633 (Yemâme)',
    conversion: 'Hicret öncesi (Mus‘ab b. Umeyr’in davetiyle Medine’de)',
    tribe: 'Ensar — Hazrec, Benî Hâris (Ebû Muhammed Sâbit b. Kays b. Şemmâs)',
    oneLiner: 'Gür sesi ve üstün belâgatiyle “Resûlullah’ın ve Ensar’ın hatibi” unvanını alan, Hucurât sûresi indiğinde duyduğu haşyet üzerine bizzat Peygamber Efendimiz (s.a.v.) tarafından cennetle müjdelenen ve Yemâme’de şehit düşen kahraman sahâbî.',
    quote: {
      text: 'Ey Müslümanlar! Biz Resûlullah (s.a.v.) ile birlikte böyle mi savaşırdık?! Allah’ım, şu müşriklerin taptıklarından ve şu geri çekilenlerin yaptığından sana sığınırım!',
      context: 'Yemâme Savaşı’nda saflar sarsıldığında ayaklarını toprağa gömüp kefenlenerek şehadete yürürken haykırdığı söz'
    },
    sections: {
      lifeAndIslam:
        'Hazrec’in Benî Hâris kolundan olan Hz. Sâbit b. Kays, hicretten önce Medine’de Müslüman oldu ve Resûlullah’ın (s.a.v.) hicretinin ardından güçlü sesi, etkileyici belâgati ve vakur hitabetiyle **“Hatîbü’n-Nebî”** (Peygamber’in hatibi) ve **“Hatîbü’l-Ensâr”** unvanlarını kazandı. Uhud’dan başlayarak Hendek, Hudeybiye, Hayber, Mekke Fethi ve Huneyn dâhil bütün gazvelerde yer aldı.\n\nTabiatı gereği sesi çok gür olduğu için, Hucurât sûresi 2. âyeti (“Ey iman edenler! Seslerinizi Peygamber’in sesinin üstüne yükseltmeyin... yoksa farkında olmadan amelleriniz boşa gider”) nazil olunca derin bir korkuya kapıldı. “Benim sesim Resûlullah’ın sesinden yüksekti, demek ki amellerim boşa gitti ve cehennemlik oldum!” diyerek evine kapandı ve günlerce ağladı. Resûlullah (s.a.v.) onu mescidde göremeyince Sa‘d b. Muâz’ı (veya başka bir sahâbîyi) gönderip durumunu sordu; meseleyi öğrenince “**Ona gidin ve deyin ki: Sen cehennemlik değilsin; aksine sen cennet ehlindensin! Övgüyle yaşayacak, şehit olarak ölecek ve cennete gireceksin!**” müjdesini verdi. O günden sonra sahâbîler ona “yeryüzünde yürüyen cennetlik” nazarıyla baktılar.',
      historicalRole:
        'Hicrî 9 yılındaki **Heyetler Yılı**’nda (Senetü’l-Vüfûd) Medine’ye gelen Arap kabile heyetlerine karşı İslam’ı temsil eden resmî sözcü oldu. Özellikle Benî Temîm heyeti meşhur hatipleri Utârid b. Hâcib ile övünerek meydan okuduğunda, Resûlullah’ın (s.a.v.) işaretiyle ayağa kalkıp İslam’ın tevhid, adalet ve üstünlük ilkelerini öyle bir belâgatle anlattı ki, Temîm heyeti “Vallahi bunların hatibi bizim hatibimizden üstün!” diyerek Müslüman oldu.\n\nHz. Ebû Bekir’in hilafetinde patlak veren Ridde harplerinde **Yemâme Savaşı**’na (H. 12) Ensar’ın sancaktarı olarak katıldı. Savaşın ilk safhasında Müseylime’nin ordusu karşısında bazı saflar bozulup geri çekilince, Sâbit b. Kays kefenini giyip güzel koku süründü, dizlerine kadar toprağa çukur kazıp ayaklarını oraya sabitledi ve “Hiçbir yere kaçmam!” diyerek Ensar’ın sancağını dalgalandırdı. Onun ve Sâlim Mevlâ Ebî Huzeyfe’nin bu destansı direnişi ordunun toparlanıp zaferi kazanmasını sağladı; Sâbit ise tam da Resûlullah’ın (s.a.v.) yıllar önce haber verdiği gibi şehit düştü.',
      scholarlyLegacy:
        'İslam aile hukukunda **muhâlea (hul‘)** yani kadının mehrini iade ederek evliliği sona erdirme hakkının ilk tarihî ve fıkhî uygulaması bizzat Hz. Sâbit b. Kays ve eşi Cemîle bint Abdullah arasında gerçekleşmiştir. Eşi, Sâbit’in dininde ve ahlâkında hiçbir kusur bulunmadığını ancak gönlünün ısınamadığını söyleyince Resûlullah (s.a.v.) Sâbit’e mehir olarak verdiği bahçeyi geri alıp onu boşamasını emretmiş; bu hüküm fıkıhta hul‘ müessesesinin temel delili olmuştur.\n\nAyrıca Hucurât sûresi 2. âyeti ile Lokmân sûresi 18. âyetinin (“Allah kendini beğenip övünenleri sevmez”) nüzul sebeplerinde onun hassas gönlüne dair rivayetler tefsir kitaplarının en canlı örnekleridir. İslam hitabet geleneğinin de ilk kurucu temsilcisidir.',
      characterAndLegacy:
        'Kur’an âyetleri karşısındaki sarsıcı haşyeti, samimiyeti ve nefis muhasebesiyle sahabe ahlâkının zirve şahsiyetlerindendir. Güzel giyinmeyi sevdiği için kibir korkusuna kapılıp Resûlullah’a (s.a.v.) danıştığında, Efendimiz (s.a.v.) “Allah güzeldir, güzelliği sever; kibir ise hakkı inkâr etmek ve insanları küçümsemektir” buyurarak hem onu teselli etmiş hem de ümmete kibrin gerçek tanımını öğretmiştir.\n\nYemâme’de şehit düştükten sonra zırhını alan bir askerin rüyasına girip zırhının yerini, borçlarının ödenmesini ve kölesinin âzat edilmesini vasiyet etmesi; Hz. Ebû Bekir’in de bu vasiyeti inceleyip yerine getirmesi klasik tabakât kaynaklarında “ölümünden sonra vasiyeti uygulanan tek kişi” olarak kaydedilir.'
    },
    milestones: [
      { period: 'H. 1 / M. 622', title: 'Hatîbü’n-Nebî Unvanı', detail: 'Üstün hitabeti ve gür sesiyle Resûlullah’ın (s.a.v.) ve Ensar’ın resmî hatibi oldu.' },
      { period: 'H. 9 / M. 630', title: 'Benî Temîm Hitabeti ve Cennet Müjdesi', detail: 'Heyetler Yılı’nda Temîm hatibini susturdu; Hucurât âyeti sonrası bizzat Resûlullah (s.a.v.) tarafından cennetle müjdelendi.' },
      { period: 'H. 9–10', title: 'Muhâlea (Hul‘) Hükmünün İlk Uygulaması', detail: 'İslam aile hukukunda kadının boşanma talebine dair ilk fıkhî emsale vesile oldu.' },
      { period: 'H. 12 / M. 633', title: 'Yemâme’de Destansı Şehadet', detail: 'Ensar sancağını elinde tutup ayaklarını toprağa gömerek çarpıştı ve şehit düştü.' }
    ],
    hadithSearchTerms: ['Sâbit b. Kays', 'Sabit bin Kays', 'ثابت بن قيس'],
    relatedIds: ['hassan-bin-sabit', 'salim-mevla-ebi-huzeyfe', 'ebu-bekir', 'halid-bin-velid', 'enes-bin-malik'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'sabit-b-kays'
  },
  {
    id: 'mugire-bin-sube',
    name: 'Hz. Mugîre b. Şu‘be',
    nameAr: 'المغيرة بن شعبة',
    epithet: 'Arapların Dört Büyük Dâhisinden Biri · Basra ve Kûfe Valisi, Diplomat Komutan',
    category: 'komutan',
    tags: ['Arap Dâhileri', 'Kûfe Valisi', 'Basra Valisi', 'Kadisiye Elçisi', 'Hudeybiye', 'Sakîf'],
    lifespan: 'M. 600 – H. 50 / M. 670 (Kûfe)',
    conversion: 'H. 5 (Hendek yılı, Medine’ye gelerek Müslüman oldu)',
    tribe: 'Sakîf kabilesi — Tâif (Ebû İsa el-Mugîre b. Şu‘be es-Sakafî)',
    oneLiner: 'İslam tarihinin “dört büyük Arap dâhisinden” biri; Hudeybiye’de Resûlullah’ın (s.a.v.) başucunda kılıcıyla nöbet tutan, Kadisiye’de Sâsânî komutanı Rüstem’e tarihî elçilik yapan, Basra ve Kûfe’yi uzun yıllar dirayetle yöneten diplomat komutan.',
    quote: {
      text: 'Bizim dinimizde insanların en şereflisi en takvalı olanıdır; biz kullara kulluktan kurtarıp yalnız Allah’a kulluğa davet etmek için geldik.',
      context: 'Kadisiye Savaşı öncesinde Sâsânî başkomutanı Rüstem’in görkemli otağında yaptığı tarihî diplomasi konuşmasından'
    },
    sections: {
      lifeAndIslam:
        'Tâif’in güçlü kabilesi Sakîf’e mensup olan Hz. Mugîre b. Şu‘be, son derece keskin zekâsı, pratik çözüm üretme kabiliyeti ve siyasi öngörüsüyle tanınırdı. Hicrî 5 yılında Hendek Gazvesi döneminde Medine’ye gelip İslam’ı kabul etti. İslam’a girer girmez Peygamber Efendimiz’in (s.a.v.) yakın halkasına dâhil oldu.\n\nHicrî 6 yılındaki **Hudeybiye Antlaşması** esnasında Kureyş elçisi olarak gelen amcası Urve b. Mes‘ûd, Arap âdeti üzere konuşurken Resûlullah’ın (s.a.v.) sakalına doğru elini uzatınca, başucunda zırhlı ve miğferli hâlde bekleyen Mugîre kılıcının kabzasıyla amcasının eline vurup “Elini Resûlullah’ın mübarek yüzünden çek!” diye sertçe uyardı. Bu sahne, İslam bağlılığının kabile ve akrabalık bağlarının üstünde olduğunu müşriklere gösteren unutulmaz bir an oldu.',
      historicalRole:
        'Mekke’nin fethinde, Huneyn’de ve Tâif kuşatmasında bulundu; Tâif halkı Müslüman olunca Ebû Süfyân ile birlikte Lât putunu yıkmakla görevlendirildi. Resûlullah’ın (s.a.v.) mektup kâtipliğini yaptı ve vefatında kabre son inen sahâbîlerden biri olarak mübarek yüzüğünü kabre düşürüp son kez Peygamber’e dokunma şerefini aradı.\n\nHulefâ-yi Râşidîn döneminde hem Şam cephesinde (Yermük’te bir gözünü kaybetti) hem de Irak-İran cephesinde kilit rol oynadı. **Kadisiye Savaşı** öncesinde Sa‘d b. Ebî Vakkâs tarafından Sâsânî başkomutanı Rüstem’e elçi gönderildi; Rüstem’in süslü tahtına pervasızca çıkıp yanına oturması ve İslam’ın izzetini haykırması Sâsânî sarayında derin bir şaşkınlık oluşturdu. Nihâvend Savaşı’nda sol kanada komuta edip Hemedân ve Azerbaycan fetihlerine katıldı. Hz. Ömer tarafından önce **Basra**, ardından **Kûfe** valiliğine tayin edildi; Hz. Ömer’i şehit eden Ebû Lü’lüe onun kölesiydi. Muâviye döneminde Hicrî 41’de yeniden Kûfe valisi oldu ve dokuz yıl boyunca bu en çalkantılı eyaleti hiçbir büyük iç ayaklanmaya meydan vermeden ustalıkla yönetti.',
      scholarlyLegacy:
        'Hz. Mugîre b. Şu‘be’den **136 hadis** rivayet edilmiştir (9’u Buhârî ve Müslim’de müşterek, 1’i yalnız Buhârî’de, 2’si yalnız Müslim’de). Özellikle **mestler üzerine mesh** hadisinin en meşhur râvisidir; Tebük Seferi’nde Resûlullah’a (s.a.v.) abdest aldırırken mestlerini çıkarmak istemiş, Efendimiz (s.a.v.) “Bırak onları, çünkü ben onları abdestli olarak giydim” buyurup üzerlerine mesh etmiştir. Bu hadis Ehl-i Sünnet fıkhının en önemli delillerindendir.\n\nAyrıca ninenin (cedde) miras payı, cenin diyeti (gurre) ve namaz sonrası tesbihat hadislerini ümmete aktarmıştır. Oğulları Urve, Hamza ve Akkâr ile Mesrûk, Şa‘bî ve Kays b. Ebî Hâzim ondan rivayette bulunmuştur.',
      characterAndLegacy:
        'Tarihçiler onu Muâviye, Amr b. Âs ve Ziyâd b. Ebîh ile birlikte **“Arapların dört büyük dâhisi”** (dühâtü’l-Arab) arasında sayar. “Sıkıntılı işleri çözmede Mugîre gibisini görmedim; sekiz kapılı bir eve kapatsanız hepsinden çıkacak bir yol bulur” sözü onun siyasi zekâsını özetler. Aynı zamanda Kûfe valiliği sırasında Hâricî ve Şiî muhaliflere karşı mümkün olduğunca kan dökmeden, ikna ve denge siyasetiyle huzuru korumaya çalışmasıyla takdir edildi.\n\nHicrî 50 yılında Kûfe’de çıkan veba salgınında yetmiş yaşlarında vefat etti; Kûfe’nin idarî istikrarı ve İslam diplomasi tarihindeki iziyle hafızalarda yer etti.'
    },
    milestones: [
      { period: 'H. 5–6', title: 'İslam’ı Kabulü ve Hudeybiye Nöbeti', detail: 'Medine’ye gelip Müslüman oldu; Hudeybiye’de Resûlullah’ın (s.a.v.) başucunda kılıcıyla muhafızlık yaptı.' },
      { period: 'H. 9 / M. 630', title: 'Tâif’te Lât Putunun Yıkılması', detail: 'Kabilesi Sakîf’in İslam’a girişinin ardından Lât tapınağını ortadan kaldırmakla görevlendirildi.' },
      { period: 'H. 15–21', title: 'Yermük, Kadisiye Elçiliği ve Nihâvend', detail: 'Yermük’te yaralandı; Kadisiye’de Rüstem’e elçi oldu; Nihâvend’de kanat komutanlığı yaptı.' },
      { period: 'H. 17–23', title: 'Hz. Ömer Dönemi Basra ve Kûfe Valiliği', detail: 'Irak’ın iki büyük merkezinde valilik ve devlet teşkilatı görevleri yürüttü.' },
      { period: 'H. 41–50', title: 'Kûfe Valiliği ve Vefatı', detail: 'Kûfe’yi dokuz yıl boyunca denge ve huzurla yönetti; Hicrî 50’de vefat etti.' }
    ],
    hadithSearchTerms: ['Mugîre b. Şu‘be', 'Mugire bin Sube', 'المغيرة بن شعبة'],
    relatedIds: ['omer', 'sad-bin-ebi-vakkas', 'muaviye-bin-ebi-sufyan', 'amr-bin-as', 'huzeyfe-bin-yeman'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'mugire-b-sube'
  },
  {
    id: 'muaviye-bin-ebi-sufyan',
    name: 'Hz. Muâviye b. Ebî Süfyân',
    nameAr: 'معاوية بن أبي سفيان',
    epithet: 'Vahiy Kâtibi · İlk İslam Donanmasının Kurucusu ve Emevî Devletinin Bânisi',
    category: 'komutan',
    tags: ['Vahiy Kâtibi', 'Şam Valisi', 'İlk İslam Donanması', 'Kıbrıs Fethi', 'Hilim & Siyaset', 'Cemâat Yılı'],
    lifespan: 'M. 603 – H. 60 / M. 680 (Şam)',
    conversion: 'H. 8 (Mekke’nin Fethi; bazı rivayetlere göre Hudeybiye’de gizlice)',
    tribe: 'Kureyş — Benî Ümeyye (Ebû Abdurrahman Muâviye b. Sahr b. Harb)',
    oneLiner: 'Resûlullah’ın (s.a.v.) vahiy ve mektup kâtiplerinden, yirmi yıl Şam valiliği yapıp ilk İslam donanmasını kurarak Kıbrıs’ı fetheden, ardından yirmi yıl halife olarak İslam dünyasını İstanbul’dan Kuzey Afrika’ya ve Horasan’a genişleten büyük devlet adamı.',
    quote: {
      text: 'Benimle insanlar arasında tek bir kıl kadar bağ kalsa dahi onu koparmam; onlar çektikçe ben gevşetirim, onlar gevşettikçe ben çekerim.',
      context: 'Siyasi hilim (yumuşaklık ve denge) anlayışını özetleyen tarihî sözü'
    },
    sections: {
      lifeAndIslam:
        'Mekke’nin önde gelen liderlerinden Ebû Süfyân b. Harb ile Hind bint Utbe’nin oğlu, müminlerin annesi Hz. Ümmü Habîbe’nin kardeşi olan Hz. Muâviye, bi‘setten yaklaşık yedi yıl önce Mekke’de doğdu. Mekke’de okuryazar az sayıdaki gençten biri olarak yetişti. Hicrî 8 yılında Mekke’nin fethiyle açıktan Müslüman oldu (kendi ifadesine göre ise Kaza Umresi zamanında iman etmiş fakat babasından çekindiği için gizlemişti).\n\nMüslüman olduktan hemen sonra Huneyn, Tâif ve Tebük seferlerine katıldı. Güzel yazısı, dirayeti ve zekâsı sebebiyle Resûlullah (s.a.v.) tarafından **vahiy ve mektup kâtipleri** arasına alındı. Peygamber Efendimiz (s.a.v.) onun için “**Allah’ım, onu hidâyete eren ve hidâyete erdiren (hâdî ve mehdî) kıl!**” ve “Allah’ım ona kitabı ve hesabı öğret!” diye dua etti. Bu dua ve vahiy kâtipliği şerefi, Ehl-i Sünnet ulemasının ona hürmetle yaklaşmasının temel dayanağıdır.',
      historicalRole:
        'Hz. Ebû Bekir döneminde ağabeyi Yezîd b. Ebî Süfyân’ın komutasında Şam fetihlerine katıldı; Sayda, Beyrut, Kayseriyye ve Askalan gibi sahil şehirlerinin fethinde büyük başarı gösterdi. Ağabeyinin Amvas vebasında vefatı üzerine Hz. Ömer tarafından **Şam valiliğine** atandı; Hz. Osman döneminde ise bütün Suriye ve el-Cezîre eyaleti onun idaresinde birleştirildi. Uzun ısrarları neticesinde Hz. Osman’dan izin alarak **ilk İslam donanmasını** kurdu; Hicrî 28’de Kıbrıs’ı fethetti, Hicrî 34’te Bizans donanmasını Zâtüssavârî’de bozguna uğrattı.\n\nHz. Osman’ın şehadetinin ardından kısas talebiyle Hz. Ali’ye biat etmeyince İslam tarihinin en acı olaylarından biri olan Sıffîn Savaşı (H. 37) yaşandı. Hz. Ali’nin şehadetinden sonra Hicrî 41 yılında Hz. Hasan’ın Müslüman kanı dökülmesini önlemek amacıyla hilafeti ona devretmesiyle **Âmü’l-Cemâa** (Birlik Yılı) gerçekleşti ve İslam dünyası yeniden tek çatı altında toplandı. Yirmi yıllık hilafetinde fetihleri yeniden başlattı: Kuzey Afrika’da Kayrevan kuruldu, Horasan ve Mâverâünnehir’e ulaşıldı, İstanbul üzerine ilk büyük İslam kuşatması (Ebû Eyyûb el-Ensârî’nin de katıldığı sefer) düzenlendi. Devlet teşkilatında **dîvânü’l-hâtem** (resmî mühür dairesi) ve **berîd** (posta-istihbarat teşkilatı) kurumlarını tesis etti.',
      scholarlyLegacy:
        'Hz. Muâviye’den **163 hadis** rivayet edilmiştir (4’ü Buhârî ve Müslim’de müşterek, 4’ü yalnız Buhârî’de, 5’i yalnız Müslim’de). “**Allah kime hayır dilerse onu dinde fakih (derin anlayışlı) kılar**” ve “Ümmetimden bir topluluk kıyamete kadar hak üzere galip olmaya devam edecektir” hadisleri onun en meşhur rivayetlerindendir.\n\nİbn Abbâs, İbn Ömer, Ebû Saîd el-Hudrî, İbn Zübeyr ve Saîd b. Müseyyeb gibi büyük âlimler ondan hadis nakletmiştir. Fıkhî meselelerde de keskin bir kavrayışa sahipti; nitekim bir meselede vitir namazını tek rekât kılışı sorulduğunda İbn Abbâs “Bırakın onu, çünkü o Resûlullah’a (s.a.v.) sohbet etmiş bir fakihtir!” diyerek ilmî ehliyetini tasdik etmiştir.',
      characterAndLegacy:
        'Klasik kaynaklarda bilhassa **hilim** (öfkesine hâkim olma, sabır ve yumuşaklık), cömertlik ve devlet adamlığı vasıflarıyla öne çıkar. En ağır eleştirilere dahi sabırla karşılık vererek düşmanlarını dost edinmesiyle şöhret buldu. Bununla birlikte hayatının sonlarında oğlu Yezîd’i veliaht tayin ederek hilafette şûrâ geleneğinden saltanat usulüne geçişi başlatması, klasik İslam tarihçileri ve ulema tarafından en çok tenkit edilen siyasi tasarrufu olmuştur.\n\nResûlullah’a (s.a.v.) olan hürmeti ve sevgisi son nefesinde dahi belirgindi: Vefat ederken Peygamber Efendimiz’in (s.a.v.) kendisine hediye ettiği gömleğe sarılmasını ve sakladığı mübarek saç-tırnak emanetlerinin gözlerinin ve ağzının üzerine konulmasını vasiyet etti. Hicrî 60 yılının Recep ayında yetmiş sekiz yaşlarında Şam’da vefat etti ve Bâbüssagîr Kabristanı’na defnedildi.'
    },
    milestones: [
      { period: 'H. 8 / M. 630', title: 'Mekke’nin Fethi ve Vahiy Kâtipliği', detail: 'Açıktan Müslüman oldu; Huneyn’e katıldı ve Resûlullah’ın (s.a.v.) vahiy ve mektup kâtipleri arasına girdi.' },
      { period: 'H. 18–35', title: 'Şam Valiliği ve İlk İslam Donanması', detail: 'Hz. Ömer tarafından Şam valisi yapıldı; ilk donanmayı kurup Kıbrıs’ı fethetti.' },
      { period: 'H. 37–41', title: 'Sıffîn Süreci ve Birlik Yılı (Âmü’l-Cemâa)', detail: 'Hz. Hasan’ın feragatiyle Hicrî 41’de İslam dünyasının birliği yeniden sağlandı.' },
      { period: 'H. 41–60', title: 'Emevî Devlet Teşkilatı ve Büyük Fetihler', detail: 'Berîd ve Dîvânü’l-Hâtem’i kurdu; Kayrevan, Horasan ve ilk İstanbul seferlerini başlattı.' },
      { period: 'H. 60 / M. 680', title: 'Şam’da Vefatı', detail: 'Resûlullah’ın (s.a.v.) gömleği ve emanetleriyle kefenlenmesini vasiyet ederek Bâbüssagîr’e defnedildi.' }
    ],
    hadithSearchTerms: ['Muâviye b. Ebî Süfyân', 'Muaviye', 'معاوية بن أبي سفيان'],
    relatedIds: ['osman', 'omer', 'amr-bin-as', 'mugire-bin-sube', 'ebu-eyyub'],
    classicalSources: CLASSICAL_CORE,
    tdvSlug: 'muaviye-b-ebi-sufyan'
  }
]
