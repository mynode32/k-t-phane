import sqlite3
import os
import shutil
import re

# Comprehensive mapping of Kutub al-Sittah & classical hadith book English chapter names to authentic Turkish titles
TRANSLATIONS = {
    # General / Core
    'revelation': "Vahyin Başlangıcı (Kitâbü Bed'i'l-Vahy)",
    'belief': "İman Kitabı (Kitâbü'l-Îmân)",
    'faith': "İman Kitabı (Kitâbü'l-Îmân)",
    'the book of faith': "İman Kitabı (Kitâbü'l-Îmân)",
    'the book on faith': "İman Kitabı (Kitâbü'l-Îmân)",
    'the book of faith and its signs': "İman ve Alâmetleri (Kitâbü'l-Îmân)",
    'knowledge': "İlim Kitabı (Kitâbü'l-İlim)",
    'the book of knowledge': "İlim Kitabı (Kitâbü'l-İlim)",
    'chapters on knowledge': "İlim Bölümleri (Kitâbü'l-İlim)",
    "ablutions (wudu')": "Abdest Kitabı (Kitâbü'l-Vudû)",
    'purification': "Tahâret Kitabı (Kitâbü't-Tahâre)",
    'the book of purification': "Tahâret Kitabı (Kitâbü't-Tahâre)",
    'the book on purification': "Tahâret Kitabı (Kitâbü't-Tahâre)",
    'purification (kitab al-taharah)': "Tahâret Kitabı (Kitâbü't-Tahâre)",
    'the book of purification and its sunnah': "Tahâret ve Sünnetleri (Kitâbü't-Tahâre)",
    'bathing (ghusl)': "Gusül Kitabı (Kitâbü'l-Gusl)",
    'the book of ghusl and tayammum': "Gusül ve Teyemmüm Kitabı",
    'the book of water': "Sular Kitabı (Kitâbü'l-Miyâh)",
    'menstrual periods': "Hayız Kitabı (Kitâbü'l-Hayz)",
    'the book of menstruation and istihadah': "Hayız ve İstihâze Kitabı",
    'the book of menstruation': "Hayız Kitabı (Kitâbü'l-Hayz)",
    'rubbing hands and feet with dust (tayammum)': "Teyemmüm Kitabı (Kitâbü't-Teyemmüm)",
    'prayers (salat)': "Namaz Kitabı (Kitâbü's-Salât)",
    'the book of prayers': "Namaz Kitabı (Kitâbü's-Salât)",
    'the book of the prayer': "Namaz Kitabı (Kitâbü's-Salât)",
    'the book on salat (prayer)': "Namaz Kitabı (Kitâbü's-Salât)",
    'prayer (kitab al-salat)': "Namaz Kitabı (Kitâbü's-Salât)",
    'prayer': "Namaz Kitabı (Kitâbü's-Salât)",
    'the book of salah': "Namaz Kitabı (Kitâbü's-Salât)",
    'times of the prayers': "Namaz Vakitleri (Kitâbü Mevâkîti's-Salât)",
    'the times of prayer': "Namaz Vakitleri (Kitâbü Mevâkîti's-Salât)",
    'the book of the times (of prayer)': "Namaz Vakitleri Kitabı",
    'call to prayers (adhaan)': "Ezan Kitabı (Kitâbü'l-Ezân)",
    'call to prayers (adhan)': "Ezan Kitabı (Kitâbü'l-Ezân)",
    'the book of the adhan (the call to prayer)': "Ezan Kitabı (Kitâbü'l-Ezân)",
    'the book of the adhan and the sunnah regarding it': "Ezan ve İlgili Sünnetler Kitabı",
    'friday prayer': "Cuma Namazı (Kitâbü'l-Cum'a)",
    'the book on the day of friday': "Cuma Günü ve Namazı Kitabı",
    'the book of jumu\'ah (friday prayer)': "Cuma Namazı Kitabı (Kitâbü'l-Cum'a)",
    "jumu'a": "Cuma Namazı Kitabı (Kitâbü'l-Cum'a)",
    'fear prayer': "Korku Namazı (Kitâbü Salâti'l-Havf)",
    'the fear prayer': "Korku Namazı (Kitâbü Salâti'l-Havf)",
    'the book of the fear prayer': "Korku Namazı Kitabı",
    'the two festivals (eids)': "Bayram Namazları (Kitâbü'l-Îdeyn)",
    'the two \'ids': "Bayram Namazları (Kitâbü'l-Îdeyn)",
    'the book on the two eids': "Bayram Namazları Kitabı",
    'the book of the prayer for the two \'eids': "İki Bayram Namazı Kitabı",
    'witr prayer': "Vitir Namazı (Kitâbü'l-Vitr)",
    'the book on al-witr': "Vitir Namazı Kitabı (Kitâbü'l-Vitr)",
    'prayer (kitab al-salat): detailed injunctions about witr': "Vitir Namazı Hükümleri",
    'invoking allah for rain (istisqaa)': "Yağmur Duası / İstiskâ (Kitâbü'l-İstiskâ)",
    'the book of the prayer for rain (kitab al-istisqa\')': "İstiskâ (Yağmur Duası) Kitabı",
    'the book of praying for rain (al-istisqa\')': "İstiskâ (Yağmur Duası) Kitabı",
    'asking for rain': "Yağmur Duası (İstiskâ)",
    'eclipses': "Küsûf ve Hüsûf Namazı (Kitâbü'l-Küsûf)",
    'the eclipse prayer': "Güneş ve Ay Tutulması Namazı (Kitâbü'l-Küsûf)",
    'the book of eclipses': "Küsûf (Güneş Tutulması) Namazı Kitabı",
    "prostration during recital of qur'an": "Tilâvet Secdesi (Kitâbü Sücûdi'l-Kur'ân)",
    'prayer (kitab al-salat): prostration while reciting the qur\'an': "Tilâvet Secdesi Hükümleri",
    'shortening the prayers (at-taqseer)': "Seferî Namaz / Kasr-ı Salât",
    'prayer (kitab al-salat): detailed rules of law about the prayer during journey': "Seferde Namazın Kısaltılması (Kasr-ı Salât)",
    'the book of shortening the prayer when traveling': "Yolculukta Namazın Kısaltılması",
    'the book on traveling': "Yolculuk ve Sefer Hükümleri",
    'shortening the prayer': "Namazın Kısaltılması (Kasr-ı Salât)",
    'prayer at night (tahajjud)': "Teheccüd / Gece Namazı (Kitâbü't-Teheccüd)",
    'tahajjud': "Teheccüd / Gece Namazı (Kitâbü't-Teheccüd)",
    'the book of qiyam al-lail (the night prayer) and voluntary prayers during the day': "Gece İbadeti (Kıyâmü'l-Leyl) ve Nafileler",
    'praying at night in ramadaan (taraweeh)': "Terâvih Namazı (Kitâbü Salâti't-Terâvîh)",
    'prayer in ramadan': "Ramazan Geceleri ve Terâvih Namazı",
    'prayer (kitab al-salat): detailed injunctions about ramadan': "Ramazan Ayı Namaz Hükümleri",
    'prayer (kitab al-salat): voluntary prayers': "Tatavvu / Nafile Namazlar",
    'virtues of prayer at masjid makkah and madinah': "Mescid-i Harâm ve Mescid-i Nebevî'de Namazın Fazileti",
    'actions while praying': "Namaz Esnasındaki Ameller ve Hareketler",
    'forgetfulness in prayer': "Namazda Yanılma / Sehiv Secdesi",
    'the book of forgetfulness (in prayer)': "Namazda Sehiv / Yanılma Kitabı",
    'the book of the at-tatbiq (clasping one\'s hands together)': "Namazda Elleri Birleştirme (Tatbîk)",
    'the book of the masjids': "Mescidler Kitabı (Kitâbü'l-Mesâcid)",
    'the book of the mosques and the congregations': "Mescidler ve Cemaatle Namaz Kitabı",
    'the book on the mosques and the congregations': "Mescidler ve Cemaatle Namaz",
    'prayer in congregation': "Cemaatle Namaz (Kitâbü Salâti'l-Cemâa)",
    'the book of the commencement of the prayer': "Namaza Başlama (İftitâh) Kitabı",
    'the book of leading the prayer (al-imamah)': "İmamlık ve Cemaat Kitabı (Kitâbü'l-İmâme)",
    'establishing the prayer and the sunnah regarding them': "Namazın İkâmesi ve Sünnetleri",
    'the qibla': "Kıble Yönü (Bâbü'l-Kıble)",
    'the book of the qiblah': "Kıble Kitabı (Kitâbü'l-Kıble)",

    # Cenâze
    "funerals (al-janaa'iz)": "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
    'the book of funerals': "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
    'funerals (kitab al-jana\'iz)': "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
    'chapters regarding funerals': "Cenâze Hükümleri (Kitâbü'l-Cenâiz)",
    'the book on jana\'\'iz (funerals)': "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
    'the book on funerals': "Cenâiz Kitabı (Kitâbü'l-Cenâiz)",
    'burials': "Cenâzeler ve Defin (Kitâbü'l-Cenâiz)",

    # Zekât & Oruç & Hac
    'obligatory charity tax (zakat)': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'zakat': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'zakat (kitab al-zakat)': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'the book of zakat': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'the book of zakah': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'the book on zakat': "Zekât Kitabı (Kitâbü'z-Zekât)",
    'the chapters regarding zakat': "Zekât Hükümleri Bölümleri",
    'sadaqa': "Sadaka Kitabı (Kitâbü's-Sadaka)",
    'hajj (pilgrimage)': "Hac Kitabı (Kitâbü'l-Hac)",
    'hajj': "Hac Kitabı (Kitâbü'l-Hac)",
    'the book of hajj': "Hac Kitabı (Kitâbü'l-Hac)",
    'the book on hajj': "Hac Kitabı (Kitâbü'l-Hac)",
    'the rites of hajj (kitab al-manasik wa\'l-hajj)': "Hac Menâsiki Kitabı (Kitâbü'l-Menâsik)",
    'chapters on hajj rituals': "Hac Menâsiki Bölümleri",
    '`umrah (minor pilgrimage)': "Umre Kitabı (Kitâbü'l-Umre)",
    'the book of \'umra': "Umre Kitabı (Kitâbü'l-Umre)",
    'pilgrims prevented from completing the pilgrimage': "Hacdan Alıkonulanlar / İhsâr (Kitâbü'l-Muhsar)",
    'penalty of hunting while on pilgrimage': "Hacda İhramlıyken Avlanmanın Cezası",
    'virtues of madinah': "Medine-i Münevvere'nin Faziletleri",
    'madina': "Medine-i Münevvere'nin Faziletleri",
    'fasting': "Oruç Kitabı (Kitâbü's-Savm)",
    'fasting (kitab al-siyam)': "Oruç Kitabı (Kitâbü's-Sıyâm)",
    'the book of fasting': "Oruç Kitabı (Kitâbü's-Savm)",
    'the book on fasting': "Oruç Kitabı (Kitâbü's-Savm)",
    'virtues of the night of qadr': "Kadir Gecesinin Fazileti",
    "retiring to a mosque for remembrance of allah (i'tikaf)": "İ'tikâf Kitabı (Kitâbü'l-İ'tikâf)",
    'i\'tikaf in ramadan': "Ramazan'da İ'tikâf (Kitâbü'l-İ'tikâf)",

    # Alışveriş & Muâmelât
    'sales and trade': "Büyû' / Alışveriş ve Ticaret Kitabı (Kitâbü'l-Büyû')",
    'the book on business': "Alışveriş ve Ticaret Kitabı (Kitâbü'l-Büyû')",
    'commercial transactions (kitab al-buyu)': "Büyû' / Ticaret Hukuku Kitabı",
    'business transactions': "Büyû' ve Muâmelât Kitabı",
    'the chapters on business transactions': "Alışveriş ve Ticaret Bölümleri",
    'the book of financial transactions': "Mâlî Muâmelât Kitabı",
    'sales in which a price is paid for goods to be delivered later (as-salam)': "Selem Satışı (Kitâbü's-Selem)",
    "shuf'a": "Şüf'a / Ön Alım Hakkı (Kitâbü'ş-Şüf'a)",
    'pre-emption': "Şüf'a / Ön Alım Hakkı",
    'the chapters on pre-emption': "Şüf'a Bölümleri",
    'pre-emption in property': "Mülkiyette Şüf'a Hakkı",
    'hiring': "İcâre / Kiralama ve İşçi Ücreti (Kitâbü'l-İcâre)",
    'wages (kitab al-ijarah)': "İcâre ve Ücretler Kitabı",
    'transferance of a debt from one person to another (al-hawaala)': "Havâle / Borcun Nakli (Kitâbü'l-Havâle)",
    'kafalah': "Kefâlet Kitabı (Kitâbü'l-Kefâle)",
    'representation, authorization, business by proxy': "Vekâlet Kitabı (Kitâbü'l-Vekâle)",
    'agriculture': "Ziraat, Çiftçilik ve Müzâraa (Kitâbü'l-Müzâraa)",
    'the book of agriculture': "Ziraat Kitabı (Kitâbü'l-Hars ve'l-Müzâraa)",
    'sharecropping': "Müzâraa ve Ortakçılık",
    'renting land': "Toprak Kiralanması (İcâretü'l-Ard)",
    'qirad': "Mudarabe / Emek-Sermaye Ortaklığı (Kırâd)",
    'distribution of water': "Müsâkât ve Su Paylaşımı (Kitâbü'l-Müsâkât)",
    'loans, payment of loans, freezing of property, bankruptcy': "İstikrâz, Borç Ödeme ve İflas Kitabı",
    'khusoomaat': "Husûmetler ve Davalar Kitabı (Kitâbü'l-Husûmât)",
    'lost things picked up by someone (luqatah)': "Lukata / Buluntu Eşya (Kitâbü'l-Lukata)",
    'the book of lost and found items': "Buluntu Eşya / Lukata Kitabı",
    'the chapters on lost property': "Lukata Bölümleri",
    'oppressions': "Mezâlim ve Gasp Kitabı (Kitâbü'l-Mezâlim)",
    'partnership': "Şirket / Ortaklık Kitabı (Kitâbü'ş-Şerike)",
    'mortgaging': "Rehin Kitabı (Kitâbü'r-Rehn)",
    'the chapters on pawning': "Rehin Hükümleri Bölümleri",
    'manumission of slaves': "İ'tâk / Köle Âzadı Kitabı (Kitâbü'l-İ'tâk)",
    'the book of manumission of slaves': "Köle Âzadı Kitabı (Kitâbü'l-İ'tâk)",
    'the chapters on manumission (of slaves)': "Köle Âzadı Bölümleri",
    'setting free and wala\'': "Azad Etme ve Velâ Hakkı",
    'makaatib': "Mükâtebe / Bedel Karşılığı Azad Kitabı (Kitâbü'l-Mükâteb)",
    'the mukatab': "Mükâtebe Kitabı (Kitâbü'l-Mükâteb)",
    'the mudabbar': "Müdebber / Vefata Bağlı Azad",
    'gifts': "Hibe ve Hediyeler Kitabı (Kitâbü'l-Hibe)",
    'the chapters on gifts': "Hibe ve Bağış Bölümleri",
    'the book of presents': "Hediyeleşme Kitabı",
    'the book of ar-ruqba': "Rukbâ ve Umrâ (Şartlı Hibe)",
    'the book of endowments': "Vakıf Kitabı (Kitâbü'l-Evkâf)",
    'the chapters on charity': "Sadaka ve Hayır Bölümleri",
    'witnesses': "Şehâdât / Şahitlik Kitabı (Kitâbü'ş-Şehâdât)",
    'chapters on witnesses': "Şahitlik Bölümleri",
    'peacemaking': "Sulh / Barış Kitabı (Kitâbü's-Sulh)",
    'conditions': "Şurût / Şartlar Kitabı (Kitâbü'ş-Şurût)",
    'wills and testaments (wasaayaa)': "Vasiyetler Kitabı (Kitâbü'l-Vesâyâ)",
    'wills (kitab al-wasaya)': "Vasiyetler Kitabı (Kitâbü'l-Vesâyâ)",
    'wills and testaments': "Vasiyetler Kitabı (Kitâbü'l-Vesâyâ)",
    'the chapters on wills': "Vasiyetler Bölümleri",
    'chapters on wasaya (wills and testament)': "Vasiyetler Bölümleri",
    'chapters on wala\' and gifts': "Velâ ve Hibe Bölümleri",
    "laws of inheritance (al-faraa'id)": "Ferâiz / Miras Hukuku (Kitâbü'l-Ferâiz)",
    'shares of inheritance (kitab al-fara\'id)': "Ferâiz / Miras Payları Kitabı",
    'fara\'id': "Ferâiz / Miras Hukuku Kitabı",
    'chapters on inheritance': "Miras Hukuku Bölümleri",
    'chapters on shares of inheritance': "Ferâiz / Miras Payları Bölümleri",

    # Aile / Nikâh / Talâk
    'wedlock, marriage (nikaah)': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
    'marriage (kitab al-nikah)': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
    'marriage': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
    'the book on marriage': "Nikâh Kitabı (Kitâbü'n-Nikâh)",
    'the chapters on marriage': "Nikâh Bölümleri",
    'divorce': "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)",
    'divorce (kitab al-talaq)': "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)",
    'the book on divorce and li\'an': "Boşanma ve Liân Kitabı (Kitâbü't-Talâk ve'l-Liân)",
    'the book of divorce': "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)",
    'the chapters on divorce': "Talâk / Boşanma Bölümleri",
    'the book on suckling': "Radâ / Süt Emzirme Hükümleri",
    'suckling': "Radâ / Süt Hısımlığı",
    'the book of the kind treatment of women': "Kadınlara İyi Muamele ve Hakları",
    'supporting the family': "Nafakalar Kitabı (Kitâbü'n-Nefakât)",

    # Cihad & Siyer & Fedâil
    'fighting for the cause of allah (jihaad)': "Cihad ve Siyer Kitabı (Kitâbü'l-Cihâd ve's-Siyer)",
    'jihad (kitab al-jihad)': "Cihad Kitabı (Kitâbü'l-Cihâd)",
    'jihad': "Cihad Kitabı (Kitâbü'l-Cihâd)",
    'the book on jihad': "Cihad Kitabı (Kitâbü'l-Cihâd)",
    'the book of jihad': "Cihad Kitabı (Kitâbü'l-Cihâd)",
    'the book on virtues of jihad': "Cihadın Faziletleri Kitabı",
    'the chapters on jihad': "Cihad Bölümleri",
    'one-fifth of booty to the cause of allah (khumus)': "Humus / Ganimet Payı Kitabı (Kitâbü'l-Humus)",
    "jizyah and mawaada'ah": "Cizye ve Mütareke Kitabı (Kitâbü'l-Cizye)",
    'tribute, spoils, and rulership (kitab al-kharaj, wal-fai\' wal-imarah)': "Harâc, Fey ve İmarât Kitabı",
    'the book of distribution of al-fay\'': "Fey Taksimi Kitabı",
    'the book of fighting [the prohibition of bloodshed]': "Kan Dökmekten Sakınma ve Savaş Hükümleri",
    'the book of horses, races and shooting': "Atlar, Yarışlar ve Okçuluk Kitabı",
    'the book of al-bay\'ah': "Biat Kitabı (Kitâbü'l-Bey'a)",
    'the oath of allegiance': "Biat Kitabı (Kitâbü'l-Bey'a)",
    'the office of the judge (kitab al-aqdiyah)': "Kadılık ve Yargılama Kitabı (Kitâbü'l-Akdiye)",
    'judgments (ahkaam)': "Ahkâm ve Kazâ Kitabı (Kitâbü'l-Ahkâm)",
    'judgements': "Ahkâm ve Hükümler Kitabı",
    'the chapters on judgements from the messenger of allah': "Resûlullah'ın (s.a.v.) Hüküm ve Yargıları",
    'the chapters on rulings': "Ahkâm ve Yargı Bölümleri",
    'the book of the etiquette of judges': "Hâkimlik ve Kadılık Edepleri Kitabı",

    # Enbiyâ, Menâkıb, Siyer
    'beginning of creation': "Yaratılışın Başlangıcı (Kitâbü Bed'i'l-Halk)",
    'prophets': "Enbiyâ / Peygamberler Kıssaları (Kitâbü Ehâdîsi'l-Enbiyâ)",
    'virtues and merits of the prophet (pbuh) and his companions': "Resûlullah (s.a.v.) ve Ashâbının Faziletleri",
    'companions of the prophet': "Fedâilü's-Sahâbe / Ashâb-ı Kirâm'ın Faziletleri",
    'merits of the helpers in madinah (ansaar)': "Ensâr'ın Menkıbeleri (Menâkıbü'l-Ensâr)",
    'military expeditions led by the prophet (pbuh) (al-maghaazi)': "Megâzî ve Gazveler Kitabı (Kitâbü'l-Megâzî)",
    'the book on military expeditions': "Megâzî ve Savaşlar Kitabı",
    "prophetic commentary on the qur'an (tafseer of the prophet (pbuh))": "Kur'an Tefsiri Kitabı (Kitâbü't-Tefsîr)",
    "virtues of the qur'an": "Kur'ân-ı Kerîm'in Faziletleri (Kitâbü Fedâili'l-Kur'ân)",
    'the qur\'an': "Kur'ân-ı Kerîm'in Faziletleri ve Tilâveti",
    'the book of commentary on the qur\'an': "Kur'an Tefsiri Kitabı (Kitâbü't-Tefsîr)",
    'chapters on tafsir': "Tefsir Bölümleri (Kitâbü't-Tefsîr)",
    'chapters on the virtues of the qur\'an': "Kur'an'ın Faziletleri Bölümleri",
    'chapters on recitation': "Kıraat ve Tilâvet Bölümleri",
    'dialects and readings of the qur\'an (kitab al-huruf wa al-qira\'at)': "Kıraatler ve Harfler Kitabı",
    'the description of the prophet, may allah bless him and grant him peace': "Resûlullah'ın (s.a.v.) Şemâil ve Sıfatları",
    'the names of the prophet, may allah bless him and grant him peace': "Resûlullah'ın (s.a.v.) Mübarek İsimleri",
    'chapters on virtues': "Fedâil / Faziletler Bölümleri",

    # Yiyecek, İçecek, Kurban, Av
    'food, meals': "Et'ime / Yiyecekler Kitabı (Kitâbü'l-Et'ime)",
    'foods (kitab al-at\'imah)': "Yiyecekler Kitabı (Kitâbü'l-Et'ime)",
    'the book on food': "Yiyecekler Kitabı (Kitâbü'l-Et'ime)",
    'chapters on food': "Yiyecekler Bölümleri",
    'drinks': "Eşribe / İçecekler Kitabı (Kitâbü'l-Eşribe)",
    'drinks (kitab al-ashribah)': "İçecekler Kitabı (Kitâbü'l-Eşribe)",
    'the book on drinks': "İçecekler Kitabı (Kitâbü'l-Eşribe)",
    'chapters on drinks': "İçecekler Bölümleri",
    'hunting, slaughtering': "Av ve Kesim Hayvanları (Kitâbü'z-Zebâih ve's-Sayd)",
    'hunting and slaughtering': "Av ve Boğazlama Kitabı",
    'the book of hunting and slaughtering': "Av ve Zebâih Kitabı",
    'the book on hunting': "Avcılık Kitabı (Kitâbü's-Sayd)",
    'game (kitab al-said)': "Av Hayvanları Kitabı",
    'game': "Av Kitabı (Kitâbü's-Sayd)",
    'chapters on hunting': "Avcılık Bölümleri",
    'chapters on slaughtering': "Boğazlama ve Kesim Bölümleri",
    'sacrifice on occasion of birth (`aqiqa)': "Akîka Kurbanı (Kitâbü'l-Akîka)",
    'the \'aqiqa': "Akîka Kurbanı (Kitâbü'l-Akîka)",
    'the book of al-\'aqiqah': "Akîka Kitabı (Kitâbü'l-Akîka)",
    'al-adha festival sacrifice (adaahi)': "Kurban Kitabı (Kitâbü'l-Edâhî)",
    'sacrifice (kitab al-dahaya)': "Kurban Kitabı (Kitâbü'd-Dahâyâ)",
    'sacrificial animals': "Kurbanlık Hayvanlar (Kitâbü'd-Dahâyâ)",
    'the book of ad-dahaya (sacrifices)': "Kurbanlar Kitabı (Kitâbü'd-Dahâyâ)",
    'the book on sacrifices': "Kurban Kitabı (Kitâbü'l-Edâhî)",
    'chapters on sacrifices': "Kurban Bölümleri",
    'the book of al-fara\' and al-\'atirah': "Fer'a ve Atîre (Câhiliye Kurbanları Hükmü)",

    # Tıp, Giyim, Edeb, Zikir
    'patients': "Hastalar ve Ziyareti (Kitâbü'l-Merdâ)",
    'medicine': "Tıbb-ı Nebevî / Tedavi Kitabı (Kitâbü't-Tıb)",
    'medicine (kitab al-tibb)': "Tıp ve Tedavi Kitabı (Kitâbü't-Tıb)",
    'chapters on medicine': "Tıp ve Sağlık Bölümleri",
    'dress': "Libâs / Giyim Kuşam Kitabı (Kitâbü'l-Libâs)",
    'clothing (kitab al-libas)': "Giyim Kuşam Kitabı (Kitâbü'l-Libâs)",
    'the book on clothing': "Giyim Kuşam Kitabı (Kitâbü'l-Libâs)",
    'chapters on dress': "Giyim Kuşam Bölümleri",
    'the book of adornment': "Zînet ve Süslenme Kitabı (Kitâbü'z-Zîne)",
    'combing the hair (kitab al-tarajjul)': "Saç Bakımı ve Taranma (Kitâbü't-Teraccül)",
    'signet-rings (kitab al-khatam)': "Yüzükler ve Mühür (Kitâbü'l-Hâtem)",
    'hair': "Saç ve Sakal Hükümleri",
    'hot baths (kitab al-hammam)': "Hamam ve Yıkanma Edebi",
    'good manners and form (al-adab)': "Edeb ve Güzel Ahlâk (Kitâbü'l-Edeb)",
    'general behavior (kitab al-adab)': "Genel Edeb ve Ahlâk Kitabı",
    'etiquette': "Edeb ve Ahlâk Kitabı (Kitâbü'l-Edeb)",
    'good character': "Güzel Ahlâk (Hüsnü'l-Huluk)",
    'chapters on manners': "Edeb ve Terbiye Bölümleri",
    'chapters on righteousness and maintaining good relations with relatives': "Sıla-i Rahim ve İyilik Bölümleri",
    'asking permission': "İsti'zân / İzin İsteme ve Selâm",
    'chapters on seeking permission': "İzin İsteme (İsti'zân) Bölümleri",
    'greetings': "Selâmlaşma Kitabı (Kitâbü's-Selâm)",
    'speech': "Söz ve Kelâm Edebi",
    'invocations': "Dualar ve Zikirler (Kitâbü'd-Deavât)",
    'supplication': "Dua ve Zikir Kitabı (Kitâbü'd-Dua)",
    'chapters on supplication': "Dua ve Münâcât Bölümleri",
    'the book pertaining to the remembrance of allah, supplication, repentance and seeking forgiveness': "Zikir, Dua, Tevbe ve İstiğfar Kitabı",
    'the book of repentance': "Tevbe Kitabı (Kitâbü't-Tevbe)",
    'the book of seeking refuge with allah': "İstiâze / Allah'a Sığınma Kitabı",
    'the supplication of the unjustly wronged': "Mazlumun Duası",

    # Zühd, Kader, Kıyamet, Ahiret
    'to make the heart tender (ar-riqaq)': "Rikâk / Kalbi İncelten Öğütler (Kitâbü'r-Rikâk)",
    'the book of heart-melting traditions': "Rikâk ve Zühd Kitabı",
    'the book of zuhd and softening of hearts': "Zühd ve Kalp İnceliği Kitabı",
    'zuhd': "Zühd ve Takvâ Kitabı (Kitâbü'z-Zühd)",
    'chapters on zuhd': "Zühd ve Dünyadan Sakınma Bölümleri",
    'chapters on the description of the day of judgement, ar-riqaq, and al-wara\'': "Kıyamet Sıfatları, Rikâk ve Verâ",
    'divine will (al-qadar)': "Kader Kitabı (Kitâbü'l-Kader)",
    'the decree': "Kader Kitabı (Kitâbü'l-Kader)",
    'chapters on al-qadar': "Kader Bölümleri (Kitâbü'l-Kader)",
    'oaths and vows': "Yeminler ve Adaklar (Kitâbü'l-Eymân ve'n-Nüzûr)",
    'the book on vows and oaths': "Yeminler ve Adaklar Kitabı",
    'vows and oaths': "Yeminler ve Adaklar Kitabı",
    'oaths and vows (kitab al-aiman wa al-nudhur)': "Yeminler ve Adaklar Kitabı",
    'the book of oaths (qasamah), retaliation and blood money': "Kasâme, Kısas ve Diyetler Kitabı",
    'the oath of qasama': "Kasâme Yemini",
    'expiation for unfulfilled oaths': "Yemin Kefâretleri (Kitâbü Keffârâti'l-Eymân)",
    'the chapters on expiation': "Kefâretler Bölümleri",
    'limits and punishments set by allah (hudood)': "Hudûd ve Cezalar (Kitâbü'l-Hudûd)",
    'prescribed punishments (kitab al-hudud)': "Hudûd ve Had Cezaları Kitabı",
    'hudud': "Hudûd / Şer'î Cezalar Kitabı",
    'the book on legal punishments (al-hudud)': "Had Cezaları Kitabı",
    'the chapters on legal punishments': "Had Cezaları Bölümleri",
    'the book of cutting off the hand of the thief': "Hırsızın Cezası Kitabı (Bâbü Kat'i's-Sârık)",
    'blood money (ad-diyat)': "Diyetler Kitabı (Kitâbü'd-Diyât)",
    'types of blood-wit (kitab al-diyat)': "Diyet Türleri ve Hükümleri",
    'blood-money': "Diyetler Kitabı (Kitâbü'd-Diyât)",
    'the book on blood money': "Diyetler Kitabı (Kitâbü'd-Diyât)",
    'the chapters on blood money': "Diyet Bölümleri",
    'apostates': "İrtidad ve Mürtedlerin Hükmü",
    '(statements made under) coercion': "İkrâh / Baskı Altındaki Tasarruflar",
    'tricks': "Hiyel / Hileden Sakınma Kitabı",
    'interpretation of dreams': "Rüya Tabirleri (Kitâbü't-Ta'bîr)",
    'visions': "Rüyalar ve Tabirleri",
    'chapters on dreams': "Rüya Tabirleri Bölümleri",
    'afflictions and the end of the world': "Fiten ve Âhir Zaman Alametleri",
    'trials and fierce battles (kitab al-fitan wa al-malahim)': "Fiten ve Melâhim Kitabı",
    'battles (kitab al-malahim)': "Melâhim / Büyük Savaşlar Kitabı",
    'the book of tribulations and portents of the last hour': "Fiten ve Kıyamet Alametleri Kitabı",
    'tribulations': "Fiten ve İmtihanlar",
    'chapters on al-fitan': "Fitneler ve Kıyamet Alametleri Bölümleri",
    'the promised deliverer (kitab al-mahdi)': "Mehdî ve Âhir Zaman (Kitâbü'l-Mehdî)",
    'wishes': "Temennî Kitabı (Kitâbü't-Temennî)",
    'accepting information given by a truthful person': "Haber-i Vâhidin Kabulü",
    "holding fast to the qur'an and sunnah": "Kur'ân ve Sünnete Sarılmak (Kitâbü'l-İ'tisâm)",
    'model behavior of the prophet (kitab al-sunnah)': "Sünnet-i Seniyye Kitabı (Kitâbü's-Sünne)",
    'the book of the sunnah': "Sünnet Kitabı (Kitâbü's-Sünne)",
    'oneness, uniqueness of allah (tawheed)': "Tevhîd Kitabı (Kitâbü't-Tevhîd)",
    'introduction': "Mukaddime (Giriş)",
    'characteristics of the hypocrites and rulings concerning them': "Münâfıkların Vasıfları ve Hükümleri",
    'characteristics of the day of judgment, paradise, and hell': "Kıyamet Günü, Cennet ve Cehennemin Vasıfları",
    'the book of paradise, its description, its bounties and its inhabitants': "Cennet, Nimetleri ve Ehli Kitabı",
    'the book on the description of hellfire': "Cehennemin Sıfatları Kitabı",
    'chapters on the description of paradise': "Cennetin Tasviri Bölümleri",
    'jahannam': "Cehennem Azabı (Kitâbü Cehennem)",
    'the evil eye': "Nazar ve Göz Değmesi",
    'divination and omens (kitab al-kahanah wa al-tatayyur)': "Kâhinlik ve Uğursuzluk Sayma Hükmü",
    'chapters on parables': "Emsâl / Meseller ve Temsiller",
    'general subjects': "Müteferrik / Genel Konular",
    "the book of i'tikaf": "İ'tikâf Kitabı (Kitâbü'l-İ'tikâf)",
    'the book of suckling': "Süt Emzirme / Radâ Kitabı (Kitâbü'r-Radâ)",
    'the book of invoking curses': "Liân / Karşılıklı Lanetleşme (Kitâbü'l-Liân)",
    'the book of emancipating slaves': "Köle Azadı Kitabı (Kitâbü'l-I'tk)",
    'the book of transactions': "Alışveriş ve Muâmelât Kitabı (Kitâbü'l-Büyû')",
    'the book of musaqah': "Müsâkât ve Ziraat Kitabı (Kitâbü'l-Müsâkât)",
    'the book of gifts': "Hibe ve Bağış Kitabı (Kitâbü'l-Hibe)",
    'the book of vows': "Adaklar Kitabı (Kitâbü'n-Nüzûr)",
    'the book of legal punishments': "Hudûd ve Şer'î Cezalar Kitabı (Kitâbü'l-Hudûd)",
    'the book of judicial decisions': "Kazâ ve Yargı Hükümleri Kitabı (Kitâbü'l-Akdiye)",
    'the book of lost property': "Lukata / Buluntu Eşya Kitabı (Kitâbü'l-Lukata)",
    'the book on government': "İmâret / Devlet İdaresi Kitabı (Kitâbü'l-İmâre)",
    'the book of hunting, slaughter, and what may be eaten': "Av, Boğazlama ve Yenecek Hayvanlar (Kitâbü's-Sayd ve'z-Zebâih)",
    'the book of sacrifices': "Kurban Kitabı (Kitâbü'l-Edâhî)",
    'the book of clothes and adornment': "Libâs ve Zînet Kitabı (Kitâbü'l-Libâs ve'z-Zîne)",
    'the book of greetings': "Selâmlaşma Kitabı (Kitâbü's-Selâm)",
    'the book concerning the use of correct words': "Edebî ve Doğru Söz Kullanımı Kitabı (Kitâbü'l-Elfâz mine'l-Edeb)",
    'the book of poetry': "Şiir Kitabı (Kitâbü'ş-Şi'r)",
    'the book of virtues': "Fedâil / Faziletler Kitabı (Kitâbü'l-Fedâil)",
    'the book of the merits of the companions': "Ashâb-ı Kirâm'ın Faziletleri (Fedâilü's-Sahâbe)",
    'the book of destiny': "Kader Kitabı (Kitâbü'l-Kader)",
    'knowledge (kitab al-ilm)': "İlim Kitabı (Kitâbü'l-İlim)",
    'purity': "Tahâret / Temizlik Kitabı (Kitâbü't-Tahâre)",
    'slaughtering animals': "Boğazlama ve Zebâih Kitabı (Kitâbü'z-Zebâih)"
}

def clean_key(s):
    return s.strip().lower()

def translate_name(raw_name):
    if not raw_name or not raw_name.strip():
        return ""
    key = clean_key(raw_name)
    if key in TRANSLATIONS:
        return TRANSLATIONS[key]
    
    # Try removing leading/trailing punctuation or "the book of"
    for k, v in TRANSLATIONS.items():
        if k == key:
            return v
    
    # Substring / pattern matching
    if 'purification' in key or 'taharah' in key:
        return "Tahâret Kitabı (Kitâbü't-Tahâre)"
    if 'prayer' in key or 'salat' in key or 'salah' in key:
        return "Namaz Kitabı (Kitâbü's-Salât)"
    if 'fasting' in key or 'siyam' in key or 'savm' in key:
        return "Oruç Kitabı (Kitâbü's-Savm)"
    if 'zakat' in key or 'zakah' in key:
        return "Zekât Kitabı (Kitâbü'z-Zekât)"
    if 'hajj' in key or 'pilgrimage' in key:
        return "Hac Kitabı (Kitâbü'l-Hac)"
    if 'marriage' in key or 'nikah' in key:
        return "Nikâh Kitabı (Kitâbü'n-Nikâh)"
    if 'divorce' in key or 'talaq' in key:
        return "Talâk / Boşanma Kitabı (Kitâbü't-Talâk)"
    if 'jihad' in key:
        return "Cihad Kitabı (Kitâbü'l-Cihâd)"
    if 'tribute' in key or 'kharaj' in key:
        return "Harâc ve Vergi Kitabı"
    if 'wills' in key or 'wasaya' in key:
        return "Vasiyetler Kitabı (Kitâbü'l-Vesâyâ)"
    if 'inheritance' in key or 'fara\'id' in key or 'faraid' in key:
        return "Ferâiz / Miras Hukuku Kitabı"
    if 'funeral' in key or 'jana\'iz' in key or 'janaiz' in key:
        return "Cenâiz Kitabı (Kitâbü'l-Cenâiz)"
    if 'oath' in key or 'nudhur' in key:
        return "Yeminler ve Adaklar Kitabı"
    if 'drinks' in key or 'ashribah' in key:
        return "İçecekler Kitabı (Kitâbü'l-Eşribe)"
    if 'food' in key or 'at\'imah' in key or 'atimah' in key:
        return "Yiyecekler Kitabı (Kitâbü'l-Et'ime)"
    if 'medicine' in key or 'tibb' in key:
        return "Tıp ve Tedavi Kitabı (Kitâbü't-Tıb)"
    if 'dress' in key or 'clothing' in key or 'libas' in key:
        return "Giyim Kuşam Kitabı (Kitâbü'l-Libâs)"
    if 'adab' in key or 'etiquette' in key or 'manners' in key:
        return "Edeb ve Ahlâk Kitabı (Kitâbü'l-Edeb)"
    if 'supplication' in key or 'dua' in key:
        return "Dua ve Zikir Kitabı (Kitâbü'd-Deavât)"
    if 'dream' in key or 'vision' in key or 'ta\'bir' in key:
        return "Rüya Tabirleri Kitabı (Kitâbü't-Ta'bîr)"
    if 'tribulation' in key or 'fitan' in key:
        return "Fitneler ve Âhir Zaman Kitabı"
    if 'judgement' in key or 'aqdiyah' in key or 'ahkam' in key:
        return "Ahkâm ve Yargı Kitabı"
    if 'zuhd' in key:
        return "Zühd ve Takvâ Kitabı (Kitâbü'z-Zühd)"
    if 'tafsir' in key or 'commentary' in key:
        return "Kur'an Tefsiri Kitabı (Kitâbü't-Tefsîr)"
    
    return raw_name

def update_db(db_path):
    if not os.path.exists(db_path):
        print(f"File not found: {db_path}")
        return
    print(f"Updating: {db_path}")
    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute("SELECT book_id, section_number, name, name_tr FROM hadith_sections")
    rows = c.fetchall()
    updated = 0
    for book_id, sec_num, name, current_tr in rows:
        if not name:
            continue
        # If it's already Arabic or already has an authentic Turkish translation, keep it
        if current_tr and current_tr.strip() and not re.search(r'^[a-zA-Z\s,()\']+$', current_tr):
            continue
        # If English name, translate
        tr = translate_name(name)
        if tr and tr != name:
            c.execute("UPDATE hadith_sections SET name_tr = ? WHERE book_id = ? AND section_number = ?", (tr, book_id, sec_num))
            updated += 1
            
    conn.commit()
    print(f"Successfully updated {updated} sections in {db_path}!")
    conn.close()

if __name__ == '__main__':
    local_db = 'data/library/hadis.db'
    update_db(local_db)
    
    appdata_dir = os.path.expandvars(r'%APPDATA%\kutuphanem\data\library\hadis.db')
    if os.path.exists(appdata_dir):
        update_db(appdata_dir)
        print("Updated appdata database as well.")
