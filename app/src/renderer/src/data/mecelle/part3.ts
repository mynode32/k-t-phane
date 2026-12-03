import type { MecelleArticle } from './types'

export const MECELLE_PART_3: MecelleArticle[] = [
  {
    no: 51,
    category: 'akit_beyan',
    arabic: 'السَّاقِطُ لَا يَعُودُ كَمَا أَنَّ الْمَعْدُومَ لَا يَعُودُ',
    translit: 'es-Sâkıtu lâ yeûdu kemâ enne’l-ma’dûme lâ yeûd',
    ottoman: 'Sâkıt olan şey avdet etmez; ya’ni giden geri gelmez.',
    turkish: 'Bir kez kesin olarak düşmüş veya feragat edilmiş bir hak, artık tek taraflı pişmanlıkla geri dönmez.',
    evidence: 'Hukukî kesinlik ve hakların istikrarı ilkesi.',
    commentary:
      'Kişi kendi iradesiyle bir hakkından (alacak, şuf’a, muhayyerlik) vazgeçip onu düşürdüğünde o hak artık yok hükmündedir. Sonradan "vazgeçtim, hakkımı geri istiyorum" diyemez.',
    examples: {
      classic: 'Alacaklı borçluyu ibra ettikten (borcunu sildikten) sonra pişman olup "ibradan döndüm, paramı ver" diyemez.',
      modern: 'Önalım (şuf’a) hakkından yazılı feragat eden hissedar, satış bittikten sonra fikrini değiştirip o hakkı yeniden canlandıramaz.'
    },
    exception: 'Geçici bir engel yüzünden askıya alınmış haklar düşmüş sayılmaz; engel kalkınca geri döner (Madde 24).',
    related: [24, 50, 52]
  },
  {
    no: 52,
    category: 'akit_beyan',
    arabic: 'إِذَا بَطَلَ الشَّيْءُ بَطَلَ مَا فِي ضِمْنِهِ',
    translit: 'İzâ betale’ş-şey’u betale mâ fî dımnihî',
    ottoman: 'Bir şey bâtıl oldukta anın zımnındaki şey dahi bâtıl olur.',
    turkish: 'Ana işlem geçersiz (bâtıl) olduğunda, onun içine bağlı olarak konulmuş yan hükümler de geçersiz olur.',
    evidence: 'Madde 50’nin butlan (geçersizlik) hâlindeki uygulamasıdır.',
    commentary:
      'Bir sözleşme baştan geçersizse, o sözleşmeye dayanılarak yapılan ibra, şart veya ek taahhütler de kendiliğinden geçersiz hâle gelir.',
    examples: {
      classic: 'Bir satış akdi sonradan mahkemece bâtıl sayılırsa, o satışın bedeli üzerine yapılmış kefalet veya ibra da geçersiz olur.',
      modern: 'Hukuken geçersiz sayılan bir taşınmaz satış vaadi sözleşmesine bağlı cezaî şart da geçerliliğini yitirir.'
    },
    exception: 'Asıl sözleşmeden bağımsız olarak ayrı bir sebebe dayanan ikrarlar (ör. borç ikrarı) kendi şartları içinde değerlendirilir.',
    related: [50, 51, 53]
  },
  {
    no: 53,
    category: 'akit_beyan',
    arabic: 'إِذَا بَطَلَ الْأَصْلُ يُصَارُ إِلَى الْبَدَلِ',
    translit: 'İzâ betale’l-aslu yusâru ile’l-bedel',
    ottoman: 'Aslın îfâsı kâbil olmadıkta bedeline gidilir.',
    turkish: 'Asıl borcun veya malın aynen teslimi imkânsız hâle geldiğinde, onun bedeline (tazminat/kıymetine) gidilir.',
    evidence: 'Hakların zayi olmaması ve tazminat hukukunun temel kuralı.',
    commentary:
      'Gasp edilen, emanette kusurla telef olan veya iadesi gereken bir mal yok olmuşsa, hak sahibinin hakkı kaybolmaz; malın misli (benzeri) veya piyasa değeri (kıymeti) ödenir.',
    examples: {
      classic: 'Gasp edilen bir at telef olursa, aynen iadesi mümkün olmadığından gâsıb atın kıymetini bedel olarak öder.',
      modern: 'Kargo şirketinin kusuruyla kırılıp kullanılamaz hâle gelen ürünün aynen teslimi mümkün olmadığından fatura bedeli tazmin edilir.'
    },
    exception: 'Kusursuz emanetçinin (emînin) elinde semavî âfetle telef olan malda ne asıl ne bedel ödenir.',
    related: [20, 52, 91]
  },
  {
    no: 54,
    category: 'akit_beyan',
    arabic: 'يُغْتَفَرُ فِي التَّوَابِعِ مَا لَا يُغْتَفَرُ فِي غَيْرِهَا',
    translit: 'Yugteferu fi’t-tevâbi’i mâ lâ yugteferu fî gayrihâ',
    ottoman: 'Bizzat tecvîz olunmayan şey bi’t-tebe’ tecvîz olunabilir.',
    turkish: 'Tek başına (müstakil olarak) yapılması câiz olmayan bir işlem, asıl bir işleme bağlı (tâbi) olarak câiz görülebilir.',
    evidence: 'Madde 47 ve 48’in kolaylaştırıcı boyutudur; küçük belirsizlikler (garar-ı yesîr) asıl akde tâbi olduğunda affedilir.',
    commentary:
      'Bir şey kendi başına sözleşme konusu edildiğinde belirsizlik (garar) yüzünden câiz olmayabilir; ama asıl malın parçası olarak ona tâbi biçimde satıldığında bu belirsizlik tolere edilir.',
    examples: {
      classic: 'Evin temeli veya gebe hayvanın karnındaki yavru tek başına satılamaz; ama evle veya anne hayvanla birlikte tâbi olarak satılması câizdir.',
      modern: 'Bir şirketin tüm varlıklarıyla devrinde, tek tek sayılması güç olan küçük sarf malzemeleri asıl devir sözleşmesine tâbi olarak geçerli biçimde devredilir.'
    },
    exception: 'Açıkça haram olan bir unsur (ör. içki/domuz) asla tâbi kılınarak helâl hâle getirilemez.',
    related: [47, 48, 55]
  },
  {
    no: 55,
    category: 'akit_beyan',
    arabic: 'يُغْتَفَرُ فِي الْبَقَاءِ مَا لَا يُغْتَفَرُ فِي الِابْتِدَاءِ',
    translit: 'Yugteferu fi’l-bekâi mâ lâ yugteferu fi’l-ibtidâ',
    ottoman: 'İbtidâen tecvîz olunmayan şey bekâen tecvîz olunabilir.',
    turkish: 'Başlangıçta (kuruluşta) câiz görülmeyen bazı durumlar, mevcut bir hukukî ilişkinin devamında (bekâsında) câiz görülebilir.',
    evidence: 'Mevcut düzeni ve akitlerin devamlılığını koruma ilkesi.',
    commentary:
      'İslam hukukunda bir akdi yeniden kurmak (ibtidâ) daha sıkı şartlara tabidir; kurulmuş bir akdi devam ettirmek (bekâ) ise istikrarı korumak için daha esnektir.',
    examples: {
      classic: 'Hisseli bir malı başlangıçta ortak pay olarak hibe etmek Hanefîlerde geçerli değildir; ama tam olarak hibe edildikten sonra bir kısmı başkasına ait çıksa kalan hisse üzerindeki hibe devam eder.',
      modern: 'Kurulurken belli şekil şartlarına bağlı bir ortaklıkta, sonradan ortaya çıkan küçük bir eksiklik ortaklığı anında feshetmez; devamı korunur.'
    },
    exception: 'Devamı açık harama dönüşen durumlar (ör. evli eşlerin sonradan süt kardeş olduğunun ortaya çıkması) bekâen de sürdürülemez.',
    related: [54, 56]
  },
  {
    no: 56,
    category: 'akit_beyan',
    arabic: 'الْبَقَاءُ أَسْهَلُ مِنَ الِابْتِدَاءِ',
    translit: 'el-Bekâu eshelü mine’l-ibtidâ',
    ottoman: 'Bekâ ibtidâdan esheldir.',
    turkish: 'Mevcut bir durumu veya sözleşmeyi devam ettirmek, onu sıfırdan kurmaktan daha kolaydır.',
    evidence: 'Madde 55’in özlü ve genel ifadesidir.',
    commentary:
      'Hukukî ilişkilerin bozulup yeniden kurulması toplumda maliyet ve kriz doğurur; bu yüzden hukuk, kurulmuş bir ilişkinin devamını daima kolaylaştırır.',
    examples: {
      classic: 'Ziraat kira süresi ekin henüz olgunlaşmadan dolarsa, ekin biçilinceye kadar kira emsal bedelle devam ettirilir.',
      modern: 'Süresi dolan konut kira sözleşmesinin yeni bir sözleşme yazılmadan kendiliğinden aynı şartlarla bir yıl daha uzaması.'
    },
    exception: 'Taraflardan biri kanunî süresi içinde açıkça fesih bildirimi yaparsa bekâ sona erer.',
    related: [55, 5]
  },
  {
    no: 57,
    category: 'akit_beyan',
    arabic: 'لَا يَتِمُّ التَّبَرُّعُ إِلَّا بِالْقَبْضِ',
    translit: 'Lâ yetimmü’t-teberru’u illâ bi’l-kabd',
    ottoman: 'Teberru’ ancak kabz ile tamam olur.',
    turkish: 'Bağışlama (hibe), vakıf ve karşılıksız yardımlar ancak malın fiilen teslim alınması (kabz) ile kesinleşir.',
    evidence: 'Hz. Ebû Bekir’in (r.a.) Hz. Âişe’ye (r.a.) bağışlayıp henüz teslim etmediği hurmalıkla ilgili meşhur uygulaması (Muvatta, Akdiye 40).',
    commentary:
      'Satım akdi sadece sözle (îcab-kabul) tamamlanır; ancak karşılıksız bağışta (teberru’) bağışlayanın sonradan pişmanlık veya fevrî karar riskini önlemek için Hanefî mezhebi malın teslim edilmesini (kabz) tamamlayıcı şart görür.',
    examples: {
      classic: 'Bir kimse "şu saatimi sana hediye ettim" dese ama henüz teslim etmeden ölse veya vazgeçse, teslim (kabz) gerçekleşmediği için mülkiyet geçmemiştir.',
      modern: 'Sözlü olarak "evimi sana bağışladım" demekle mülkiyet geçmez; tapuda devir veya fiilî teslim gerçekleştiğinde bağış tamamlanır.'
    },
    exception: 'Vasiyet ölüme bağlı bir tasarruf olduğu için kabz vefattan sonra gerçekleşir.',
    related: [3, 58]
  },
  {
    no: 58,
    category: 'akit_beyan',
    arabic: 'التَّصَرُّفُ عَلَى الرَّعِيَّةِ مَنُوطٌ بِالْمَصْلَحَةِ',
    translit: 'et-Tasarrufu ale’r-ra’iyyeti menûtun bi’l-maslaha',
    ottoman: 'Raiyye, ya’ni tebaa üzerine tasarruf maslahata menûttur.',
    turkish: 'Yöneticilerin ve kamu görevlilerinin halk üzerindeki tüm yetki ve tasarrufları, kamu yararına (maslahata) bağlıdır.',
    evidence: 'Hz. Ömer’in (r.a.) "Ben Allah’ın malında yetimin velisi gibiyim" sözü ve Buhârî, Ahkâm 1 ("Hepiniz çobansınız ve güttüğünüzden sorumlusunuz").',
    commentary:
      'İslam kamu hukukunun ve hukuk devletinin anayasal ilkesidir. Devlet başkanı, vali, hâkim veya vakıf yöneticisi, kamu malı ve halk üzerinde keyfî davranamaz; sadece kamu yararına uygun kararları hukuken geçerlidir.',
    examples: {
      classic: 'Devlet başkanı, beytülmâlden (hazine) hak etmeyen birine keyfî bağış yapamaz veya kamu alacağını maslahat olmadan affedemez.',
      modern: 'Belediyenin veya bakanlığın bir kamu ihalesini veya imar kararını şahsî çıkar için değil, yalnızca kamu yararı ve adalet ölçüsünde vermesi zorunludur.'
    },
    exception: 'Kamu yararı gereği yapılan meşrû düzenlemeler (trafik, vergi, imar) geçerlidir ve bağlayıcıdır.',
    related: [26, 59]
  },
  {
    no: 59,
    category: 'akit_beyan',
    arabic: 'الْوِلَايَةُ الْخَاصَّةُ أَقْوَى مِنَ الْوِلَايَةِ الْعَامَّةِ',
    translit: 'el-Vilâyetü’l-hâssatü akvâ mine’l-vilâyeti’l-âmme',
    ottoman: 'Velâyet-i hâssa, velâyet-i âmmeden akvâdır.',
    turkish: 'Özel yetki (velâyet-i hâssa), genel yetkiden (velâyet-i âmme) daha güçlü ve önceliklidir.',
    evidence: 'Yetki hiyerarşisi: Doğrudan ilgili ve sorumlu olanın yetkisi genel makamdan önce gelir.',
    commentary:
      'Bir konuda özel olarak yetkili kılınmış bir kişi (ör. çocuğun babası, vakfın mütevellîsi, malın sahibi) varken, genel yetkili makam (hâkim/devlet) onun yerine doğrudan tasarrufta bulunamaz.',
    examples: {
      classic: 'Yetimin babası veya atanmış vasîsi varken hâkim yetimin malını onlardan habersiz satamaz; vakfın mütevellîsi varken hâkim doğrudan vakıf kiralaması yapamaz.',
      modern: 'Şirketin yetkili yönetim kurulu görev başındayken, mahkeme haklı bir fesih/kayyum sebebi olmadan şirketin günlük ticari kararlarına müdahale edemez.'
    },
    exception: 'Özel yetkili kişi görevini kötüye kullanırsa, ehliyetini kaybederse veya bulunamazsa genel yetkili (hâkim) devreye girer.',
    related: [58, 96]
  },
  {
    no: 60,
    category: 'akit_beyan',
    arabic: 'إِعْمَالُ الْكَلَامِ أَوْلَى مِنْ إِهْمَالِهِ',
    translit: 'İ’mâlü’l-kelâmi evlâ min ihmâlihî',
    ottoman: 'Kelâmın i’mâli ihmâlinden evlâdır.',
    turkish: 'Bir sözü geçerli bir anlama yorup hüküm doğurmasını sağlamak, onu anlamsız sayıp iptal etmekten önceliklidir.',
    evidence: 'Akıllı insanın sözü boş yere söylemeyeceği (sıyânet-i kelâm) prensibi.',
    commentary:
      'Sözleşme, vasiyet veya vakıf metinlerindeki bir cümle iki şekilde yorumlanabiliyorsa —biri geçersiz, diğeri geçerli bir anlam veriyorsa— hâkim sözü geçerli kılan yorumu esas alır.',
    examples: {
      classic: 'Bir kimse malını "çocuklarıma" vakfetse, öz çocuğu kalmamış ama torunları varsa, sözü boş bırakmamak için torunlara yorulur.',
      modern: 'Bir sözleşmede küçük bir yazım hatası bulunan madde, tamamen iptal edilmek yerine tarafların açıkça kastettiği geçerli hukukî anlama göre uygulanır.'
    },
    exception: 'Söz hiçbir makul hakiki veya mecazi anlama gelmiyorsa artık mecburen ihmâl edilir (Madde 62).',
    related: [12, 61, 62, 63]
  },
  {
    no: 61,
    category: 'akit_beyan',
    arabic: 'إِذَا تَعَذَّرَتِ الْحَقِيقَةُ يُصَارُ إِلَى الْمَجَازِ',
    translit: 'İzâ teazzarati’l-hakîkatü yusâru ile’l-mecâz',
    ottoman: 'Manâ-yı hakîkî müteazzir oldukta mecâza gidilir.',
    turkish: 'Bir sözü gerçek anlamıyla uygulamak imkânsız olduğunda, mecaz anlamı esas alınır.',
    evidence: 'Madde 12 ve Madde 60’ın köprüsüdür.',
    commentary:
      'Önce hakiki mana aranır (Madde 12); hakiki mana imkânsızsa sözü çöpe atmak yerine (Madde 60) mecazi anlama geçilir.',
    examples: {
      classic: 'Bir kimse "şu ağaçtan yemeyeceğim" diye yemin etse, ağacın odununu yemek imkânsız olduğundan mecazla "ağacın meyvesinden yemeyeceğim" anlamı verilir.',
      modern: 'Sözleşmede "bu proje masadan kalkmaz" gibi mecazi bir ifade kullanıldığında sözlük anlamı değil işin tamamlanacağı taahhüdü anlaşılır.'
    },
    exception: 'Hem hakiki hem mecazi mana imkânsızsa söz geçersiz sayılır (Madde 62).',
    related: [12, 40, 60, 62]
  },
  {
    no: 62,
    category: 'akit_beyan',
    arabic: 'إِذَا تَعَذَّرَ إِعْمَالُ الْكَلَامِ يُهْمَلُ',
    translit: 'İzâ teazzera i’mâlü’l-kelâmi yuhmel',
    ottoman: 'Bir kelâmın i’mâli mümkün olmaz ise ihmâl olunur.',
    turkish: 'Bir sözü ne gerçek ne de mecaz anlamıyla geçerli kılmak mümkün değilse o söz hükümsüz bırakılır.',
    evidence: 'Madde 60 ve 61’in doğal sınırıdır.',
    commentary:
      'Aklen, şer’an veya fiilen uygulanması imkânsız olan ifadeler hukukî sonuç doğurmaz ve yok hükmünde sayılır.',
    examples: {
      classic: 'Kendinden yaşça büyük bir kimse hakkında "bu benim öz oğlumdur" diye yapılan ikrar aklen imkânsız olduğundan geçersiz bırakılır.',
      modern: 'Mevcut olmayan, tamamen hayalî bir taşınmazın satışına dair sözleşme maddesi hükümsüzdür.'
    },
    exception: 'Sözün sadece bir kısmı imkânsızsa mümkün olan kısmı geçerliliğini koruyabilir.',
    related: [60, 61]
  },
  {
    no: 63,
    category: 'akit_beyan',
    arabic: 'ذِكْرُ بَعْضِ مَا لَا يَتَجَزَّأُ كَذِكْرِ كُلِّهِ',
    translit: 'Zikru ba’dı mâ lâ yetecezzeü ke-zikri küllihî',
    ottoman: 'Mütecezzî olmayan bir şeyin ba’zısını zikretmek küllünü zikretmek gibidir.',
    turkish: 'Bölünmesi mümkün olmayan bir hukukî durumun bir kısmından söz etmek, tamamından söz etmek hükmündedir.',
    evidence: 'Bölünemez hakların (şuf’a, kısas, talâk gibi) bütünlüğü ilkesi.',
    commentary:
      'Bazı hukukî hak ve fiiller parçalara ayrılamaz. Bunların yarısını veya bir kısmını ifade etmek, hukuken tamamını gerçekleştirmiş sayılır.',
    examples: {
      classic: 'Şuf’a (önalım) hakkı bölünemez; şefî’ "evin sadece yarısında şuf’a hakkımdan vazgeçtim" dese tamamından vazgeçmiş sayılır.',
      modern: 'Bölünemez tek bir borç ilişkisinden veya ortaklığın tek bir sözleşmesinden kısmen feragat edilemeyeceği hâllerde yapılan beyan bütünü kapsar.'
    },
    exception: 'Bölünebilen malî haklarda (ör. 1000 TL alacağın 400 TL’sini affetmek) kısmi işlem geçerlidir.',
    related: [60, 64]
  },
  {
    no: 64,
    category: 'akit_beyan',
    arabic: 'الْمُطْلَقُ يَجْرِي عَلَى إِطْلَاقِهِ مَا لَمْ يَقُمْ دَلِيلُ التَّقْيِيدِ نَصًّا أَوْ دَلَالَةً',
    translit: 'el-Mutlaku yecrî alâ ıtlâkıhî mâ lem yekum delîlü’t-takyîdi nassan ev delâleten',
    ottoman: 'Mutlak, ıtlâkı üzere cârî olur; eğer nassan yahut delâleten takyîd delili bulunmazsa.',
    turkish: 'Kayıt ve şart konulmadan genel olarak söylenen söz, açıkça veya örfen sınırlandırılmadıkça genel anlamıyla geçerlidir.',
    evidence: 'Hanefî fıkıh usulünün mutlak-mukayyed kuralıdır.',
    commentary:
      'Bir vekâlet veya sözleşme herhangi bir sınırlama olmaksızın verilmişse, tarafların sonradan "ben aslında sadece şunu kastetmiştim" demesiyle daraltılamaz; ancak örf veya açık metin sınır koymuşsa o sınır geçerlidir.',
    examples: {
      classic: 'Bir kişi vekiline "bana bir at satın al" dese (cinsini ve rengini kısıtlamadan), vekilin piyasa rayicine uygun herhangi bir atı alması geçerlidir.',
      modern: 'Genel tam yetkili bir vekâletnamede belirli bir kısıtlama yazılmamışsa vekil yetki kapsamındaki işlemleri yapabilir.'
    },
    exception: 'Aşırı aldatma (gabn-i fâhiş) ve örfe açık aykırılık her zaman delâleten sınır kabul edilir.',
    related: [13, 43, 65]
  },
  {
    no: 65,
    category: 'akit_beyan',
    arabic: 'الْوَصْفُ فِي الْحَاضِرِ لَغْوٌ وَفِي الْغَائِبِ مُعْتَبَرٌ',
    translit: 'el-Vasfu fi’l-hâdıri lagvün ve fi’l-gâibi mu’teber',
    ottoman: 'Hâzırdaki vasıf lağv ve gâibdeki vasıf muteberdir.',
    turkish: 'Göz önünde hazır bulunan bir mal için yapılan yanlış niteleme önemsizdir (işaret esastır); ortada olmayan (gâib) mal için söylenen nitelik ise bağlayıcıdır.',
    evidence: 'Gözle görmenin (işaretin) sözlü tariften daha kesin olması ilkesi.',
    commentary:
      'Alıcı malı bizzat karşısında görüp işaret ederek satın alıyorsa, satıcının rengini veya cinsini yanlış söylemesi satışa engel olmaz. Fakat mal ortamda yoksa alıcı tamamen satıcının tarifine güvendiği için söylenen vasıf şart sayılır.',
    examples: {
      classic: 'Satıcı önündeki kır atı işaret ederek "şu yağız atı sattım" dese satış kır at üzerinden geçerlidir. Ama ahırdaki görülmeyen atı "yağız" diye satıp kır çıkarsa alıcı akdi feshedebilir.',
      modern: 'Mağazada bizzat görüp inceleyerek alınan bir üründe katalogdaki renk adı önemsizdir; ama internetten fotoğraf/özellik açıklamasına bakarak alınan ürün farklı çıkarsa alıcı iade edebilir.'
    },
    exception: 'Hazır malın dış görünüşünden anlaşılamayan gizli cins farkı (ör. altın diye satılan kaplama yüzük) vasıf değil cins farkıdır ve satışı geçersiz kılar.',
    related: [64, 66]
  },
  {
    no: 66,
    category: 'akit_beyan',
    arabic: 'السُّؤَالُ مُعَادٌ فِي الْجَوَابِ',
    translit: 'es-Süâlü muâdün fi’l-cevâb',
    ottoman: 'Sual cevapta iâde olunmuş addolunur.',
    turkish: 'Sorulan bir soruya "evet" diye cevap vermek, sorudaki tüm ifadeleri aynen tekrar edip onaylamış sayılır.',
    evidence: 'Dil ve yargı usulünde îcab-kabul ve ikrar kuralı.',
    commentary:
      'İnsanlar konuşurken sorudaki bütün cümleyi tekrar etmez, sadece "evet" der. Hukuk bu kısa onayı, sorunun tamamını kapsayan tam bir beyan sayar.',
    examples: {
      classic: 'Hâkim davalıya "davacının senden 1000 kuruş alacağı var mı?" diye sorsa, davalı sadece "evet" dese, 1000 kuruş borcu tam olarak ikrar etmiş sayılır.',
      modern: 'Noterde veya dijital sözleşme onay ekranında "yukarıdaki tüm şartları okudum ve kabul ediyorum" sorusuna "Evet/Onayla" demek bütün maddeleri taahhüt etmek demektir.'
    },
    exception: 'Cevap veren kişi "evet ama şu şartla" diye kayıt düşerse o kayıt dikkate alınır.',
    related: [67, 79]
  },
  {
    no: 67,
    category: 'akit_beyan',
    arabic: 'لَا يُنْسَبُ إِلَى سَاكِتٍ قَوْلٌ وَلَكِنَّ السُّكُوتَ فِي مَعْرِضِ الْحَاجَةِ بَيَانٌ',
    translit: 'Lâ yünsebü ilâ sâkitin kavlün velâkinne’s-sükûte fî ma’rıdi’l-hâceti beyân',
    ottoman: 'Sâkite bir söz isnad olunmaz; lâkin ma’raz-ı hâcette sükût beyandır.',
    turkish: 'Kural olarak susan kimseye bir söz nispet edilemez; ancak konuşmanın gerekli olduğu (ihtiyaç) yerde susmak onay/beyan sayılır.',
    evidence: 'Sahîh-i Buhârî, Nikâh 42 (Bekâr kızın evlilik izni sorulduğunda susmasının rıza sayılması).',
    commentary:
      'İki yönlü çok ince bir kâidedir: (1) Bir kimse durup dururken yapılan bir teklife sessiz kalırsa "kabul etti" denilemez. (2) Fakat itiraz etmesi gereken hukukî bir durumda susması, rıza ve kabul anlamına gelir.',
    examples: {
      classic: 'Bir kimse başkasının kendi malını sattığını görüp ses çıkarmazsa bu susma satışa izin sayılmaz (ilk kısım). Ama şuf’a hakkı sahibi satışı duyup derhâl talep etmeyip susarsa hakkı düşer (ikinci kısım).',
      modern: 'Gönderilen bir reklam mesajına cevap vermemek sözleşme kurmaz; ama iş sözleşmesinde belirlenen ihbar süresinde itiraz etmeden çalışmaya devam etmek uzamayı kabul sayılır.'
    },
    exception: 'Korku, ikrah veya konuşma engeli sebebiyle susma asla rıza sayılmaz.',
    related: [13, 66, 68]
  },
  {
    no: 68,
    category: 'akit_beyan',
    arabic: 'دَلِيلُ الشَّيْءِ فِي الْأُمُورِ الْبَاطِنَةِ يَقُومُ مَقَامَهُ',
    translit: 'Delîlü’ş-şey’i fi’l-umûri’l-bâtıneti yekûmu makâmehû',
    ottoman: 'Umûr-ı bâtınada bir şeyin delili ol şeyin makamına kâim olur.',
    turkish: 'İç dünyaya ait olup doğrudan bilinemeyen (bâtınî) hususlarda, dışa yansıyan açık belirti ve delil o şeyin yerine geçer.',
    evidence: 'Hâkimlerin zahire göre hükmetmesi ilkesi (Buhârî, Şehâdât 27).',
    commentary:
      'İnsanların kalbindeki niyet, rıza, kasıt veya ölüm tehlikesi doğrudan görülemez. Hukuk, bunların dış dünyadaki somut göstergelerini (söz, imza, silah kullanma, fiilî davranış) esas alarak hüküm kurar.',
    examples: {
      classic: 'Bir kişinin kalbindeki öldürme kastı bilinemez; ancak öldürücü aletle (kılıç/silah) vurması kasten öldürmenin delili sayılır.',
      modern: 'Sözleşmeye rıza kalbî bir durumdur; ıslak imza veya elektronik onay bu iç rızanın dış delili olarak kabul edilir.'
    },
    exception: 'Dış belirti ikrah (zorlama) veya açık hile altında oluşmuşsa gerçek rızayı temsil etmez.',
    related: [2, 3, 69]
  },
  {
    no: 69,
    category: 'akit_beyan',
    arabic: 'الْكِتَابُ كَالْخِطَابِ',
    translit: 'el-Kitâbü ke’l-hitâb',
    ottoman: 'Mükâtebe muhâtaba gibidir.',
    turkish: 'Yazışma (yazılı irade beyanı), yüz yüze konuşma hükmündedir.',
    evidence: 'Hz. Peygamber’in (s.a.v.) devlet başkanlarına ve valilere mektuplarla tebliğ ve emir göndermesi.',
    commentary:
      'Uzak mesafedeki kişilerin mektup, telgraf veya günümüzde e-posta/mesaj yoluyla sözleşme kurabilmesinin hukukî temelidir. Yazılı beyan, sözlü beyanla aynı bağlayıcılığa sahiptir.',
    examples: {
      classic: 'Başka şehirdeki bir tüccara mektupla "şu malı şu fiyata sattım" yazmak, mektubu alanın kabulüyle geçerli bir satış akdi kurar.',
      modern: 'E-posta, KEP veya resmî mesajlaşma üzerinden yapılan teklif ve kabuller yazılı sözleşme hükmündedir.'
    },
    exception: 'Yazının gerçekten o kişiye ait olduğu (imza/doğrulama) şüpheliyse ispat gerekir.',
    related: [68, 70]
  },
  {
    no: 70,
    category: 'akit_beyan',
    arabic: 'الْإِشَارَاتُ الْمَعْهُودَةُ لِلْأَخْرَسِ كَالْبَيَانِ بِاللِّسَانِ',
    translit: 'el-İşârâtü’l-ma’hûdetü li’l-ahresi ke’l-beyâni bi’l-lisân',
    ottoman: 'Dilsizin işâret-i ma’hûdesi lisan ile beyan gibidir.',
    turkish: 'Konuşma engelli (dilsiz) kişinin herkesçe anlaşılan yerleşik işaretleri, sözlü beyan hükmündedir.',
    evidence: 'Kolaylık (Madde 17) ve engelli bireylerin hukukî ehliyetini koruma ilkesi.',
    commentary:
      'Konuşamayan bir kişinin satış, kira, nikâh, ikrar ve vasiyet gibi hukukî işlemlerini işaret diliyle yapabilmesini güvence altına alır.',
    examples: {
      classic: 'Konuşamayan bir kimsenin anlaşılır baş veya el işaretiyle satış teklifini kabul etmesi veya nikâha rıza göstermesi tamamen geçerlidir.',
      modern: 'İşitme/konuşma engelli vatandaşın yeminli işaret dili tercümanı eşliğinde mahkemede veya noterde yaptığı işlemler sözlü beyanla eşdeğerdir.'
    },
    exception: 'Konuşabilen bir kişinin (zaruret olmadan) sadece muğlak el işaretiyle ciddi hukukî beyanda bulunması bu kapsama girmez.',
    related: [17, 69]
  },
  {
    no: 71,
    category: 'akit_beyan',
    arabic: 'يُقْبَلُ قَوْلُ الْمُتَرْجِمِ مُطْلَقًا',
    translit: 'Yukbelü kavlü’l-mütercimi mutlakan',
    ottoman: 'Tercümanın kavli her hususta kabul olunur.',
    turkish: 'Güvenilir ve ehliyetli tercümanın çevirisi, yargı ve hukukî işlemlerde geçerli kabul edilir.',
    evidence: 'Hz. Peygamber’in (s.a.v.) Zeyd b. Sâbit’e (r.a.) Süryanice/İbranice öğrenmesini emredip tek başına tercümanlığını kabul etmesi (Buhârî, Ahkâm 40).',
    commentary:
      'Farklı dilleri konuşan tarafların mahkemede haklarını arayabilmesi için adil ve ehil bir tercümanın sözüne itibar edilir. İmâm-ı Âzam’a göre tek bir adil tercüman yeterlidir.',
    examples: {
      classic: 'Mahkemede Arapça veya Türkçe bilmeyen bir yabancının ifadesini aktaran güvenilir tercümanın beyanı esas alınarak hüküm verilir.',
      modern: 'Yeminli tercüman tarafından çevrilen yabancı dildeki ticari sözleşmeler ve mahkeme ifadeleri hukuken geçerlidir.'
    },
    exception: 'Tercümanın yalan söylediği veya ağır çeviri hatası yaptığı ispatlanırsa çeviri reddedilir.',
    related: [70, 76]
  },
  {
    no: 72,
    category: 'akit_beyan',
    arabic: 'لَا عِبْرَةَ بِالظَّنِّ الْبَيِّنِ خَطَؤُهُ',
    translit: 'Lâ ibrete bi’z-zanni’l-beyyini hatauhû',
    ottoman: 'Hatası zâhir olan zanna itibar yoktur.',
    turkish: 'Yanlış olduğu açıkça ortaya çıkan zanna (varsayıma) dayanılarak yapılan işlem geçersizdir.',
    evidence: 'Gerçeğin (yakînin) ortaya çıkmasıyla hatalı varsayımın düşmesi ilkesi.',
    commentary:
      'İnsan bazen bir şeyi doğru zannederek ödeme yapar veya karar verir. Sonradan o zannın tamamen yanlış olduğu kesin olarak anlaşılırsa, hatalı zanna dayalı sonuç düzeltilir.',
    examples: {
      classic: 'Bir kimse kendine borçlu sandığı (veya kendi borçlu olduğunu sandığı) kişiye para ödese, sonra hiç borcu olmadığı ortaya çıksa ödediğini geri alır.',
      modern: 'Yanlış IBAN’a veya mükerrer fatura zannıyla fazladan yapılan banka ödemesi sebepsiz zenginleşme gereği iade edilir.'
    },
    exception: 'Mahkemece kesinleşmiş sulh/ibra veya zaman aşımına uğramış özel hükümler kendi kurallarına tabidir.',
    related: [4, 73, 74]
  },
  {
    no: 73,
    category: 'ispat_yargi',
    arabic: 'لَا حُجَّةَ مَعَ الِاحْتِمَالِ النَّاشِئِ عَنْ دَلِيلٍ',
    translit: 'Lâ huccete mea’l-ihtimâli’n-nâşi’i an delîl',
    ottoman: 'Senede müstenid olan ihtimal ile hüccet yoktur.',
    turkish: 'Makul ve somut bir delile dayanan ciddî bir şüphe (töhmet/ihtimal) varsa, o beyan kesin delil sayılmaz.',
    evidence: 'Şahitlikte ve ikrarda tarafsızlık ve güvenilirlik şartı.',
    commentary:
      'Sırf kuruntu olan ihtimal delili bozmaz (Madde 74); ama somut bir sebebe (ör. akrabalık çıkarı, mirasçıyı kayırma) dayanan ciddî şüphe, ikrarın veya şahitliğin hüccet gücünü düşürür.',
    examples: {
      classic: 'Ölüm hastalığındaki (maraz-ı mevt) bir kişinin, diğer mirasçılardan mal kaçırma şüphesi altında mirasçılarından birine "sana şu kadar borcum var" diye ikrarda bulunması diğer mirasçıların onayı olmadan geçerli sayılmaz.',
      modern: 'Bir davada davacıyla doğrudan ortak ticari çıkarı bulunan kişinin şahitliği tarafsızlık şüphesi sebebiyle tek başına kesin delil kabul edilmez.'
    },
    exception: 'Hiçbir somut dayanağı olmayan sırf zihnî ihtimal ve kuruntu delili çürütmez (Madde 74).',
    related: [72, 74, 79]
  },
  {
    no: 74,
    category: 'ispat_yargi',
    arabic: 'لَا عِبْرَةَ لِلتَّوَهُّمِ',
    translit: 'Lâ ibrete li’t-tevehhüm',
    ottoman: 'Tevehhüme itibar yoktur.',
    turkish: 'Delile dayanmayan kuruntu, vesvese ve zayıf vehimlere hukuken itibar edilmez.',
    evidence: 'Yûnus 10/36 ("Zan, hakikat karşısında hiçbir şey ifade etmez") ve Madde 4.',
    commentary:
      'Hukuk somut olgular ve makul delillerle yürür. "Ya şöyle olduysa" şeklindeki dayanaksız kuruntularla ne bir kimsenin hakkı engellenir ne de verilmiş hüküm geciktirilir.',
    examples: {
      classic: 'Bir şahit adil ve güvenilir olduğu hâlde, karşı tarafın "belki yalan söylüyordur" diye delilsiz vehim ileri sürmesi şahitliği düşürmez.',
      modern: 'Bir binanın yıkılacağına dair teknik hiçbir rapor yokken sırf şahsî kuruntuyla komşunun mülkiyet hakkı kısıtlanamaz.'
    },
    exception: 'Vehim değil de somut emareye dayanan ciddî ihtimal varsa Madde 73 devreye girer.',
    related: [4, 38, 73]
  },
  {
    no: 75,
    category: 'ispat_yargi',
    arabic: 'الثَّابِتُ بِالْبُرْهَانِ كَالثَّابِتِ بِالْعِيَانِ',
    translit: 'es-Sâbitü bi’l-bürhâni ke’s-sâbiti bi’l-ıyân',
    ottoman: 'Bürhan ile sabit olan şey, ıyânen sabit gibidir.',
    turkish: 'Kesin ve geçerli hukukî delille (bürhan/beyyine) ispat edilen gerçek, gözle görülmüş (ıyânen) gibidir.',
    evidence: 'Yargıda şahitlik ve kesin belgelerin bağlayıcılığı (Bakara 2/282).',
    commentary:
      'Hâkim her olayı bizzat gözüyle göremez. Hukukun öngördüğü kesin ispat vasıtalarıyla (adil şahitler, resmî senet, bilirkişi) sabit olan bir olgu, sanki mahkeme huzurunda gözle görülmüş gibi kesin hükme esas olur.',
    examples: {
      classic: 'İki adil şahidin beyanıyla bir borcun veya satışın ispat edilmesi, hâkimin o satışı bizzat görmesi gibi kesin hüküm doğurur.',
      modern: 'Banka dekontu, noter senedi veya kamera kaydıyla sabit olan bir ödeme, gözle görülmüş kesin delil hükmündedir.'
    },
    exception: 'Delilin sahte olduğu (sahtecilik/yalan şahitlik) sonradan ispatlanırsa hüküm bozulur.',
    related: [76, 77, 78]
  }
]
