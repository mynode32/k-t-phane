import type { MecelleArticle } from './types'

export const MECELLE_PART_2: MecelleArticle[] = [
  {
    no: 26,
    category: 'zarar',
    arabic: 'يُتَحَمَّلُ الضَّرَرُ الْخَاصُّ لِدَفْعِ ضَرَرٍ عَامٍّ',
    translit: 'Yütehammelü’d-dararu’l-hâssu li-def’i dararin âmm',
    ottoman: 'Zarar-ı âmmı def’ için zarar-ı hâs ihtiyar olunur.',
    turkish: 'Toplumun genelini ilgilendiren büyük bir zararı önlemek için, bireye ait özel bir zarara katlanılır.',
    evidence: 'Kamu yararının (maslahat-ı âmme) özel menfaate önceliği; Hz. Peygamber’in (s.a.v.) karaborsacılığı ve ehliyetsiz kişilerin halka zarar vermesini men etmesi.',
    commentary:
      'Kamu sağlığı, güvenliği ve düzenini koruyan temel hukuk ilkesidir. Bireysel özgürlük veya mülkiyet hakkı, bütün toplumun zarar görmesine yol açıyorsa devlet ölçülü müdahalede bulunur (tazmin/bedel şartları saklı kalmak üzere).',
    examples: {
      classic: 'Ehliyetsiz doktorun (tabîb-i câhil), iflas eden tüccarın veya hileli gıda satan esnafın meslekten men edilmesi; yangının mahalleye sıçramaması için aradaki evin yıkılması.',
      modern: 'Yol genişletme veya hastane yapımı için kamulaştırma (bedeli ödenerek) yapılması ve bulaşıcı hastalıkta karantina uygulanması.'
    },
    exception: 'Özel zarara uğrayan kişinin malı kamu adına alınıyorsa adil bedeli ödenir; keyfî müdahale yapılamaz.',
    related: [20, 25, 27, 28, 30]
  },
  {
    no: 27,
    category: 'zarar',
    arabic: 'الضَّرَرُ الْأَشَدُّ يُزَالُ بِالضَّرَرِ الْأَخَفِّ',
    translit: 'ed-Dararu’l-eşeddu yüzâlü bi’d-darari’l-ehaff',
    ottoman: 'Zarar-ı eşed, zarar-ı ehaf ile izâle olunur.',
    turkish: 'Daha ağır olan zarar, daha hafif olan zararı göze almak suretiyle giderilir.',
    evidence: 'İki kötülük arasında kaçınılmaz tercih hâlinde ehven-i şerri seçme ilkesi (Kehf 18/79’daki geminin delinmesi kıssası).',
    commentary:
      'Zararsız bir çıkış yolunun bulunmadığı durumlarda hukuk, iki zararı tartar ve büyük felaketi önlemek için küçük zarara izin verir. Madde 28 ve 29 bunun tamamlayıcılarıdır.',
    examples: {
      classic: 'Bir hayvan başkasının değerli kabına başını sokup çıkaramasa, hayvanın değeri kaptan yüksekse kap kırılır ve bedeli ödenir; canı kurtarmak için mal feda edilir.',
      modern: 'Kangren olmuş bir parmağın tüm bacağı ve hayatı kurtarmak için tıbbî olarak alınması.'
    },
    exception: 'Eğer iki zarar eşitse biri diğeriyle giderilemez (Madde 25).',
    related: [25, 26, 28, 29]
  },
  {
    no: 28,
    category: 'zarar',
    arabic: 'إِذَا تَعَارَضَ مَفْسَدَتَانِ رُوعِيَ أَعْظَمُهُمَا ضَرَرًا بِارْتِكَابِ أَخَفِّهِمَا',
    translit: 'İzâ teârada mefsedetâni rûıye a’zamuhümâ dararan bi’rtikâbi ehaffihimâ',
    ottoman: 'İki fesad teâruz ettikte ehaffi irtikâb ile a’zamının çaresine bakılır.',
    turkish: 'İki kötülük (mefsedet) çatıştığında, daha büyüğünü önlemek için daha hafif olanı tercih edilir.',
    evidence: 'Hz. Peygamber’in (s.a.v.) mescide bevleden bedevîye anında sert müdahale ettirmeyip daha büyük kirlilik ve fitneyi önlemesi (Buhârî, Vudû 58).',
    commentary:
      'Madde 27’yi "mefsedet" (kötülük/sakınca) kavramıyla genişletir. Sosyal, siyasî ve ailevî krizlerde mükemmel seçenek olmadığında akl-ı selîm ve fıkıh, büyük yıkımı durduracak en az zararlı yolu seçer.',
    examples: {
      classic: 'Suçlu veya zâlim bir yöneticinin elinden mazlumun hakkını kurtarmak için normalde mekruh olan bir uzlaşmaya (sulh) gitmek.',
      modern: 'Bir geminin batmasını önlemek için güvertedeki ticari yüklerin bir kısmının denize atılması.'
    },
    exception: 'Her iki mefsedetten de kaçınmak mümkünse hiçbirine cevaz verilmez.',
    related: [27, 29, 30]
  },
  {
    no: 29,
    category: 'zarar',
    arabic: 'يُخْتَارُ أَهْوَنُ الشَّرَّيْنِ',
    translit: 'Yuhtâru ehvenü’ş-şerreyn',
    ottoman: 'Ehven-i şerreyn ihtiyar olunur.',
    turkish: 'İki şerden (kötü seçenekten) biri mutlaka seçilecekse daha hafif olanı tercih edilir.',
    evidence: 'Madde 27 ve 28’in özlü vecize hâlidir; "Ehven-i şer" prensibi.',
    commentary:
      'Türkçeye de deyim olarak yerleşmiş bu kâide, çaresizlik anında pasif kalıp büyük felakete seyirci olmak yerine daha küçük zararı göze alarak irade göstermeyi emreder.',
    examples: {
      classic: 'İki haram yoldan birine zorlanan (mükreh) kişinin, cana kıymak yerine mala zarar vermeyi seçmesi.',
      modern: 'Freni patlayan bir aracın sürücüsünün kalabalığa girmek yerine yol kenarındaki bariyere çarparak aracı durdurması.'
    },
    exception: 'Zararsız meşrû bir üçüncü seçenek mevcutsa "ehven-i şer" ileri sürülemez.',
    related: [27, 28, 30]
  },
  {
    no: 30,
    category: 'zarar',
    arabic: 'دَرْءُ الْمَفَاسِدِ أَوْلَى مِنْ جَلْبِ الْمَنَافِعِ',
    translit: 'Der’ü’l-mefâsidi evlâ min celbi’l-menâfi’',
    ottoman: 'Def’-i mefâsid, celb-i menâfi’den evlâdır.',
    turkish: 'Kötülük ve zararı önlemek, fayda ve menfaat elde etmekten daha önceliklidir.',
    evidence: 'Bakara 2/219 (İçki ve kumarda bazı faydalar olsa bile günahı/zararı daha büyük olduğu için yasaklanması).',
    commentary:
      'Fayda ile zararın aynı işin içinde eşit veya zararın ağır bastığı biçimde birleşmesi hâlinde İslam hukuku önce zararı savmayı esas alır. "Önce zarar verme" ilkesinin hukukî zirvesidir.',
    examples: {
      classic: 'Kendi mülkünde dahi olsa komşunun evine ağır duman, koku veya sarsıntı veren bir demirci ocağı ya da değirmen açmak menfaat getirse de komşuya zararı önlemek daha önceliklidir.',
      modern: 'Yüksek kâr getirecek olsa bile halk sağlığını tehdit eden veya çevreyi zehirleyen bir yatırıma izin verilmemesi.'
    },
    exception: 'Fayda çok büyük ve kesin, zarar ise çok küçük ve nadir ise büyük fayda terk edilmez (ör. yüksek riskli olmayan ameliyatlar).',
    related: [19, 20, 26, 28]
  },
  {
    no: 31,
    category: 'zarar',
    arabic: 'الضَّرَرُ يُدْفَعُ بِقَدْرِ الْإِمْكَانِ',
    translit: 'ed-Dararu yudfe’u bi-kaderi’l-imkân',
    ottoman: 'Zarar bi-kaderi’l-imkân def’ olunur.',
    turkish: 'Zarar, imkân ölçüsünde tamamen önlenir; tamamen önlenemiyorsa olabildiğince azaltılır.',
    evidence: 'Tegâbün 64/16 ("Gücünüz yettiğince Allah’tan sakının") ve Madde 20.',
    commentary:
      'Zararın tamamını yok etmek mümkün değilse "ya hep ya hiç" denilmez; kısmen de olsa zarar küçültülür. Şuf’a (önalım) hakkı ve ihtiyatî tedbirler bu kâideye dayanır.',
    examples: {
      classic: 'Gasp edilen malın tamamı geri alınamıyorsa kurtarılabilen kısmı geri alınır; yıkılacak duvar tamamen yıkılmadan payanda ile güvenli hâle getirilebiliyorsa o yola gidilir.',
      modern: 'Siber saldırı veya yangında tüm veriler/eşyalar kurtarılamasa bile kurtarılabilen azami kısmın hemen emniyete alınması.'
    },
    exception: 'Zararı azaltma çabası daha büyük yeni bir zarara yol açmamalıdır (Madde 25).',
    related: [20, 22, 25]
  },
  {
    no: 32,
    category: 'zarar',
    arabic: 'الْحَاجَةُ تُنَزَّلُ مَنْزِلَةَ الضَّرُورَةِ عَامَّةً كَانَتْ أَوْ خَاصَّةً',
    translit: 'el-Hâcetü tünezzelü menzilete’d-darûreti âmmeten kânet ev hâssaten',
    ottoman: 'Hâcet, umûmî olsun husûsî olsun zarûret menzilesine tenzîl olunur.',
    turkish: 'Genel (toplumsal) veya özel (belli bir zümreye ait) köklü ihtiyaç, zarûret derecesinde kabul edilerek ruhsat sebebi olur.',
    evidence: 'Hac 22/78 ("Dinde güçlük yoktur"); Bey’ bi’l-vefâ, selem ve kira akitlerinin ihtiyaç sebebiyle meşrû kılınması.',
    commentary:
      'Zarûret (hayatî tehlike) ile hâcet (ciddî sıkıntı ve darlık) arasında derece farkı vardır. Ancak ticaret, ziraat veya bir belde halkının geçimi için kaçınılmaz hâle gelen ihtiyaçlar da zarûret gibi değerlendirilip hukukî kolaylık tanınır.',
    examples: {
      classic: 'Buhara halkının borç krizinde faize düşmeden kredi bulabilmesi için Hanefî fakihlerinin "bey’ bi’l-vefâ" (geri alım şartlı satış) akdine cevaz vermesi.',
      modern: 'Toplumun genel ihtiyacı hâline gelen siparişle üretim (istisnâ’) ve taksitli ticaret sözleşmelerinin meşrû görülmesi.'
    },
    exception: 'Hâcet, kesin nass ile haram kılınmış (faiz, içki, zina gibi) mutlak yasakları zarûret gibi mubâh kılmaz; sadece içtihadî/kıyasî kurallarda esneklik sağlar.',
    related: [17, 21, 22]
  },
  {
    no: 33,
    category: 'zarar',
    arabic: 'الِاضْطِرَارُ لَا يُبْطِلُ حَقَّ الْغَيْرِ',
    translit: 'el-Idtırâru lâ yubtılu hakka’l-gayr',
    ottoman: 'Iztırar, gayrın hakkını iptal etmez.',
    turkish: 'Zorunluluk (zarûret) hâlinde bulunmak, başkasının malî hakkını ortadan kaldırmaz; verilen zarar sonradan tazmin edilir.',
    evidence: 'Nisâ 4/29 ("Mallarınızı aranızda haksız yere yemeyin") — zarûret günahı kaldırır ama kul hakkını silmez.',
    commentary:
      'İslam hukukunun kul hakkındaki hassasiyetini gösteren çok çarpıcı bir kâidedir. Hayatî tehlike anında başkasının malını kullanmak günah ve suç olmaktan çıkar (Madde 21), fakat mal sahibinin zararını ödeme borcu (tazminat) aynen devam eder.',
    examples: {
      classic: 'Açlıktan ölmek üzere olan kimse, sahibinin izni olmadan başkasının ekmeğini yiyebilir; günaha girmez ama imkânı olunca ekmeğin bedelini öder.',
      modern: 'Acil bir hastayı yetiştirmek için başkasının aracını veya özel mülk yolunu kullanan kişi ceza almaz ama oluşan masraf/hasarı karşılar.'
    },
    exception: 'Mal sahibi hakkından kendi rızasıyla feragat ederse (helâlleşme/ibra) tazminat düşer.',
    related: [20, 21, 22, 91]
  },
  {
    no: 34,
    category: 'zarar',
    arabic: 'مَا حَرُمَ أَخْذُهُ حَرُمَ إِعْطَاؤُهُ',
    translit: 'Mâ harume ahzuhû harume i’tâuhû',
    ottoman: 'Alması memnû olan şeyin vermesi dahi memnû olur.',
    turkish: 'Alınması haram ve yasak olan bir şeyin verilmesi de haram ve yasaktır.',
    evidence: 'Mâide 5/2 ("Günah ve düşmanlık üzerine yardımlaşmayın"); Tirmizî, Ahkâm 9 (Rüşveti alana da verene de lanet edilmesi).',
    commentary:
      'Haksız kazanç ve haram fiillerde iki tarafın da sorumluluğunu tespit eder. Alıcı taraf için haram olan bir menfaati ona sunmak, harama doğrudan ortak olmaktır.',
    examples: {
      classic: 'Faiz almak haram olduğu gibi (zarûret dışında) faiz vermek de haramdır; rüşvet almak haram olduğu gibi rüşvet vermek de haramdır.',
      modern: 'Haksız ihale kazanmak için komisyon/rüşvet vermek veya yalan şahitlik için ücret ödemek bu kâide kapsamındadır.'
    },
    exception: 'Bir kimse uğradığı ağır zulmü veya kendi kesin hakkını başka hiçbir yolla kurtaramıyorsa, kendisinden zorla istenen parayı vermesi hâlinde günah sadece zorla alana aittir.',
    related: [35, 19]
  },
  {
    no: 35,
    category: 'akit_beyan',
    arabic: 'مَا حَرُمَ فِعْلُهُ حَرُمَ طَلَبُهُ',
    translit: 'Mâ harume fi’luhû harume talebuhû',
    ottoman: 'İşlemesi memnû olan şeyin istemesi dahi memnû olur.',
    turkish: 'Yapılması yasak olan bir fiili başkasından istemek veya ona azmettirmek de yasaktır.',
    evidence: 'Mâide 5/2 ("Günah ve düşmanlıkta yardımlaşmayın").',
    commentary:
      'Madde 34’ü fiiller alanına taşır. Bir kötülüğü bizzat işlemeyip başkasını vekil tutmak, azmettirmek veya talep etmek kişiyi sorumluluktan kurtarmaz.',
    examples: {
      classic: 'Yalan şahitlik yapmak, hırsızlık yapmak veya gasp etmek haram olduğu gibi bir başkasından bunu yapmasını istemek de haramdır.',
      modern: 'Sahte fatura düzenlemek yasak olduğu gibi muhasebeciden veya tedarikçiden sahte fatura kesmesini talep etmek de aynı ölçüde yasaktır.'
    },
    exception: 'Suçun işlenmesini önlemek veya hakikati ortaya çıkarmak için yetkili yargı makamının yaptığı meşrû soruşturmalar bunun dışındadır.',
    related: [34]
  },
  {
    no: 36,
    category: 'orf',
    arabic: 'الْعَادَةُ مُحَكَّمَةٌ',
    translit: 'el-Âdetü muhakkemetün',
    ottoman: 'Âdet muhakkemdir.',
    turkish: 'Toplumda yerleşmiş meşrû örf ve âdet, hukukî uyuşmazlıklarda hakem (hüküm kaynağı) kabul edilir.',
    evidence: 'A’râf 7/199 ("Örfü emret"); İbn Mes’ûd’dan (r.a.) rivayet: "Müslümanların güzel gördüğü şey Allah katında da güzeldir."',
    commentary:
      'İslam hukukunun beş büyük küllî kâidesinden beşincisidir. Kur’an ve Sünnet’in açıkça yasaklamadığı konularda, toplumun yerleşik ticari ve sosyal uygulamaları (örf) sözleşmelerin boşluklarını doldurur ve hâkime ölçü verir.',
    examples: {
      classic: 'Bir mal satıldığında ambalajın veya hamaliyenin kime ait olduğu sözleşmede yazılmamışsa o piyasadaki yerleşik ticari âdete göre karar verilir.',
      modern: 'İş sözleşmesinde mesai saatleri veya yemek/servis usulü açıkça belirtilmemişse sektördeki yerleşik uygulama (işyeri örfü) esas alınır.'
    },
    exception: 'Kur’an ve Sünnet’in açık hükmüne (nassa) aykırı olan kötü alışkanlıklar (örf-i fâsid) ne kadar yaygın olursa olsun geçerli sayılmaz.',
    related: [37, 38, 39, 40, 41, 42, 43, 44, 45]
  },
  {
    no: 37,
    category: 'orf',
    arabic: 'اسْتِعْمَالُ النَّاسِ حُجَّةٌ يَجِبُ الْعَمَلُ بِهَا',
    translit: 'İsti’mâlü’n-nâsi huccetün yecibü’l-amelu bihâ',
    ottoman: 'Nâsın isti’mâli bir hüccettir ki anınla amel vâcip olur.',
    turkish: 'İnsanların yaygın ve sürekli uygulaması, uyulması gereken geçerli bir hukukî delildir.',
    evidence: 'Madde 36’nın ticaret ve sözleşme hukukundaki teyididir.',
    commentary:
      'Halk arasında teamül hâline gelmiş ve şer’î ilkelere ters düşmeyen uygulamalar (ör. sipariş sözleşmesi, kapora/peşinat teamülleri) bağlayıcı delil niteliği taşır.',
    examples: {
      classic: 'Terziye kumaş verip diktirmek veya marangoza mobilya sipariş etmek (istisnâ’), insanların sürekli teamülü sebebiyle kıyasen tartışmalı olsa bile geçerli kabul edilmiştir.',
      modern: 'E-ticarette ürünün kargo ile kapıya teslim edilmesi ve dijital faturanın geçerli sayılması yaygın ticari teamüldür.'
    },
    exception: 'Sadece birkaç kişinin şahsî alışkanlığı "nâsın isti’mâli" (genel teamül) sayılmaz (Madde 41).',
    related: [36, 41, 43, 44]
  },
  {
    no: 38,
    category: 'orf',
    arabic: 'الْمُمْتَنِعُ عَادَةً كَالْمُمْتَنِعِ حَقِيقَةً',
    translit: 'el-Mümteni’u âdeten ke’l-mümteni’i hakîkaten',
    ottoman: 'Âdeten mümteni’ olan şey, hakîkaten mümteni’ gibidir.',
    turkish: 'Olağan hayat akışına göre (âdeten) gerçekleşmesi imkânsız olan şey, aklen/fiilen imkânsız sayılır.',
    evidence: 'Yargı tecrübesi ve makuliyet (karîne-i kâtıa) ilkesi.',
    commentary:
      'Mahkemelerde akla ve hayatın olağan akışına tamamen aykırı iddiaların dinlenmemesini sağlar. Teorik olarak binde bir ihtimal olsa bile normal hayat düzeninde imkânsız görülen iddialara itibar edilmez.',
    examples: {
      classic: 'Hiçbir geliri olmayan yoksul bir kişinin, şehrin en zengin tüccarına "sana milyonlarca altın borç verdim" diye delilsiz dava açması âdeten imkânsız olduğundan reddedilir.',
      modern: 'Aynı dakika içinde iki farklı kıtada bizzat imza attığını iddia eden kişinin bu iddiası hayatın olağan akışına aykırı olduğu için reddedilir.'
    },
    exception: 'Kesin ve şaşmaz maddî delil (ör. resmî kayıt) olağan dışı durumu ispatlarsa hüküm delile göre verilir.',
    related: [36, 74]
  },
  {
    no: 39,
    category: 'orf',
    arabic: 'لَا يُنْكَرُ تَغَيُّرُ الْأَحْكَامِ بِتَغَيُّرِ الْأَزْمَانِ',
    translit: 'Lâ yünkeru tegayyürü’l-ahkâmi bi-tegayyüri’l-ezmân',
    ottoman: 'Ezmânın tagayyürü ile ahkâmın tagayyürü inkâr olunamaz.',
    turkish: 'Zamanın, şartların ve örfün değişmesiyle, örfe ve maslahata dayalı içtihadî hükümlerin değişmesi inkâr edilemez.',
    evidence: 'Hz. Ömer’in (r.a.) kıtlık yılında ve yeni fethedilen Irak arazilerinde (Sevâd) maslahata göre yaptığı uygulamalar; Hanefî müteahhirîn ulemâsının fetva değişiklikleri.',
    commentary:
      'Mecelle’nin en çok atıf yapılan, ancak yanlış anlaşılmaya da en açık maddesidir. Ali Haydar Efendi açıkça vurgular: Burada değişen hükümler **Kur’an ve Sünnet’in sabit nassları (namaz, oruç, faiz, miras) değildir**; sadece **örf, âdet ve zamanın maslahatına** dayanılarak verilmiş içtihadî hükümlerdir.',
    examples: {
      classic: 'Eskiden bütün evler tek tip olduğundan evin tek odasını görmek satın almada yeterli sayılırdı; mimari çeşitlenince her odasını görmek şart koşuldu. Eskiden şahitlerin adaleti zâhire göre kabul edilirdi; bozulma artınca gizli-açık tezkiye (soruşturma) şart edildi.',
      modern: 'Eskiden sadece el yazısı senet geçerliyken bugün elektronik imza ve banka kayıtlarının hukukî delil kabul edilmesi.'
    },
    exception: 'Kesin nass ile sabit olan ibadetler, helâl-haram sınırları ve temel ahlâk ilkeleri zamanla değişmez (Madde 14).',
    related: [14, 16, 36, 40]
  },
  {
    no: 40,
    category: 'orf',
    arabic: 'الْحَقِيقَةُ تُتْرَكُ بِدَلَالَةِ الْعَادَةِ',
    translit: 'el-Hakîkatü tütraku bi-delâleti’l-âde',
    ottoman: 'Âdetin delâletiyle manâ-yı hakîkî terk olunur.',
    turkish: 'Yerleşik örf ve âdet bir kelimenin başka bir anlamda kullanıldığını gösteriyorsa, kelimenin sözlük anlamı bırakılıp örfî anlamı esas alınır.',
    evidence: 'Dil ve iletişimde maksadı anlama ilkesi (Madde 2, 3 ve 36’nın birleşimi).',
    commentary:
      'Madde 12’de "sözde asıl olan hakiki manadır" denilmişti; Madde 40 bunun örf istisnasını koyar. Eğer halk bir kelimeyi sözlük anlamında değil de yerleşik özel bir anlamda kullanıyorsa, hukuk halkın anladığı manaya göre hüküm verir.',
    examples: {
      classic: 'Bir kimse "et yemeyeceğim" diye yemin etse, sözlükte balık da et sayıldığı hâlde örfte "et" denince kırmızı et/kümes eti anlaşıldığı için balık yemekle yemini bozulmaz.',
      modern: 'Bir sözleşmede "gün" veya "iş günü" ifadesi, o sektörde yerleşik çalışma saatleri ve mesai örfüne göre yorumlanır.'
    },
    exception: 'Kişi sözlük anlamını kastettiğini açıkça belirtmişse açık beyan örfün önüne geçer (Madde 13).',
    related: [12, 13, 36, 43]
  },
  {
    no: 41,
    category: 'orf',
    arabic: 'إِنَّمَا تُعْتَبَرُ الْعَادَةُ إِذَا اطَّرَدَتْ أَوْ غَلَبَتْ',
    translit: 'İnnemâ tu’teberu’l-âdetü ize’ttaradet ev galebet',
    ottoman: 'Âdet ancak muttarid yahut gâlib oldukta muteber olur.',
    turkish: 'Bir âdetin hukuken geçerli sayılması için ya kesintisiz uygulanıyor (muttarid) ya da çoğunlukla uygulanıyor (gâlib) olması gerekir.',
    evidence: 'Hukukî belirlilik şartı: Nadir ve dağınık davranışlar bağlayıcı kural olamaz.',
    commentary:
      'Hangi örfün geçerli olduğunu belirleyen kalite filtresidir. Toplumda bazen yapılıp bazen yapılmayan, yaygınlaşmamış uygulamalar örf sayılmaz.',
    examples: {
      classic: 'Bir şehirde birden fazla para birimi kullanılıyorsa, satışta para cinsi belirtilmemişse en yaygın (gâlib) olan para birimi esas alınır.',
      modern: 'Bir sektörde firmaların sadece %10’unun uyguladığı bir ödeme yöntemi, sözleşmede yazmıyorsa yerleşik ticari örf sayılamaz.'
    },
    exception: 'Belirli bir meslek grubunun kendi içinde kesintisiz uyguladığı "özel örf" (örf-i hâs), o meslek mensupları arasında geçerlidir.',
    related: [36, 37, 42]
  },
  {
    no: 42,
    category: 'orf',
    arabic: 'الْعِبْرَةُ لِلْغَالِبِ الشَّائِعِ لَا لِلنَّادِرِ',
    translit: 'el-İbretu li’l-gâlibi’ş-şâi’i lâ li’n-nâdir',
    ottoman: 'İtibar gâlib-i şâyi’adır; nâdire değildir.',
    turkish: 'Hukukî hükümlerde çoğunlukla görülen yaygın durumlar esas alınır; istisnaî ve nadir durumlara göre genel kural kurulmaz.',
    evidence: 'Şer’î teşrî’ metodu: Kanunlar genele göre konur.',
    commentary:
      'Madde 41’in genel hukuk formülüdür. Yaş sınırı, ergenlik, mesafe, ticari vade gibi objektif ölçüler belirlenirken nadir istisnalar değil toplumun genel ortalaması esas alınır.',
    examples: {
      classic: 'Kayıp (mefkûd) kişinin ölümüne hükmetmek için akranlarının genel ömür ortalaması esas alınır; 130 yıl yaşayan nadir kişiler ölçü alınmaz.',
      modern: 'Reşit olma yaşının 18 olarak belirlenmesi, nadir erken veya geç olgunlaşan bireylere göre değil genel çoğunluğa göre konulmuştur.'
    },
    exception: 'Nadir bir durum somut olayda kesin delille ispatlanırsa o somut olayda delile göre hüküm verilir.',
    related: [41, 36]
  },
  {
    no: 43,
    category: 'orf',
    arabic: 'الْمَعْرُوفُ عُرْفًا كَالْمَشْرُوطِ شَرْطًا',
    translit: 'el-Ma’rûfu urfen ke’l-meşrûti şartan',
    ottoman: 'Örfen ma’rûf olan şey şart kılınmış gibidir.',
    turkish: 'Örf ve âdet gereği herkesçe bilinen hususlar, sözleşmede açıkça yazılmasa bile şart koşulmuş gibi bağlayıcıdır.',
    evidence: 'Madde 36’nın sözleşme hukukundaki en güçlü uygulamasıdır.',
    commentary:
      'Taraflar her ayrıntıyı sözleşmeye yazmak zorunda değildir. O işin doğası ve toplumun örfü gereği bilinen unsurlar, sözleşmenin görünmez maddeleri olarak hüküm doğurur.',
    examples: {
      classic: 'Bir evi kiralayan kişi sözleşmede yazmasa bile o evde oturma, su kullanma ve olağan eşyalarını koyma hakkına örfen sahiptir; evi demirci atölyesine çeviremez.',
      modern: 'Bir restoranda yemek sipariş edildiğinde masaya servis, çatal-bıçak ve peçete getirilmesi ayrıca konuşulmasa da sözleşmenin parçasıdır.'
    },
    exception: 'Taraflar örfün aksini sözleşmede açıkça kararlaştırmışlarsa açık şart geçerlidir (Madde 13).',
    related: [13, 36, 44, 45]
  },
  {
    no: 44,
    category: 'orf',
    arabic: 'الْمَعْرُوفُ بَيْنَ التُّجَّارِ كَالْمَشْرُوطِ بَيْنَهُمْ',
    translit: 'el-Ma’rûfu beyne’t-tüccâri ke’l-meşrûti beynehüm',
    ottoman: 'Beyne’t-tüccâr ma’rûf olan şey beyinlerinde meşrût gibidir.',
    turkish: 'Tüccarlar ve esnaf arasında yerleşik ticari teamüller, aralarında açıkça şart koşulmuş gibi bağlayıcıdır.',
    evidence: 'Madde 43’ün ticaret hukukundaki özel şeklidir (Örf-i hâs).',
    commentary:
      'Ticaret hız ve güven ister. Her satışta ödeme vadesi, nakliye sorumluluğu, toptan-perakende farkı veya fire oranı tek tek yazılmaz; tüccarlar arası yerleşik teamül sözleşme şartı sayılır.',
    examples: {
      classic: 'Toptancıdan alınan malın belirli bir vade ile (ör. ay sonu veya haftalık taksitle) ödenmesi o çarşıda yerleşikse, peşin olduğu ayrıca şart edilmedikçe bu teamül geçerlidir.',
      modern: 'Uluslararası ticarette FOB/CIF teslim teamülleri veya sektördeki standart vade ve nakliye kuralları tüccarlar arasında bağlayıcıdır.'
    },
    exception: 'Taraflardan biri tüccar değilse (sıradan tüketiciyse) bilmediği meslek içi gizli teamülle sorumlu tutulamaz.',
    related: [36, 43, 45]
  },
  {
    no: 45,
    category: 'orf',
    arabic: 'التَّعْيِينُ بِالْعُرْفِ كَالتَّعْيِينِ بِالنَّصِّ',
    translit: 'et-Ta’yînu bi’l-urfi ke’t-ta’yîni bi’n-nass',
    ottoman: 'Örf ile ta’yîn, nass ile ta’yîn gibidir.',
    turkish: 'Örf tarafından belirlenen sınır ve ölçü, açık sözle (nass/metin ile) belirlenmiş gibidir.',
    evidence: 'Madde 36 ve 43’ün tamamlayıcısıdır.',
    commentary:
      'Buradaki "nass" kelimesi sözleşme veya kanun metnindeki açık ifade demektir. Bir işin sınırı sözleşmede açıkça yazılmamış olsa bile örf onu net biçimde çiziyorsa, sanki açıkça yazılmış gibi bağlayıcıdır.',
    examples: {
      classic: 'Bir kimse başkasına "şu dükkânı kirala" dediğinde dükkânın hangi amaçla kullanılabileceği örfen bellidir; zararlı veya aykırı bir iş koluna kiralanamaz.',
      modern: 'Bir apartman dairesi "konut" olarak kiralandığında, yazılı olmasa bile gece yarısı gürültü yapmama ve komşuluk sınırları örfen belirlenmiştir.'
    },
    exception: 'Şer’î nassa (Kur’an/Sünnet’e) aykırı bir örf bu kapsama girmez.',
    related: [36, 43, 44]
  },
  {
    no: 46,
    category: 'akit_beyan',
    arabic: 'إِذَا تَعَارَضَ الْمَانِعُ وَالْمُقْتَضِي يُقَدَّمُ الْمَانِعُ',
    translit: 'İzâ teârada’l-mâni’u ve’l-muktedî yukaddemu’l-mâni’',
    ottoman: 'Mâni’ ve muktezî teâruz ettikte mâni’ takdîm olunur.',
    turkish: 'Bir işin yapılmasını gerektiren sebep (muktezî) ile yapılmasını yasaklayan engel (mâni’) çatıştığında, engelleyici hüküm öne alınır.',
    evidence: 'Def’-i mefâsidin (Madde 30) ve haram-helâl çatışmasında haramın öne geçmesi ilkesinin uzantısıdır.',
    commentary:
      'Bir tasarrufta hem izin veren hem yasaklayan iki güçlü sebep aynı anda bulunursa ihtiyat gereği yasaklayan (mâni’) tercih edilir.',
    examples: {
      classic: 'Bir kişi kendi malını satma yetkisine sahiptir (muktezî), ancak mal başkasının borcu için rehin verilmişse (mâni’) rehin alanın izni olmadan satamaz.',
      modern: 'Bir ortak şirkette yetkili olsa bile, şahsî çıkar çatışması (mâni’) bulunan bir ihalede tek başına karar veremez.'
    },
    exception: 'Engelleyici sebep geçici olup ortadan kalktığında hak geri döner (Madde 24).',
    related: [24, 30]
  },
  {
    no: 47,
    category: 'akit_beyan',
    arabic: 'التَّابِعُ تَابِعٌ',
    translit: 'et-Tâbi’u tâbi’un',
    ottoman: 'Vücûdda bir şeye tâbi’ olan, hükümde dahi ona tâbi’ olur.',
    turkish: 'Varlık bakımından bir asla bağlı (eklenti) olan şey, hukukî hükümde de o asla bağlıdır.',
    evidence: 'Eklentilerin (teferruatın) asıl malla birlikte işlem görmesi kuralı.',
    commentary:
      'Hukukta "asıl" ile ona bağlı "tâbi" (eklenti/teferruat) ayrımı yapılır. Asıl mal satıldığında, kiralandığında veya bağışlandığında, ona ayrılmaz biçimde bağlı olan parçalar ayrıca zikredilmese bile işleme dâhil olur.',
    examples: {
      classic: 'Bir ev satıldığında kapıları, pencereleri ve anahtarları ayrıca söylenmese de satışa dâhil olur; gebe bir hayvan satıldığında karnındaki yavru anasına tâbi olarak alıcıya geçer.',
      modern: 'Bir otomobil satıldığında yedek anahtarı, stepnesi ve ruhsatı asla tâbi olduğu için alıcıya devredilir.'
    },
    exception: 'Taraflar eklentiyi sözleşmede açıkça hariç tutarlarsa (istisna) o eklenti devredilmez.',
    related: [48, 49, 50]
  },
  {
    no: 48,
    category: 'akit_beyan',
    arabic: 'التَّابِعُ لَا يُفْرَدُ بِالْحُكْمِ',
    translit: 'et-Tâbi’u lâ yüfredü bi’l-hükm',
    ottoman: 'Tâbi’ olan şeye ayrıca hüküm verilmez.',
    turkish: 'Bir asla bağlı olan eklentiye, aslından bağımsız olarak tek başına ayrı bir hukukî işlem yapılmaz.',
    evidence: 'Madde 47’nin doğrudan sonucudur.',
    commentary:
      'Aslından ayrıldığında tek başına varlığı ve kullanımı mümkün olmayan eklentiler, aslından koparılarak ayrı satış veya sözleşme konusu yapılamaz.',
    examples: {
      classic: 'Gebe bir hayvanın karnındaki doğmamış yavru, anasından ayrı olarak tek başına satılamaz; bir evin geçit hakkı evden koparılıp yabancıya ayrı satılamaz.',
      modern: 'Bir apartman dairesine tahsisli ortak otopark payı, daireden bağımsız olarak apartman dışındaki üçüncü bir kişiye ayrı satılamaz.'
    },
    exception: 'Eklenti aslından fiilen ayrılıp bağımsız bir mal hâline gelirse (ör. yavru doğarsa, meyve toplanırsa) artık ayrı işlem görebilir.',
    related: [47, 49, 50]
  },
  {
    no: 49,
    category: 'akit_beyan',
    arabic: 'مَنْ مَلَكَ شَيْئًا مَلَكَ مَا هُوَ مِنْ ضَرُورَاتِهِ',
    translit: 'Men meleke şey’en meleke mâ hüve min darûrâtihî',
    ottoman: 'Bir şeye mâlik olan kimse onun zarûriyyâtından olan şeye dahi mâlik olur.',
    turkish: 'Bir mala sahip olan kimse, o maldan yararlanabilmek için zorunlu olan hak ve unsurlara da sahip olur.',
    evidence: 'Madde 47’nin mülkiyet ve yararlanma hakkı boyutudur.',
    commentary:
      'Bir malı satın alan kişinin, o malı kullanabilmesi için olmazsa olmaz haklar ayrıca konuşulmasa bile ona geçer; aksi hâlde satın alma anlamsız kalır.',
    examples: {
      classic: 'Bir evi satın alan kimse o eve girip çıkmak için zorunlu olan yola (geçit hakkına), bir kuyuyu satın alan da su çekmek için etrafındaki zorunlu alana (harîm) sahip olur.',
      modern: 'Bir yazılımın ticari kullanım lisansını satın alan kurum, o yazılımı çalıştırmak için zorunlu olan temel kurulum dosyalarına ve erişim anahtarına da hak kazanır.'
    },
    exception: 'Zorunlu olmayan, sadece lüks/ekstra nitelikteki unsurlar sözleşmede belirtilmedikçe kendiliğinden dâhil olmaz.',
    related: [47, 48, 50]
  },
  {
    no: 50,
    category: 'akit_beyan',
    arabic: 'إِذَا سَقَطَ الْأَصْلُ سَقَطَ الْفَرْعُ',
    translit: 'İzâ sekata’l-aslu sekata’l-fer’',
    ottoman: 'Asıl sâkıt oldukta fer’ dahi sâkıt olur.',
    turkish: 'Asıl hak veya borç ortadan kalktığında, ona bağlı olan yan hak ve yükümlülükler (fer’) de ortadan kalkar.',
    evidence: 'Asıl-fer’ mantığı: Temel yıkılınca üzerine kurulu bina da düşer.',
    commentary:
      'Borçlar hukukunun temel direklerindendir. Asıl borç ödendiğinde veya ibra edildiğinde, o borca bağlı kefalet, rehin ve ipotek de kendiliğinden düşer.',
    examples: {
      classic: 'Alacaklı asıl borçluyu ibra ederse (borcunu bağışlarsa), o borca kefil olan kişinin kefaleti ve verilen rehin de otomatik olarak düşer.',
      modern: 'Ana kredi borcu tamamen kapatıldığında, o borç için konulmuş ipotek ve kefalet yükümlülüğü de sona erer.'
    },
    exception: 'Tersi geçerli değildir: Fer’in (ör. kefaletin) düşmesi asıl borcu düşürmez.',
    related: [47, 51, 52]
  }
]
