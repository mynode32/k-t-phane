import type { MecelleArticle } from './types'

export const MECELLE_PART_4: MecelleArticle[] = [
  {
    no: 76,
    category: 'ispat_yargi',
    arabic: 'الْبَيِّنَةُ لِلْمُدَّعِي وَالْيَمِينُ عَلَى مَنْ أَنْكَرَ',
    translit: 'el-Beyyinetü li’l-müddeî ve’l-yemînu alâ men enker',
    ottoman: 'Beyyine müddeî için ve yemîn münkir üzerinedir.',
    turkish: 'İddiasını delille ispat etmek davacıya, iddiayı inkâr edip delil bulunmadığında yemin etmek ise davalıya düşer.',
    evidence: 'Sahîh-i Buhârî, Rehn 6; Tirmizî, Ahkâm 12 (Hz. Peygamber’in doğrudan yargılama usulü hadisi).',
    commentary:
      'İslam yargılama hukukunun temel direğidir. Madde 8 (berâet-i zimmet) gereği herkes başlangıçta borçsuz sayıldığı için, bu olağan durumun aksini iddia eden (davacı) delil (beyyine) getirmek zorundadır; davalıdan "borçsuz olduğunu ispatla" istenmez, sadece yemin teklif edilebilir.',
    examples: {
      classic: 'Bir kişi başkasından 500 altın alacağı olduğunu iddia etse, davacı şahit/senet getirir; getiremezse davalı "borcum yoktur" diye yemin edip davadan kurtulur.',
      modern: 'Alacak davasında ispat yükü davacıdadır; fatura, sözleşme veya banka kaydı sunamazsa davalının borçsuzluğu esas alınır.'
    },
    exception: 'Davalı, asıl borcu kabul edip "ama ödedim / ibra edildim" diye yeni bir savunma (def’î) ileri sürerse artık bu yeni iddianın davacısı konumuna geçer ve ödemeyi kendisi ispatlar.',
    related: [8, 75, 77, 78, 79]
  },
  {
    no: 77,
    category: 'ispat_yargi',
    arabic: 'الْبَيِّنَةُ لِإِثْبَاتِ خِلَافِ الظَّاهِرِ وَالْيَمِينُ لِإِبْقَاءِ الْأَصْلِ',
    translit: 'el-Beyyinetü li-isbâti hilâfi’z-zâhiri ve’l-yemînu li-ibkâi’l-asl',
    ottoman: 'Beyyine hilâf-ı zâhiri ispat için ve yemîn aslı ibkâ içindir.',
    turkish: 'Delil (beyyine), görünen olağan durumun aksini ispatlamak için; yemin ise mevcut asıl hâli korumak için istenir.',
    evidence: 'Madde 76’nın hikmet ve gerekçesini açıklayan kâidedir.',
    commentary:
      'Davacı ile davalıyı birbirinden ayıran gerçek ölçü, kimin önce mahkemeye başvurduğu değil, kimin "olağan/zâhir hâlin aksini" iddia ettiğidir. Zâhire aykırı iddiayı öne süren beyyine getirir; zâhiri savunan yeminle korunur.',
    examples: {
      classic: 'Emanetçi "emanet mal kusurum olmadan yandı" dese asıl olan emanetçinin eminliğidir (yemin eder); mal sahibi "sen kasten yaktın" diyorsa zâhirin aksini iddia ettiği için delil getirir.',
      modern: 'Kiracı "kirayı ödedim" dediğinde borç ilişkisinin devamı zâhir olduğundan ödemeyi dekontla ispatlamak kiracıya düşer.'
    },
    exception: 'Özel kanunî karinelerin bulunduğu durumlarda ispat yükü kanun gereği yer değiştirebilir.',
    related: [4, 8, 76, 78]
  },
  {
    no: 78,
    category: 'ispat_yargi',
    arabic: 'الْبَيِّنَةُ حُجَّةٌ مُتَعَدِّيَةٌ وَالْإِقْرَارُ حُجَّةٌ قَاصِرَةٌ',
    translit: 'el-Beyyinetü huccetün müteaddiyetün ve’l-ikrâru huccetün kâsıra',
    ottoman: 'Beyyine hüccet-i müteaddiye ve ikrar hüccet-i kâsıradır.',
    turkish: 'Şahitlik ve belge gibi deliller (beyyine) ilgili üçüncü kişileri de bağlar; kişinin kendi itirafı (ikrar) ise yalnızca kendisini bağlar, başkasına zarar vermez.',
    evidence: 'En’âm 6/164 ("Hiçbir kimse başkasının yükünü taşımaz") ve yargılama adaleti.',
    commentary:
      'Çok kritik bir yargı ayrımıdır: Bir borç veya mülkiyet kesin delille (beyyine) ispatlanırsa kefil, mirasçı ve diğer ilgililer için de geçerli olur. Ama bir kişi sadece kendi sözüyle itirafta bulunursa (ikrar), bu itiraf sadece kendisini bağlar; başkasının hakkını düşürmez.',
    examples: {
      classic: 'Mirasçılardan biri "babamın filana borcu vardı" diye ikrar etse bu sadece kendi miras payını bağlar; diğer mirasçıların payından kesilmez. Ama alacaklı borcu şahit/senetle (beyyine) ispatlarsa tüm terekeden ödenir.',
      modern: 'İki ortaktan birinin mahkemede kendi başına yaptığı borç ikrarı diğer ortağı şahsen bağlamaz; ancak şirketin imzalı faturası/sözleşmesi (beyyine) şirketi bağlar.'
    },
    exception: 'Temsil ve vekâlet yetkisi dâhilinde usulüne uygun yapılan resmî beyanlar temsil yetkisi sınırında sonuç doğurur.',
    related: [76, 79, 80]
  },
  {
    no: 79,
    category: 'ispat_yargi',
    arabic: 'الْمَرْءُ مُؤَاخَذٌ بِإِقْرَارِهِ',
    translit: 'el-Mer’u müâhazün bi-ikrârihî',
    ottoman: 'Kişi ikrarıyla muâheze olunur.',
    turkish: 'Akıl baliğ her insan, kendi aleyhine yaptığı serbest ve açık ikrarla (itirafla) bağlanır ve sorumlu tutulur.',
    evidence: 'Nisâ 4/135 ("Kendinizin aleyhine bile olsa adaletle şahitlik edin"); ikrar, delillerin en güçlüsü (seyyidü’l-edille) sayılır.',
    commentary:
      'Hiçbir akıllı insan durup dururken kendi aleyhine yalan söylemez. Bu nedenle baskı altında olmadan yapılan açık bir ikrar kesin delil sayılır ve kişi sonradan "vazgeçtim" diyerek ikrarından dönemez.',
    examples: {
      classic: 'Bir kimse mahkemede "filana 500 dirhem borcum vardır" diye ikrar ettikten sonra, "aslında yoktu, öylesine söyledim" diyerek borçtan kurtulamaz.',
      modern: 'Trafik kazasında veya ticari mutabakatta yazılı olarak kusurunu/borcunu kabul eden kişi bu ikrarıyla bağlıdır.'
    },
    exception: 'İkrah (zorlama/tehdit) altında alınan, akıl hastalığı veya küçüklük hâlinde yapılan ya da açıkça gerçekle çelişen (Madde 62) ikrarlar geçersizdir.',
    related: [66, 73, 78, 80]
  },
  {
    no: 80,
    category: 'ispat_yargi',
    arabic: 'لَا حُجَّةَ مَعَ التَّنَاقُضِ وَلَكِنْ لَا يَخْتَلُّ مَعَهُ حُكْمُ الْحَاكِمِ',
    translit: 'Lâ huccete mea’t-tenâkuzi velâkin lâ yahtellü meahû hükmü’l-hâkim',
    ottoman: 'Tenâkuz ile hüccet kalmaz; lâkin bununla hâkimin hükmüne halel gelmez.',
    turkish: 'Birbiriyle çelişen (tenâkuzlu) iddia ve şahitlikler delil değerini kaybeder; ancak daha önce delile dayanarak verilmiş mahkeme hükmü sonradan çıkan çelişkiyle bozulmaz.',
    evidence: 'Yargı tutarlılığı ve kesin hüküm güvenliği ilkesi.',
    commentary:
      'Bir davacı veya şahit önce "hiç alacağım yok" deyip sonra "alacağım var" derse sözleri çelişir (tenâkuz) ve dinlenmez. Ancak şahitler hüküm verildikten sonra sözlerinden dönseler bile hâkimin önceki hükmü bozulmaz; yalan şahitlik yapanlar zararı tazmin eder.',
    examples: {
      classic: 'Bir mal için önce "bu mal filanındır" diyen kişi sonradan "hayır benimdir" diye dava açarsa tenâkuz sebebiyle davası reddedilir.',
      modern: 'Duruşmada iki kez tamamen zıt tarih ve miktar beyan eden tanığın ifadesi hükme esas alınmaz.'
    },
    exception: 'Çelişki makul bir uzlaştırma (tevfîk) ile giderilebiliyorsa (ör. sonradan satın alma veya miras yoluyla mülkiyetin geçmesi) tenâkuz sayılmaz.',
    related: [73, 78, 79]
  },
  {
    no: 81,
    category: 'ispat_yargi',
    arabic: 'قَدْ يَثْبُتُ الْفَرْعُ مَعَ عَدَمِ ثُبُوتِ الْأَصْلِ',
    translit: 'Kad yesbütü’l-fer’u mea ademi sübûti’l-asl',
    ottoman: 'Asıl sabit olmadığı hâlde fer’in sabit olduğu vardır.',
    turkish: 'Bazı özel durumlarda asıl borçlu hakkında hüküm kurulamasa bile, fer’î yükümlü (kefil gibi) kendi ikrarıyla sorumlu tutulabilir.',
    evidence: 'Madde 78 ve 79’un (ikrarın sadece ikrar edeni bağlaması) yargısal sonucudur.',
    commentary:
      'Madde 50’de "asıl düşerse fer’ de düşer" denilmişti; Madde 81 bunun ince bir istisnasını gösterir: Asıl borçlu borcu inkâr edip ispatlanamasa bile, kefil "evet o borç vardır ve ben kefilim" diye kendi aleyhine ikrar ederse kefil ikrarıyla bağlanır.',
    examples: {
      classic: 'Bir kimse "filanın sana 1000 kuruş borcu var ve ben kefilim" dese, asıl borçlu borcu inkâr etse bile kefil kendi ikrarı sebebiyle borcu ödemekle yükümlü olur.',
      modern: 'Ana sözleşmedeki borcu asıl borçlu kabul etmese dahi, müteselsil kefil kendi yazılı ikrarı ve taahhüdüyle sorumlu tutulabilir.'
    },
    exception: 'Alacaklı asıl borçluyu açıkça ibra etmişse (borcu tamamen silmişse) artık kefilden de istenemez (Madde 50).',
    related: [50, 78, 79]
  },
  {
    no: 82,
    category: 'ispat_yargi',
    arabic: 'الْمُعَلَّقُ بِالشَّرْطِ يَجِبُ ثُبُوتُهُ عِنْدَ ثُبُوتِ الشَّرْطِ',
    translit: 'el-Muallaku bi’ş-şarti yecibü sübûtuhû inde sübûti’ş-şart',
    ottoman: 'Şartın sübûtu indinde ana muallak olan şeyin sübûtu lâzım olur.',
    turkish: 'Bir şarta bağlanmış olan hukukî taahhüt veya işlem, o şart gerçekleştiğinde kendiliğinden yürürlüğe girer.',
    evidence: 'Mâide 5/1 ("Ey iman edenler, akitlerinizi yerine getirin") ve Tirmizî, Ahkâm 17 ("Müslümanlar şartlarına bağlıdır").',
    commentary:
      'Kefalet, vekâlet, havale ve vaad gibi şarta bağlanabilen işlemlerde, tarafların belirlediği meşrû şart gerçekleştiği anda sonuç doğar; ayrıca yeni bir onaya gerek kalmaz.',
    examples: {
      classic: 'Bir kişi "filan borcunu vadesinde ödemezse ben kefilim" dese, vade gelip borç ödenmediği anda kefalet şartı gerçekleşmiş olur ve kefil borçtan sorumlu hâle gelir.',
      modern: 'Sigorta veya garanti sözleşmesinde belirlenen arıza/hasar şartı gerçekleştiğinde firmanın tazmin yükümlülüğü doğrudan doğar.'
    },
    exception: 'Şartın kendisi şer’an/hukuken geçersizse veya şarta bağlanması câiz olmayan akitlerde (ör. peşin nikâh) bu kural işlemez.',
    related: [83, 64]
  },
  {
    no: 83,
    category: 'mulkiyet_tazmin',
    arabic: 'يَلْزَمُ مُرَاعَاةُ الشَّرْطِ بِقَدْرِ الْإِمْكَانِ',
    translit: 'Yelzemu mürââtü’ş-şarti bi-kaderi’l-imkân',
    ottoman: 'Bi-kaderi’l-imkân şarta riayet olunmak lâzım gelir.',
    turkish: 'Sözleşmelerde ve vakıflarda konulan meşrû şartlara, imkân ölçüsünde titizlikle uyulması gerekir.',
    evidence: 'Hadis-i şerif: "Müslümanlar, helâli haram ve haramı helâl kılmadıkça koydukları şartlara bağlıdırlar" (Tirmizî, Ahkâm 17).',
    commentary:
      'Sözleşmeye bağlılık (ahde vefâ) ilkesidir. Meşrû sınırlar içinde tarafların kararlaştırdığı veya vakfedenin koyduğu şartlar (şart-ı vâkıf) korunur ve uygulanır.',
    examples: {
      classic: 'Vakfeden kimse vakfın gelirinin yetim öğrencilere harcanmasını şart koşmuşsa mütevellî bu şarta aynen uymak zorundadır.',
      modern: 'Bir ticari sözleşmede belirlenen teslim yeri, kalite standardı ve gizlilik maddelerine taraflar imkânları nispetinde uymakla yükümlüdür.'
    },
    exception: 'Şer’î emirlere veya kamu düzenine aykırı şartlar geçersizdir ve uyulmaz.',
    related: [82, 84]
  },
  {
    no: 84,
    category: 'mulkiyet_tazmin',
    arabic: 'الْمَوَاعِيدُ بِصُوَرِ التَّعَالِيقِ تَكُونُ لَازِمَةً',
    translit: 'el-Mevâîdu bi-suveri’t-teâlîkı tekûnu lâzime',
    ottoman: 'Vaadler sûret-i ta’lîkı iktisâ ile lâzım olur.',
    turkish: 'Normalde tek başına bağlayıcı olmayan bir söz (vaad), belirli bir şarta bağlanarak (ta’lîk suretiyle) verilirse hukuken bağlayıcı hâle gelir.',
    evidence: 'Saff 61/2–3 ve insanların karşılıklı ticari güvenini koruma (bey’ bi’l-vefâ ve kefalet tatbikatı).',
    commentary:
      'Sıradan bir "ileride sana yardımcı olurum" sözü ahlâkî sorumluluk doğurur ama mahkemede icra edilemez. Fakat "sen şu malı filana sat, o ödemezse ben öderim" gibi bir şarta bağlanmış vaad, karşı tarafı o fiile yönlendirdiği için hukuken bağlayıcı olur.',
    examples: {
      classic: 'Bir kimse "filana şu kadar borç ver, eğer ödemezse ben öderim" diye şarta bağlı vaadde bulunursa, borçlu ödemediğinde vaad eden ödemeye mecbur olur.',
      modern: 'Bir firmanın "bu projeyi şu tarihe kadar teslim ederseniz ek prim ödeyeceğiz" şeklindeki şarta bağlı taahhüdü, proje teslim edildiğinde bağlayıcıdır.'
    },
    exception: 'Şart gerçekleşmezse vaad edenin sorumluluğu doğmaz.',
    related: [82, 83]
  },
  {
    no: 85,
    category: 'mulkiyet_tazmin',
    arabic: 'الْخَرَاجُ بِالضَّمَانِ',
    translit: 'el-Harâcu bi’d-damân',
    ottoman: 'Bir şeyin nef’i zamânı mukâbelesindedir.',
    turkish: 'Bir malın geliri ve faydası (nimeti), o malın hasar ve risk sorumluluğunu (zamânını) üstlenen kimseye aittir.',
    evidence: 'Ebû Dâvûd, Büyû’ 71; Tirmizî, Büyû’ 53 ("el-Harâcu bi’d-damân" — doğrudan Hz. Peygamber’in hadisidir).',
    commentary:
      'İslam iktisadının ve finans hukukunun temel yasasıdır: Risksiz getiri (faiz gibi) meşrû değildir; bir mal telef olduğunda zararı kimin sırtındaysa, o malın geliri ve kazancı da onun hakkıdır.',
    examples: {
      classic: 'Alıcı bir hayvan veya dükkan satın alıp teslim aldıktan sonra eski bir ayıp çıkıp iade etse, elinde kaldığı sürede elde ettiği süt veya kira geliri alıcıya aittir; çünkü o sürede mal telef olsaydı zararı alıcıya ait olacaktı.',
      modern: 'Bir şirket ortağı sermaye riskini taşıdığı için kârdan pay alır; hiçbir zarar riskine katlanmadan sabit faiz almak bu kâideye aykırıdır.'
    },
    exception: 'Gasp edilen malda gâsıb hasar riskini taşısa bile haksız fiili ödüllendirilmez; malın geliri yine asıl sahibine aittir.',
    related: [87, 88]
  },
  {
    no: 86,
    category: 'mulkiyet_tazmin',
    arabic: 'الْأَجْرُ وَالضَّمَانُ لَا يَجْتَمِعَانِ',
    translit: 'el-Ecru ve’d-damânu lâ yectemi’ân',
    ottoman: 'Ücret ile zamân müctemi’ olmaz.',
    turkish: 'Aynı kullanım için hem kira ücreti (ecir) hem de malın bedelinin tazmini (zamân) bir arada tahsil edilmez.',
    evidence: 'Hanefî mezhebinin gasp ve kira hukukundaki denge ilkesi.',
    commentary:
      'Hanefî fıkhına göre bir kimse başkasının malını izinsiz kullanıp telef ettiğinde malın tam kıymetini tazmin eder; ayrıca o kullanım için kira bedeli istenmez. (Yetim malı, vakıf malı ve kiraya hazırlanmış ticari mallar istisnadır.)',
    examples: {
      classic: 'Bir kimse başkasının binek hayvanını izinsiz alıp telef ederse hayvanın bedelini öder; ayrıca binme ücreti ödemez.',
      modern: 'Kiralanan bir araçta normal kira bedeli ödendiği sürece, olağan kullanım aşınması için ayrıca tazminat istenmez.'
    },
    exception: 'Vakıf malı, yetim malı ve ticari olarak kiraya verilmek üzere hazırlanmış (muadd li’l-istiğlâl) malların gaspında Hanefî müteahhirînine göre ecir-i misil de tazmin edilir.',
    related: [85, 87, 88]
  },
  {
    no: 87,
    category: 'mulkiyet_tazmin',
    arabic: 'الْغُرْمُ بِالْغُنْمِ',
    translit: 'el-Gurmu bi’l-gunm',
    ottoman: 'Mazarrat menfaat mukâbelesindedir.',
    turkish: 'Bir şeyin zararı ve masrafı (gurm), onun nimet ve faydasından (gunm) yararlanan kimseye aittir.',
    evidence: 'Madde 85 ("el-Harâcu bi’d-damân") ile aynı adalet kökünden doğar.',
    commentary:
      'Nimet-külfet dengesinin kısa ve vurucu ifadesidir. Bir maldan, ortaklıktan veya haktan kim kâr ve fayda sağlıyorsa, onun bakım, onarım ve zarar yükünü de hissesi oranında o taşır.',
    examples: {
      classic: 'Ortak mülkiyetteki bir evin veya bahçenin zorunlu tamir masrafları, ortakların mülkiyet hisseleri oranında paylaşılır.',
      modern: 'Bir apartmanın çatı veya asansör tamir giderleri, o ortak alanlardan yararlanan kat maliklerince paylaştırılır.'
    },
    exception: 'Bir taraf kusuruyla özel bir hasara yol açmışsa o hasarı ortaklar değil kusurlu taraf tek başına karşılar.',
    related: [85, 88]
  },
  {
    no: 88,
    category: 'mulkiyet_tazmin',
    arabic: 'النِّعْمَةُ بِقَدْرِ النِّقْمَةِ وَالنِّقْمَةُ بِقَدْرِ النِّعْمَةِ',
    translit: 'en-Ni’metü bi-kaderi’n-nikmeti ve’n-nikmetü bi-kaderi’n-ni’me',
    ottoman: 'Külfet nimete ve nimet külfete göredir.',
    turkish: 'Yükümlülük ve masraf (külfet) elde edilen faydaya (nimete), fayda da üstlenilen sorumluluğa göre ölçülür.',
    evidence: 'Adalet ve hakkaniyet dengesi (Madde 85 ve 87’nin tamamlayıcısı).',
    commentary:
      'Hem aile hukukunda (nafaka ve miras dengesi) hem ticarette hem de kamu görevlerinde yetki-sorumluluk ve fayda-masraf paralelliğini kurar.',
    examples: {
      classic: 'Satın alınan malın teslim masrafları (ör. tartma, nakliye) o işlemden yararlanan ve teslimi borçlanan tarafa örfe göre paylaştırılır.',
      modern: 'Bir projede daha yüksek sermaye ve yönetim sorumluluğu üstlenen ortağın kâr payının da sorumluluğuyla orantılı olması.'
    },
    exception: 'Karşılıksız bağış ve sadaka (teberru’) akitleri bu karşılıklılık dengesinin dışındadır.',
    related: [85, 86, 87]
  },
  {
    no: 89,
    category: 'mulkiyet_tazmin',
    arabic: 'يُضَافُ الْفِعْلُ إِلَى الْفَاعِلِ لَا الْآمِرِ مَا لَمْ يَكُنْ مُجْبِرًا',
    translit: 'Yudâfü’l-fi’lu ile’l-fâili le’l-âmiri mâ lem yekün mücbiran',
    ottoman: 'Bir fiilin hükmü fâiline muzâf kılınır; mücbir olmadıkça âmirine muzâf kılınmaz.',
    turkish: 'Haksız bir fiilin sorumluluğu, onu bizzat işleyen kişiye (fâile) aittir; zorlama (ikrah) olmadıkça sadece "yap" diyen emredene (âmire) yüklenmez.',
    evidence: 'Fâtır 35/18 ("Hiçbir günahkâr başkasının günahını yüklenmez") — bireysel irade ve şahsî sorumluluk ilkesi.',
    commentary:
      'Özgür iradesiyle başkasının malına zarar veren kişi, "bana filan kişi yap dedi" diyerek sorumluluktan kurtulamaz. Ancak emreden kişi can/uzuv tehdidiyle zorlayıcı baskı (ikrâh-ı mülcî) uygulamışsa fâil alet konumuna düşer ve sorumluluk zorlayana geçer.',
    examples: {
      classic: 'Biri diğerine "şu komşunun camını kır" dese, o da kırarsa tazminatı kıran öder. Ama silah zoruyla kırdırmışsa tazminatı zorlayan öder.',
      modern: 'Bir çalışana amiri açıkça hukuka aykırı bir işlem (ör. başkasının aracına zarar verme) emretse, cebir yoksa fiili işleyen bizzat sorumlu olur.'
    },
    exception: 'Çocuk veya akıl hastası gibi temyiz gücü olmayan birine zararlı fiil yaptırıldığında sorumluluk yönlendiren kişiye geçer.',
    related: [90, 92, 93]
  },
  {
    no: 90,
    category: 'mulkiyet_tazmin',
    arabic: 'إِذَا اجْتَمَعَ الْمُبَاشِرُ وَالْمُتَسَبِّبُ يُضَافُ الْحُكْمُ إِلَى الْمُبَاشِرِ',
    translit: 'İze’ctemea’l-mübâşiru ve’l-mütesebbibü yudâfü’l-hükmü ile’l-mübâşir',
    ottoman: 'Mübâşir, ya’ni bi’z-zât fâil ile mütesebbib müctemi’ oldukta hüküm ol fâile muzâf kılınır.',
    turkish: 'Bir zararın oluşmasında doğrudan fiili işleyen (mübâşir) ile dolaylı sebep olan (mütesebbib) birleşirse, tazmin sorumluluğu doğrudan işleyene yüklenir.',
    evidence: 'Tazminat hukukunda doğrudan illiyet bağının önceliği ilkesi.',
    commentary:
      'Madde 92 ve 93 ile birlikte İslam tazminat hukukunun kalbidir. Bir kişi zarara zemin hazırlamış (mütesebbib), başka bir kişi ise fiili doğrudan gerçekleştirmişse (mübâşir), kural olarak zararı doğrudan fiili işleyen öder.',
    examples: {
      classic: 'Bir kişi yol üzerine izinsiz kuyu kazsa (mütesebbib), başka bir kişi de bir hayvanı kasten itip o kuyuya düşürse (mübâşir), tazminatı kuyuyu kazan değil iten öder.',
      modern: 'Bir sürücü aracını hatalı park etse (mütesebbib), başka bir sürücü de bilerek ve kasten gelip o araca çarpsa (mübâşir), asıl sorumluluk kasten çarpana aittir.'
    },
    exception: 'Mübâşir kasıtsız ve kaçınılmaz biçimde zarara düşmüşse (ör. karanlıkta izinsiz kazılan çukura düşen yaya) sorumluluk mütesebbibe (çukuru kazana) yüklenir.',
    related: [89, 92, 93]
  },
  {
    no: 91,
    category: 'mulkiyet_tazmin',
    arabic: 'الْجَوَازُ الشَّرْعِيُّ يُنَافِي الضَّمَانَ',
    translit: 'el-Cevâzü’ş-şer’iyyü yünâfi’d-damân',
    ottoman: 'Cevâz-ı şer’î zamâna münâfîdir.',
    turkish: 'Hukukun (şeriatın) açıkça izin verdiği meşrû bir hakkı sınırları içinde kullanmaktan doğan sonuçta tazminat sorumluluğu doğmaz.',
    evidence: 'Tevbe 9/91 ("İyilik yapanların aleyhine bir sorumluluk yolu yoktur").',
    commentary:
      'Kişi kendi mülkünde veya hukukun kendisine tanıdığı meşrû yetki içinde, kusur ve taşkınlık olmadan hareket ederse, bundan dolaylı bir zarar doğsa bile tazminatla yükümlü tutulmaz.',
    examples: {
      classic: 'Bir kimse kendi bahçesinde (komşunun duvarına zarar vermeden) kuyu kazsa, komşusunun hayvanı izinsiz bahçeye girip kuyuya düşse bahçe sahibi tazminat ödemez.',
      modern: 'Doktor, tıbbî kurallara ve hasta rızasına tamamen uygun biçimde ameliyat yaptığı hâlde öngörülemeyen bir komplikasyon gelişirse tazminatla sorumlu tutulmaz.'
    },
    exception: 'Meşrû yetki kötüye kullanılır, tedbirsizlik yapılır veya komşuya ağır zarar (zarar-ı fâhiş) verilirse artık cevâz-ı şer’î sınırı aşılmış olur ve tazminat doğar.',
    related: [20, 33, 92, 93]
  },
  {
    no: 92,
    category: 'mulkiyet_tazmin',
    arabic: 'الْمُبَاشِرُ ضَامِنٌ وَإِنْ لَمْ يَتَعَمَّدْ',
    translit: 'el-Mübâşiru dâminün ve in lem yeteammed',
    ottoman: 'Mübâşir müteammid olmasa da zâmin olur.',
    turkish: 'Başkasının malına doğrudan fiiliyle zarar veren kişi (mübâşir), kastı olmasa (hata ile yapsa) dahi zararı tazmin eder.',
    evidence: 'Kul hakkının korunması: Hata günahı kaldırır ama başkasının malındaki maddî kaybı ortadan kaldırmaz.',
    commentary:
      'Ceza hukukunda kasıt aranır; ancak tazminat (medeni sorumluluk) hukukunda başkasının malını doğrudan kıran, yakan veya telef eden kişi "yanlışlıkla oldu, kastım yoktu" diyerek ödemekten kurtulamaz.',
    examples: {
      classic: 'Bir kişinin ayağı kayıp başkasının dükkanındaki cam eşyaların üzerine düşerek onları kırsa, kasıtsız olmasına rağmen kırdığı eşyanın bedelini öder.',
      modern: 'Trafikte dalgınlıkla önündeki araca çarpan sürücü, kasıtlı olmasa da karşı aracın hasarını tazmin eder.'
    },
    exception: 'Mal sahibinin açık izni veya hukukî görev/meşrû müdafaa sınırı varsa tazminat düşer (Madde 91).',
    related: [90, 91, 93, 94]
  },
  {
    no: 93,
    category: 'mulkiyet_tazmin',
    arabic: 'الْمُتَسَبِّبُ لَا يَضْمَنُ إِلَّا بِالتَّعَمُّدِ',
    translit: 'el-Mütesebbibü lâ yadmenu illâ bi’t-teammüd',
    ottoman: 'Mütesebbib müteammid olmadıkça zâmin olmaz.',
    turkish: 'Bir zarara doğrudan değil de dolaylı yoldan sebep olan kişi (mütesebbib), ancak kasıtlı veya kusurlu/haksız bir taşkınlığı (teaddîsi) varsa tazminat öder.',
    evidence: 'Madde 92 ile birlikte kusursuz sorumluluk ile kusura dayalı sorumluluğun sınırını çizer.',
    commentary:
      'Buradaki "teammüd" (kasıt), Ali Haydar Efendi’nin şerhine göre "teaddî" (haksız fiil, ihmal ve kusur) anlamındadır. Dolaylı sebep olan kişi kurallara aykırı/kusurlu davranmışsa tazmin eder; hiçbir kusuru yoksa sorumlu tutulmaz.',
    examples: {
      classic: 'Bir kişi kendi arazisinde izinli kuyu kazsa kusuru yoktur; ama umumi yola izinsiz ve işaretsiz çukur kazarsa (teaddî/kusur) içine düşenin zararını tazmin eder.',
      modern: 'Yol çalışması yapan müteahhit uyarı levhası koymayıp (ihmal/kusur) kazaya sebep olursa tazminat öder; tüm yasal güvenlik önlemlerini almışsa sorumlu olmaz.'
    },
    exception: 'Zarar doğrudan fiille (mübâşeretle) verildiyse kusur/kasıt aranmaksızın Madde 92 uygulanır.',
    related: [90, 91, 92, 94]
  },
  {
    no: 94,
    category: 'mulkiyet_tazmin',
    arabic: 'جِنَايَةُ الْعَجْمَاءِ جُبَارٌ',
    translit: 'Cinâyetü’l-acmâi cubâr',
    ottoman: 'Hayvanâtın kendiliğinden olarak cinâyet ve hasârı hederdir.',
    turkish: 'Sahibinin hiçbir kusuru, ihmali ve yönlendirmesi olmadan bir hayvanın kendi başına verdiği zarar tazmin edilmez (hederdir).',
    evidence: 'Sahîh-i Buhârî, Diyât 28; Müslim, Hudûd 45 ("el-Acmâu cerhuhâ cubâr" — doğrudan hadis-i şeriftir).',
    commentary:
      'Hayvanın iradesi olmadığından, sahibinin kontrolü ve ihmali dışında aniden verdiği zarardan sahibi sorumlu tutulmaz. Ancak sahibi hayvanı başıboş bırakır, kışkırtır veya zarar vereceğini bile bile tedbir almazsa sorumluluk artık sahibinin kusuruna (Madde 93) döner.',
    examples: {
      classic: 'Bağlı veya merada usulüne uygun otlayan bir hayvanın, sahibinin ihmali olmadan yanından geçen birini aniden tepmesi hederdir; ama sahibi onu başkasının ekili tarlasına salarsa tazmin eder.',
      modern: 'Tüm güvenlik tedbirleri alınmış bir çiftlikte izinsiz içeri giren kişiye hayvanın zarar vermesi hâlinde mal sahibi sorumlu değildir; ama tasmasız tehlikeli köpeği sokakta serbest bırakmak kusurdur ve tazminat doğurur.'
    },
    exception: 'Sahibin gözetim ihmali, kışkırtması veya gece vakti ekili alana salması hâlinde tazminat gerekir.',
    related: [91, 92, 93]
  },
  {
    no: 95,
    category: 'mulkiyet_tazmin',
    arabic: 'الْأَمْرُ بِالتَّصَرُّفِ فِي مِلْكِ الْغَيْرِ بَاطِلٌ',
    translit: 'el-Emru bi’t-tasarrufi fî milki’l-gayri bâtıl',
    ottoman: 'Gayrın mülkünde tasarrufla emretmek bâtıldır.',
    turkish: 'Bir kimsenin, yetkisi olmadığı hâlde başkasına ait bir mal üzerinde işlem yapılmasını emretmesi geçersizdir.',
    evidence: 'Mülkiyet dokunulmazlığı (Nisâ 4/29) ve Madde 89.',
    commentary:
      'Hiç kimse başkasının malı üzerinde malikin rızası veya kanunî yetki (velâyet/vekâlet) olmadan emir veremez; böyle bir emirle işlem yapan kişi zararı kendisi tazmin eder.',
    examples: {
      classic: 'Bir kişi bir işçiye "git şu komşunun bahçesindeki ağacı kes" diye emretse emir bâtıldır; işçi ağacı keserse tazminatı kesen öder (işçi ağacı emredenin sanıyorsa emredene rücû eder).',
      modern: 'Yetkisiz bir kişinin başkasının şirket hesabından ödeme yapılması için talimat vermesi hukuken yok hükmündedir.'
    },
    exception: 'Kanunî velâyet, vesâyet veya mahkeme kararıyla verilen resmî yetkiler bunun dışındadır.',
    related: [89, 96, 97]
  },
  {
    no: 96,
    category: 'mulkiyet_tazmin',
    arabic: 'لَا يَجُوزُ لِأَحَدٍ أَنْ يَتَصَرَّفَ فِي مِلْكِ الْغَيْرِ بِلَا إِذْنِهِ',
    translit: 'Lâ yecûzu li-ehadin en yetesarrafe fî milki’l-gayri bilâ iznihî',
    ottoman: 'Bir kimsenin mülkünde anın izni olmaksızın âhar bir kimsenin tasarruf etmesi câiz değildir.',
    turkish: 'Hiç kimse, sahibinin izni ve rızası olmadan başkasına ait bir malı kullanamaz, satamaz veya üzerinde tasarruf edemez.',
    evidence: 'Hadis-i şerif: "Müslümanın malı, gönül hoşnutluğu olmadıkça başkasına helâl olmaz" (Ahmed b. Hanbel, Müsned).',
    commentary:
      'Özel mülkiyet hakkının mutlak güvencesidir. Başkasının malını izinsiz kullanmak gasp veya fuzûlî tasarruf sayılır ve malikin rızasına bağlıdır.',
    examples: {
      classic: 'Bir kimse komşusunun izni olmadan onun boş arazisine bina yapamaz veya arabasını/hayvanını alıp kullanamaz.',
      modern: 'Başkasına ait telifli eseri, arsayı veya aracı sahibinin izni olmadan ticari olarak kullanmak mülkiyet ihlâlidir ve tazminat gerektirir.'
    },
    exception: 'Hayatî zarûret (Madde 21, tazmin şartıyla Madde 33) veya kanunî kamulaştırma/haciz gibi meşrû kamu yetkileri istisnadır.',
    related: [33, 59, 95, 97]
  },
  {
    no: 97,
    category: 'mulkiyet_tazmin',
    arabic: 'لَا يَجُوزُ لِأَحَدٍ أَنْ يَأْخُذَ مَالَ أَحَدٍ بِلَا سَبَبٍ شَرْعِيٍّ',
    translit: 'Lâ yecûzu li-ehadin en ye’huze mâle ehadin bilâ sebebin şer’iyy',
    ottoman: 'Bilâ sebeb-i meşrû birinin malını bir kimsenin ahz eylemesi câiz olmaz.',
    turkish: 'Meşrû ve hukukî bir sebep (satış, kira, miras, bağış vb.) olmaksızın hiç kimse başkasının malını alamaz (Sebepsiz Zenginleşme Yasağı).',
    evidence: 'Bakara 2/188 ("Mallarınızı aranızda bâtıl yollarla yemeyin").',
    commentary:
      'Modern hukuktaki "sebepsiz zenginleşme yasağı"nın İslam hukukundaki temel kâidesidir. Hukukî bir dayanak olmadan eline geçen her türlü mal veya para sahibine iade edilmek zorundadır.',
    examples: {
      classic: 'Hırsızlık, gasp, rüşvet, kumar veya yanlışlıkla hesaba/ele geçen fazla ödeme meşrû bir sebebe dayanmadığı için sahibine geri verilir.',
      modern: 'Banka sistemindeki bir hata sonucu hesabına yanlışlıkla yatan parayı harcamak bu kâideye aykırıdır; derhâl iade edilmesi gerekir.'
    },
    exception: 'Meşrû akit (satış, ücret, hibe), miras, nafaka veya kanunî tazminat gibi hukukî sebeplerle mal edinmek helâl ve geçerlidir.',
    related: [72, 95, 96]
  },
  {
    no: 98,
    category: 'mulkiyet_tazmin',
    arabic: 'تَبَدُّلُ سَبَبِ الْمِلْكِ قَائِمٌ مَقَامَ تَبَدُّلِ الذَّاتِ',
    translit: 'Tebeddülü sebebi’l-milki kâimün makâme tebeddüli’z-zât',
    ottoman: 'Bir şeyde sebeb-i temellükün tebeddülü ol şeyin tebeddülü makamına kâimdir.',
    turkish: 'Bir malın mülkiyet sebebinin (kazanılma yolunun) değişmesi, sanki o malın bizzat kendisi değişmiş gibi yeni bir hukukî durum oluşturur.',
    evidence: 'Sahîh-i Buhârî, Zekât 61 (Berîre’ye sadaka olarak verilen etin, onun tarafından Hz. Peygamber’e hediye edilince "ona sadaka, bize hediyedir" buyrulması).',
    commentary:
      'Aynı eşya el değiştirdiğinde mülkiyet sebebi yenilenmiş olur; bu yüzden önceki sebebe bağlı olan bazı hükümler (ör. sadaka hükmü veya eski kusur/iade bağı) yeni mülkiyet sebebiyle değişebilir.',
    examples: {
      classic: 'Fakire zekât olarak verilen bir malı, o fakir zengin birine hediye etse veya satsa, artık zengin için o mal zekât değil hediye/satım malı olur ve kullanması helâldir.',
      modern: 'Bir malı daha önce kira yoluyla elinde bulunduran kişi o malı sonradan satın alırsa artık kiracı değil malik sıfatıyla yeni hükümlere tabi olur.'
    },
    exception: 'Malın bizzat kendisi haram madde ise (ör. gasp edilmiş malı bilerek satın almak) sebebin değişmesi haramı helâl kılmaz.',
    related: [96, 97]
  },
  {
    no: 99,
    category: 'mulkiyet_tazmin',
    arabic: 'مَنِ اسْتَعْجَلَ الشَّيْءَ قَبْلَ أَوَانِهِ عُوقِبَ بِحِرْمَانِهِ',
    translit: 'Meni’sta’cele’ş-şey’e kable evânihî ûkıbe bi-hırmânihî',
    ottoman: 'Kim ki bir şeyi vaktinden evvel isti’câl eylerse mahrumiyetle muâteb olur.',
    turkish: 'Bir hakka veya menfaate vaktinden önce haksız/gayrimeşrû yolla acele ederek ulaşmaya çalışan kimse, o haktan tamamen mahrum bırakılmakla cezalandırılır.',
    evidence: 'Ebû Dâvûd, Diyât 18; Tirmizî, Ferâiz 17 ("Katil, öldürdüğü kimseye mirasçı olamaz").',
    commentary:
      'Kötü niyeti ve hukuka karşı hileyi (kanuna karşı hile) önleyen adalet kâidesidir. Meşrû zamanı beklemeden suç veya hileyle öne geçmeye çalışan kişi, hedeflediği hakkı bütünüyle kaybeder.',
    examples: {
      classic: 'Mirasa çabuk kavuşmak için murisini (babasını/akrabasını) öldüren mirasçı, mirastan tamamen mahrum edilir. Ölüm hastalığında karısını mirastan mahrum etmek için boşayan (tâlik-i fârr) kocanın boşaması mirası düşürmez.',
      modern: 'Sigorta tazminatını almak için kendi işyerini veya aracını kasten yakan kişi sigorta hakkından tamamen mahrum kalır.'
    },
    exception: 'Meşrû ve helâl bir yolla vaktinden önce ödeme yapmak (ör. zekâtı yıl dolmadan peşin vermek veya borcu erken ödemek) haksız acelecilik değildir; câizdir.',
    related: [2, 100]
  },
  {
    no: 100,
    category: 'mulkiyet_tazmin',
    arabic: 'مَنْ سَعَى فِي نَقْضِ مَا تَمَّ مِنْ جِهَتِهِ فَسَعْيُهُ مَرْدُودٌ عَلَيْهِ',
    translit: 'Men seâ fî nakdı mâ temme min cihetihî fe-sa’yuhû merdûdün aleyh',
    ottoman: 'Her kim ki kendi tarafından tamam olan şeyi nakzetmeye sa’y ederse sa’yi merdûddur.',
    turkish: 'Kendi iradesi ve fiiliyle tamamlayıp kesinleştirdiği bir hukukî işlemi sonradan bozmaya çalışan kimsenin bu çabası reddedilir.',
    evidence: 'Ahde vefâ ve dürüstlük (çelişkili davranış yasağı / venire contra factum proprium) ilkesi.',
    commentary:
      'Mecelle’nin 100. ve son küllî kâidesidir. Hukukta güvenin ve sözünün eri olmanın mührüdür: Kişi kendi rızasıyla satıp teslim ettiği, ibra ettiği, taksim ettiği veya onayladığı bir işlemi sonradan işine gelmediği için bozmaya kalkışırsa mahkeme bu talebi reddeder.',
    examples: {
      classic: 'Ortaklar bir tarlayı rızalarıyla taksim edip teslim aldıktan sonra biri çıkıp "bu taksimi bozuyorum" diyemez; alacağını tamamen ibra eden kişi sonradan aynı borcu dava edemez.',
      modern: 'Sulh ve ibra protokolünü imzalayıp parasını alan tarafın, sonradan aynı konuda yeniden dava açarak kendi imzasını inkâr etmeye çalışması reddedilir.'
    },
    exception: 'İşlem hile (aldatma), tehdit (ikrah), açık kanunsuzluk veya ağır gabin (fahiş aldatma) ile sakatlanmışsa iptal davası açılabilir.',
    related: [51, 79, 80, 99]
  }
]
