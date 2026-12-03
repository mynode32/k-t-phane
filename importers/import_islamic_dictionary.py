"""Import comprehensive Islamic Terminology and Arabic-Turkish Lexicon (Mu'cemü'l-Mustalahât)
into dictionary_entries in lugat.db (both local library and AppData) and update dictionary_seed.sqlite.
"""
from __future__ import annotations

import os
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB_DIRS = [
    ROOT / "data" / "library",
    Path(os.path.expandvars(r"%APPDATA%\kutuphanem\data\library"))
]

# Comprehensive Islamic Terminology & Classical Lexicon
TERMS_DATA = [
    # --- FIKIH TERİMLERİ ---
    ("طهاره", "Tahâret: Maddî ve hükmî pisliklerden temizlenme; abdest, gusül ve necâsetten arınma hali. İbadetlerin sıhhat şartıdır.", "Fıkıh"),
    ("وضوء", "Abdest (Vudû'): Belli uzuvları (yüz, kollar, baş ve ayaklar) usulüne uygun şekilde su ile yıkamak ve meshetmekten ibaret hükmî temizlik.", "Fıkıh"),
    ("غسل", "Gusül: Bütün vücudu kuru bir yer bırakmaksızın tepeden tırnağa temiz su ile yıkamak. Cünüplük, hayız ve nifas hallerinden sonra farzdır.", "Fıkıh"),
    ("تيمم", "Teyemmüm: Su bulunmadığında veya suyu kullanmaya mani bir mazeret olduğunda temiz toprak veya toprak cinsinden bir madde ile yapılan sembolik temizlik.", "Fıkıh"),
    ("نجاسه", "Necâset: Dinen pis sayılan ve ibadete engel olan maddî kirler. Galîza (ağır) ve hafîfe (hafif) olmak üzere ikiye ayrılır.", "Fıkıh"),
    ("حدث", "Hades: Kişide namaz ve Kâbe'yi tavaf gibi ibadetlere engel olan hükmî kirlilik hali. Hades-i asgar (küçük hades: abdestsizlik) ve hades-i ekber (büyük hades: cünüplük).", "Fıkıh"),
    ("فرض", "Farz: Şâri'in (Allah ve Resûlü'nün) mükelleften yapılmasını kesin ve bağlayıcı delille (kat'î nass) talep ettiği hüküm. İnkâr eden dinden çıkar.", "Fıkıh"),
    ("فرض عين", "Farz-ı Ayn: Her mükellef Müslümanın bizzat kendisinin yerine getirmesi gereken farzlar (beş vakit namaz, Ramazan orucu gibi).", "Fıkıh"),
    ("فرض كفايه", "Farz-ı Kifâye: Müslümanlardan bir kısmının yerine getirmesiyle diğerlerinin üzerinden sorumluluğun kalktığı farzlar (Cenaze namazı, ilim tahsili gibi).", "Fıkıh"),
    ("واجب", "Vâcip: Şâri'in yapılmasını zannî bir delille kesin olarak talep ettiği amel (Vitir namazı, Kurban kesmek, Fıtır sadakası gibi).", "Fıkıh"),
    ("سنه", "Sünnet: Hz. Peygamber'in (s.a.v.) farz ve vacip olmaksızın yaptığı, tavsiye ettiği veya onayladığı söz, fiil ve takrirler.", "Fıkıh"),
    ("سنه مؤكده", "Sünnet-i Müekkede: Peygamber Efendimiz'in (s.a.v.) devamlı işleyip pek az terk ettiği sünnetler (sabah ve öğle namazlarının sünnetleri gibi).", "Fıkıh"),
    ("مستحب", "Müstehap / Mendûp: Yapılması sevap olan, terk edilmesinde kınama ve günah bulunmayan güzel ameller (Kuşluk ve Teheccüd namazı gibi).", "Fıkıh"),
    ("مباح", "Mubâh: Dinen mükellefin yapıp yapmamakta serbest bırakıldığı, sevap veya günahı gerektirmeyen fiiller.", "Fıkıh"),
    ("مكروه", "Mekrûh: Şâri'in yapılmamasını bağlayıcı olmayan tarzda istediği nahoş davranışlar. Tahrîmen ve tenzîhen olmak üzere ikiye ayrılır.", "Fıkıh"),
    ("مفسد", "Müfsid: Başlanmış bir ibadeti bozan ve hükümsüz kılan fiil (namazda konuşmak, oruçluyken bilerek yemek gibi).", "Fıkıh"),
    ("ركن", "Rükün: Bir ibadetin veya akdin mahiyetini oluşturan, onun varlığı için zorunlu olan temel unsurlar (namazda rükû ve secde gibi).", "Fıkıh"),
    ("شرط", "Şart: Bir hükmün veya ibadetin varlığı kendi varlığına bağlı olan, fakat o ibadetin mahiyetine dahil olmayan ön şart (namaz için abdest ve kıble gibi).", "Fıkıh"),
    ("تكبيره الاحرام", "İftitah Tekbiri (Tekbîretü'l-İhrâm): Namaza başlarken 'Allahu Ekber' diyerek dünyevî meşgaleleri kendine haram kılmak; namazın rüknüdür.", "Fıkıh"),
    ("قيام", "Kıyâm: Namazda ayakta durmak. Farz namazlarda gücü yeten için rükündür.", "Fıkıh"),
    ("قراءه", "Kırâat: Namazda Kur'ân-ı Kerîm'den en az bir âyet veya sûre okumak.", "Fıkıh"),
    ("ركوع", "Rükû': Namazda eller dizlere değecek ve sırt düz olacak şekilde eğilmek.", "Fıkıh"),
    ("سجود", "Secde: Alnı, burnu, elleri, dizleri ve ayak parmaklarını yere koyarak Allah'a en yakın olma hali.", "Fıkıh"),
    ("تعديل الاركان", "Ta'dîl-i Erkân: Namazın rükünlerini acele etmeden, her uzuv sükûnet bulacak şekilde tam ve hakkını vererek eda etmek.", "Fıkıh"),
    ("سجده السهو", "Sehiv Secdesi: Namazda unutarak veya yanılarak bir vacibin terk edilmesi veya geciktirilmesi, yahut bir farzın geciktirilmesi halinde namazın sonunda yapılan iki secde.", "Fıkıh"),
    ("سجده التلاوه", "Tilâvet Secdesi: Kur'ân-ı Kerîm'deki on dört secde âyetinden birini okuyan veya işiten kimsenin yapması gereken vacip secde.", "Fıkıh"),
    ("نصاب", "Nisâb: Dinen bir kimsenin zengin sayılması ve zekât, kurban gibi ibadetlerle mükellef olması için belirlenen asgari zenginlik ölçüsü (80.18 gr altın veya dengi).", "Fıkıh"),
    ("عشر", "Öşür: Ziraî mahsullerden, meyve ve sebzelerden verilen onda bir (yağmurla sulanıyorsa 1/10) veya yirmide bir (masrafla sulanıyorsa 1/20) zekât.", "Fıkıh"),
    ("فطره", "Fıtır Sadakası (Fitre): Ramazan ayını yaşayıp bayrama kavuşmanın şükrü olarak nisap miktarı mala sahip Müslümanların yoksullara verdiği vacip sadaka.", "Fıkıh"),
    ("احرام", "İhrâm: Hac veya umreye niyet eden kimsenin mîkat sınırında mutat elbiseleri çıkarıp dikişsiz örtülere bürünerek helal olan bazı şeyleri kendine haram kılması.", "Fıkıh"),
    ("طواف", "Tavâf: Kâbe-i Muazzama'nın etrafında Hacerü'l-Esved'den başlayarak saat yönünün tersine yedi defa dönmek.", "Fıkıh"),
    ("سعي", "Sa'y: Kâbe yakınındaki Safâ ile Merve tepeleri arasında Safâ'dan başlayarak yedi defa gidip gelmek.", "Fıkıh"),
    ("وقفه", "Vakfe: Zilhicce'nin 9. günü (Arefe) Arafat meydanında bir müddet bulunmak; haccın en büyük farzı ve rüknüdür.", "Fıkıh"),
    ("اضحيه", "Kurban (Udhiyye): Kurban bayramı günlerinde ibadet niyetiyle kesilen belirli şartları haiz koyun, keçi, sığır veya deve.", "Fıkıh"),
    ("نكاح", "Nikâh: Kadın ile erkek arasında meşru bir aile birliği kuran, taraflara karşılıklı hak ve sorumluluklar yükleyen akit.", "Fıkıh"),
    ("مهر", "Mehir: Erkeğin evlenirken eşine vermeyi taahhüt ettiği mal veya para; kadının şahsî mülküdür.", "Fıkıh"),
    ("طلاق", "Talâk: Evlilik bağını meşru sebeplerle ve belirli sözlerle sona erdirmek, boşanmak.", "Fıkıh"),
    ("عده", "İddet: Evliliği ölüm veya boşanma ile sona eren kadının yeniden evlenebilmek için beklemesi gereken şer'î müddet.", "Fıkıh"),
    ("ربا", "Ribâ (Faiz): Borç verme veya mal mübadelesinde şart koşulan karşılıksız fazlalık; Kur'ân ve Sünnetle kesin olarak haram kılınmıştır.", "Fıkıh"),
    ("فرائض", "Ferâiz: Vefat eden kimsenin geride bıraktığı terekenin (mirasın) hak sahiplerine Kur'ân'da belirlenen ölçülere göre paylaştırılması ilmi.", "Fıkıh"),
    ("عول", "Avl: Miras taksiminde payların toplamının paydadan fazla çıkması durumunda, pay sahiplerinin paylarından orantılı indirim yapılması.", "Fıkıh"),
    ("رد", "Reddiye: Mirasta paylar dağıtıldıktan sonra arta kalan malın asabe bulunmadığı takdirde hisse sahiplerine oranları nispetinde geri verilmesi.", "Fıkıh"),
    ("وصيه", "Vasiyet: Kişinin ölümünden sonra geçerli olmak üzere malının en fazla üçte birini (1/3) hayır yoluna veya vâris olmayan birine bağışlaması.", "Fıkıh"),

    # --- KELAM VE AKAİD TERİMLERİ ---
    ("توحيد", "Tevhid: Allah'ın zâtında, sıfatlarında ve fiillerinde tek ve benzersiz olduğuna, hiçbir ortağı ve dengi bulunmadığına inanmak.", "Akaid"),
    ("شرك", "Şirk: Allah Teâlâ'ya zâtında, sıfatlarında veya ibadete layık olmasında ortak koşmak; en büyük günahtır.", "Akaid"),
    ("ايمان", "İman: Resûlullah'ın (s.a.v.) Allah'tan getirdiği kesin hükümleri kalben tasdik etmek ve dil ile ikrar eylemek.", "Akaid"),
    ("كفر", "Küfür: Allah'ın varlığını, birliğini veya dinden olduğu kesin olan bir esası inkâr etmek, yalanlamak.", "Akaid"),
    ("نفاق", "Nifak: Kalben inanmadığı halde menfaat veya korku sebebiyle diliyle inandığını söyleyerek ikiyüzlülük yapmak.", "Akaid"),
    ("فسق", "Fısk: İman dairesinden çıkmamakla beraber dinin emir ve yasaklarını çiğneyip büyük günahları alenen işlemek.", "Akaid"),
    ("احسان", "İhsan: Kulun Allah'ı görüyor gibi ibadet etmesi; her ne kadar kul O'nu görmese de O'nun kulu gördüğünün şuurunda olması.", "Akaid"),
    ("معرفه الله", "Marifetullah: Allah Teâlâ'yı isimleri, sıfatları ve kemâl tecellileriyle kalben tanımak ve O'na yakîn hasıl etmek.", "Akaid"),
    ("قدم", "Kıdem: Allah'ın varlığının başlangıcı olmaması; ezelî olması (Zâtî sıfat).", "Akaid"),
    ("بقاء", "Bekâ: Allah'ın varlığının sonu olmaması; ebedî olması (Zâtî sıfat).", "Akaid"),
    ("وحدانيه", "Vahdaniyyet: Allah'ın zâtında, sıfatlarında ve fiillerinde bir ve benzersiz olması (Zâtî sıfat).", "Akaid"),
    ("مخالفه للحوادث", "Muhâlefetün li'l-Havâdis: Allah'ın sonradan yaratılan mahlukattan hiçbirine hiçbir veçhile benzememesi (Zâtî sıfat).", "Akaid"),
    ("قيام بنفسه", "Kıyâm bi-Nefsihî: Allah'ın varlığı için hiçbir mekâna, zamana veya sebebe muhtaç olmaması; zâtıyla kaim olması (Zâtî sıfat).", "Akaid"),
    ("تكوين", "Tekvin: Allah Teâlâ'nın ezelî kudret ve iradesiyle dilediği şeyi yoktan var etmesi, yaratması sıfatı (Mâtürîdiyye'de sübûtî/ezelî sıfat).", "Akaid"),
    ("قضاء", "Kazâ: Allah'ın ezelde takdir ettiği şeylerin vakti gelince ilahî irade ve kudretle meydana gelmesi.", "Akaid"),
    ("قدر", "Kader: Allah Teâlâ'nın ezelî ilmiyle kâinatta olmuş ve olacak her şeyi ölçü, miktar ve keyfiyetiyle önceden bilip takdir etmesi.", "Akaid"),
    ("كسب", "Kesb: Kulun cüz'î iradesini bir fiili yapmaya veya terk etmeye yöneltmesi; Ehl-i Sünnet'e göre fiilin yaratıcısı Allah, kesbedeni kuldur.", "Akaid"),
    ("عصمه", "İsmet: Peygamberlerin peygamberlik öncesinde ve sonrasında küfür, şirk ve kasten büyük günah işlemekten korunmuş olması sıfatı.", "Akaid"),
    ("معجزه", "Mûcize: Peygamberlerin nübüvvet davalarını ispatlamak üzere Allah'ın izniyle tabiat kanunlarını aşan harikulade olaylar göstermesi.", "Akaid"),
    ("كرامه", "Kerâmet: Peygamberine tam tabi olan takva ve velayet sahibi salih kulların elinde zuhur eden harikulade haller.", "Akaid"),
    ("استدراج", "İstidrâc: Kâfir veya günahkâr kimselerin elinde heva ve heveslerine uygun olarak zuhur eden ve onları helake yaklaştıran aldatıcı haller.", "Akaid"),
    ("معاد", "Meâd: Kıyametten sonra insanların yeniden dirilip Allah'ın huzuruna dönmesi, toplanması ve hesaba çekilmesi.", "Akaid"),
    ("برزخ", "Berzah: Ölüm ile kıyametteki yeniden diriliş arasında ruhların bulunduğu kabir âlemi ve geçiş dönemi.", "Akaid"),
    ("ميزان", "Mîzân: Ahirette insanların amellerinin hayır ve şer cihetinden tartıldığı hakiki ve adil ilahî terazi.", "Akaid"),
    ("صراط", "Sırât: Cehennemin üzerine kurulan, kıldan ince kılıçtan keskin, müminlerin amellerine göre hızla geçip cennete ulaşacağı köprü.", "Akaid"),
    ("شفاعه", "Şefâat: Ahirette Peygamber Efendimiz'in (s.a.v.) ve izin verilen salihlerin günahkâr müminlerin bağışlanması veya derecelerinin yükselmesi için Allah'a yalvarması.", "Akaid"),
    ("رؤيه الله", "Rü'yetullah: Müminlerin cennette Allah Teâlâ'yı keyfiyetsiz, mekânsız, yönsüz ve benzersiz olarak cemâlini temaşa etmesi.", "Akaid"),

    # --- HADİS USÛLÜ TERİMLERİ ---
    ("متن", "Metin: Bir hadis-i şerifin râvîler zincirinden sonra gelen asıl söz, fiil veya hüküm kısmı.", "Hadis"),
    ("اسناد", "İsnâd / Sened: Hadis metnini ilk söyleyen veya rivayet eden zâta kadar ulaştıran râvîler zinciri.", "Hadis"),
    ("متواتر", "Mütevâtir: Yalan üzerinde ittifak etmeleri aklen imkânsız olan büyük bir topluluğun nesilden nesile aktardığı kesin bilgi ifade eden hadis.", "Hadis"),
    ("احاد", "Âhâd Hadis: Mütevâtir derecesine ulaşmayan, bir veya birkaç koldan rivayet edilen hadisler (Meşhûr, Azîz ve Garîb kısımları vardır).", "Hadis"),
    ("صحيح", "Sahih Hadis: Adâlet ve zabt sahibi râvîlerin muttasıl bir senetle şâzz ve illetten uzak olarak rivayet ettiği hadis.", "Hadis"),
    ("حسن", "Hasen Hadis: Râvîsinin zabt sıfatındaki hafif kusur dışında sahih hadisin bütün şartlarını taşıyan makbul hadis.", "Hadis"),
    ("ضعيف", "Zayıf Hadis: Sahih ve hasen hadisin şartlarından birini veya birkaçını taşımayan hadis.", "Hadis"),
    ("موضوع", "Mevzû' Hadis: Peygamber Efendimiz'e (s.a.v.) ait olmadığı halde uydurulup O'na isnat edilen batıl söz; hadis değildir.", "Hadis"),
    ("مرفوع", "Merfû': Doğrudan Hz. Peygamber'e (s.a.v.) isnat edilen söz, fiil veya takrir.", "Hadis"),
    ("موقوف", "Mevkûf: Sahâbîye isnat edilen söz veya fiil.", "Hadis"),
    ("مقطوع", "Maktû': Tâbiîn veya tebe-i tâbiîne isnat edilen söz veya fetva.", "Hadis"),
    ("متصل", "Muttasıl: Senedindeki her râvînin hadisi bizzat kendi hocasından işittiği kesintisiz isnad.", "Hadis"),
    ("مرسل", "Mürsel: Tâbiînin sahâbî râvîyi atlayarak doğrudan 'Resûlullah buyurdu ki' diyerek rivayet ettiği hadis.", "Hadis"),
    ("منقطع", "Münkatı': Senedinde bir veya peş peşe olmamak üzere birkaç râvînin düştüğü hadis.", "Hadis"),
    ("معضل", "Mu'dal: İsnadında peş peşe iki veya daha fazla râvînin düştüğü hadis.", "Hadis"),
    ("معلق", "Muallak: Senedinin başından bir veya birkaç râvînin ya da senedin tamamının hazfedilerek zikredildiği hadis.", "Hadis"),
    ("مدلس", "Müdelles: Râvînin görüşmediği veya görüşüp de o hadisi bizzat işitmediği çağdaşından işitmiş gibi bir lafızla rivayet ettiği hadis.", "Hadis"),
    ("شاذ", "Şâzz: Güvenilir bir râvînin kendisinden daha sika râvîlere aykırı olarak tek başına yaptığı rivayet.", "Hadis"),
    ("جرح وتعديل", "Cerh ve Ta'dîl: Hadis râvîlerinin adalet ve zabt durumlarını, rivayetlerinin kabul veya reddedileceğini inceleyen hadis tenkit ilmi.", "Hadis"),

    # --- TEFSİR VE KUR'AN İLİMLERİ ---
    ("تفسير", "Tefsir: Kur'ân-ı Kerîm'in âyetlerini beşer takati nispetinde Arap lisanı, siyak, sibak ve peygamber beyanı çerçevesinde açıklama ve mânâlandırma ilmi.", "Tefsir"),
    ("تاويل", "Te'vîl: Âyeti nassın zahirî manasından muhtemel ve Kitap-Sünnet ruhuna uygun daha derin bir manaya yönlendirmek.", "Tefsir"),
    ("اسباب النزول", "Esbâb-ı Nüzûl: Âyetlerin inmesine vesile olan tarihî hadiseler, sualler ve durumlar.", "Tefsir"),
    ("ناسخ ومنسوخ", "Nâsih ve Mensûh: Şer'î bir hükmün sonradan gelen bir başka âyet veya nass ile kaldırılması; hükmü kaldıran âyete nâsih, kalkan hükme mensûh denir.", "Tefsir"),
    ("محكم", "Muhkem: Manası açık, te'vil ve ihtimale yer bırakmayan, dinin ana kaidelerini belirleyen kesin âyetler.", "Tefsir"),
    ("متشابه", "Müteşâbih: Hakiki manasını ancak Allah'ın bildiği veya derin ilim sahiplerinin tefekkürle idrak edebileceği kapalı lafızlar.", "Tefsir"),
    ("مجاز", "Mecâz: Bir kelimenin asıl lügat manası dışında aradaki bir alaka ve karîne sebebiyle başka bir manada kullanılması.", "Tefsir"),
    ("حقيقه", "Hakikat: Bir kelimenin vaz'edildiği asıl lügat manasında kullanılması.", "Tefsir"),
    ("عام", "Âmm: Tek bir lafızla muayyen bir sınır olmaksızın kendi cinsine dahil olan bütün fertleri içine alan lafız.", "Tefsir"),
    ("خاص", "Hâss: Tek bir fert veya muayyen fertler için vazolunmuş sınırlı lafız.", "Tefsir"),
    ("تجويد", "Tecvîd: Kur'ân harflerini mahreçlerinden sıfatlarına uygun olarak hakkıyla ve tertîl üzere okuma kaideleri.", "Tefsir"),

    # --- TASAVVUF VE AHLAK TERİMLERİ ---
    ("اخلاص", "İhlas: Bütün ibadet ve amelleri yalnızca Allah rızası için yapmak; amele dünya menfaati ve riya karıştırmamak.", "Ahlâk"),
    ("رياء", "Riyâ: İbadet ve hayırları Allah rızası için değil, insanların beğenisini kazanmak ve övgü almak için yapmak; küçük şirk sayılmıştır.", "Ahlâk"),
    ("عجب", "Ucub: Kişinin işlediği ibadet veya ameli kendi nefsinin marifeti bilip kendini beğenmesi, ameliyle gururlanması.", "Ahlâk"),
    ("كبر", "Kibir: Kendini başkalarından üstün görüp hakikati inkâr etmek ve insanları hor görmek.", "Ahlâk"),
    ("تواضع", "Tevâzu': Hakkı kabul edip boyun eğmek ve insanlara karşı alçakgönüllü ve müşfik davranmak.", "Ahlâk"),
    ("صبر", "Sabır: Başa gelen musibetlere sızlanmadan katlanmak, günahlardan kaçınmakta nefse hakim olmak ve ibadetlere devam etmekte sebat göstermek.", "Ahlâk"),
    ("شكر", "Şükür: Nimetin hakiki sahibinin Allah olduğunu bilip verilen nimetleri O'nun rızasına uygun yolda kullanmak.", "Ahlâk"),
    ("توكل", "Tevekkül: Bir işin gerçekleşmesi için gerekli bütün meşru sebeplere sarıldıktan sonra neticeyi tam bir teslimiyetle Allah'a havale etmek.", "Ahlâk"),
    ("رضا", "Rızâ: Allah'ın kazasına, hükmüne ve takdirine kalben itirazsız boyun eğip iç huzuru bulmak.", "Ahlâk"),
    ("زهد", "Zühd: Kalpte dünya muhabbetini söndürüp ahiret azığına ve Allah sevgisine yönelmek; dünyaya rağbet etmemek.", "Ahlâk"),
    ("ورع", "Verâ': Şüpheli şeylerden harama düşme endişesiyle şiddetle kaçınmak; helal dairesinde dahi aşırılıktan sakınmak.", "Ahlâk"),
    ("تقوى", "Takvâ: Allah'ın emirlerine sarılıp yasaklarından sakınarak O'nun azabından korunmak; kalbi günahtan muhafaza etmek.", "Ahlâk"),
    ("خوف", "Havf: Allah'ın gazabından, celâlinden ve rızasından mahrum kalmaktan korkmak.", "Ahlâk"),
    ("رجاء", "Recâ': Allah'ın nihayetsiz rahmetine, affına ve mağfiretine güvenip ümitvar olmak.", "Ahlâk"),
    ("مراقبه", "Murâkabe: Kulun her an ve her nefeste Allah Teâlâ'nın kendisini gördüğünü, kalbinden geçenleri bildiğini hatırda tutması.", "Ahlâk"),
    ("محاسبه", "Muhâsebe: Kulun her gün veya gece kendi nefsini hesaba çekip geçmiş amellerinin teftişini yapması.", "Ahlâk"),
    ("قلب سليم", "Kalb-i Selîm: Şirkten, nifaktan, kibirden, hasetten ve dünyevî marazlardan arınmış, yalnız Allah sevgisiyle dolu tertemiz kalp.", "Ahlâk"),
    ("نفس اماره", "Nefs-i Emmâre: Kuluna daima kötülüğü, haramı ve şehveti emreden terbiye edilmemiş ham nefis mertebesi.", "Ahlâk"),
    ("نفس مطمئنه", "Nefs-i Mutmainne: İman, zikir ve marifetle sükûnete ermiş, şüphe ve vesveselerden kurtulmuş olgun nefis mertebesi.", "Ahlâk")
]


def update_database(db_path: Path) -> None:
    print(f"\nExpanding dictionary entries in: {db_path}")
    if not db_path.exists():
        return

    con = sqlite3.connect(db_path)
    cur = con.cursor()

    # Insert or update terms into dictionary_entries
    inserted = 0
    for headword_ar, meaning_tr, category in TERMS_DATA:
        # Check if already exists with same headword
        cur.execute("SELECT id FROM dictionary_entries WHERE headword_ar=?", (headword_ar,))
        row = cur.fetchone()
        source_label = f"İslâmî İlimler Istılahları ({category})"
        if not row:
            cur.execute(
                "INSERT INTO dictionary_entries (headword_ar, meaning_tr, source, license) VALUES (?, ?, ?, ?)",
                (headword_ar, meaning_tr, source_label, "Klasik İslami Miras")
            )
            inserted += 1
        else:
            # If exists but from wikisozluk, we update or augment
            cur.execute(
                "UPDATE dictionary_entries SET meaning_tr=?, source=? WHERE id=?",
                (meaning_tr, source_label, row[0])
            )

    con.commit()
    total = cur.execute("SELECT count(*) FROM dictionary_entries").fetchone()[0]
    print(f"Total dictionary_entries: {total} (newly added/updated: {len(TERMS_DATA)})")
    con.close()


def main() -> None:
    for db_dir in DB_DIRS:
        lugat_db = db_dir / "lugat.db"
        update_database(lugat_db)

    # Re-package seed
    from build_dictionary_seed import main as build_seed
    build_seed()
    print("Dictionary expansion and seed rebuild completed successfully.")


if __name__ == "__main__":
    main()
