// 2000 gizli kelime: herkesin bildiği ülkeler, şehirler, ünlüler, eşyalar, hayvanlar...
// Casus yalnızca kategoriyi (ipucu) görür.

export type Group = {
  id: string;
  name: string;
  emoji: string;
};

export type Category = {
  id: string;
  groupId: string;
  name: string;
  emoji: string;
  words: string[];
};

/** Virgül ya da satır sonuyla ayrılmış listeyi diziye çevirir. */
const w = (text: string): string[] =>
  text
    .split(/[,\n]/)
    .map(item => item.trim())
    .filter(item => item.length > 0);

export const GROUPS: Group[] = [
  { id: 'yerler', name: 'Yerler', emoji: '🌍' },
  { id: 'canlilar', name: 'Canlılar', emoji: '🐾' },
  { id: 'yiyecek', name: 'Yiyecek & içecek', emoji: '🍽️' },
  { id: 'esyalar', name: 'Eşyalar', emoji: '📦' },
  { id: 'insanlar', name: 'İnsanlar', emoji: '👥' },
  { id: 'spor', name: 'Spor', emoji: '⚽' },
  { id: 'eglence', name: 'Sinema, TV & müzik', emoji: '🎬' },
  { id: 'yasam', name: 'Yaşam & dünya', emoji: '✨' },
];

export const CATEGORIES: Category[] = [
  // ───────────── Yerler ─────────────
  {
    id: 'ulkeler',
    groupId: 'yerler',
    name: 'Ülkeler',
    emoji: '🌍',
    words: w(`
      Türkiye, Almanya, Fransa, İtalya, İspanya, İngiltere, Amerika, Rusya, Çin, Japonya,
      Hindistan, Brezilya, Arjantin, Mısır, Yunanistan, Hollanda, Belçika, İsviçre, Avusturya, Portekiz,
      İsveç, Norveç, Danimarka, Polonya, Ukrayna, Bulgaristan, Romanya, Macaristan, Sırbistan, Bosna Hersek,
      Arnavutluk, Azerbaycan, Gürcistan, İran, Irak, Suriye, Suudi Arabistan, Katar, Kıbrıs, Kanada,
      Meksika, Küba, Avustralya, Güney Kore, Kuzey Kore, Pakistan, Afganistan, Fas, İsrail, Filistin
    `),
  },
  {
    id: 'dunya-sehirleri',
    groupId: 'yerler',
    name: 'Dünya şehirleri',
    emoji: '🏙️',
    words: w(`
      Paris, Londra, New York, Roma, Berlin, Madrid, Moskova, Tokyo, Pekin, Dubai,
      Mekke, Medine, Kudüs, Atina, Amsterdam, Viyana, Venedik, Milano, Münih, Los Angeles,
      Las Vegas, Miami, Rio, Bakü, Kahire, Bağdat, Şam, Tahran, Sidney, Prag,
      Brüksel, Selanik, Lefkoşa, Saraybosna, Washington
    `),
  },
  {
    id: 'turkiye-sehirleri',
    groupId: 'yerler',
    name: "Türkiye'nin şehirleri",
    emoji: '🇹🇷',
    words: w(`
      İstanbul, Ankara, İzmir, Bursa, Antalya, Adana, Konya, Gaziantep, Şanlıurfa, Mersin,
      Diyarbakır, Kayseri, Eskişehir, Samsun, Trabzon, Erzurum, Van, Malatya, Denizli, Muğla,
      Aydın, Balıkesir, Çanakkale, Edirne, Tekirdağ, Kocaeli, Sakarya, Bolu, Zonguldak, Kastamonu,
      Sinop, Ordu, Giresun, Rize, Artvin, Kars, Ağrı, Hatay, Kahramanmaraş, Mardin,
      Sivas, Tokat, Çorum, Yozgat, Nevşehir, Afyon, Kütahya, Manisa, Isparta, Elazığ
    `),
  },
  {
    id: 'tatil-semt',
    groupId: 'yerler',
    name: 'Tatil yerleri & semtler',
    emoji: '🏖️',
    words: w(`
      Bodrum, Marmaris, Fethiye, Çeşme, Alaçatı, Kuşadası, Alanya, Side, Didim, Ayvalık,
      Datça, Ölüdeniz, Kapadokya, Pamukkale, Uludağ, Abant, Sapanca, Şile, Bozcaada, Büyükada,
      Taksim, Kadıköy, Erciyes, Üsküdar, Kızılay, Ortaköy, Eminönü, Sultanahmet, Uzungöl, Safranbolu
    `),
  },
  {
    id: 'unlu-yerler',
    groupId: 'yerler',
    name: 'Ünlü yapılar & doğa harikaları',
    emoji: '🏛️',
    words: w(`
      Eyfel Kulesi, Ayasofya, Topkapı Sarayı, Galata Kulesi, Kız Kulesi, Boğaz Köprüsü, Anıtkabir, Kapalıçarşı, Dolmabahçe Sarayı, Mısır Piramitleri,
      Çin Seddi, Özgürlük Heykeli, Pisa Kulesi, Kolezyum, Tac Mahal, Big Ben, Kâbe, Beyaz Saray, Efes Antik Kenti, Truva Atı,
      Nemrut Dağı, Ağrı Dağı, Peri Bacaları, Selimiye Camii, İstiklal Caddesi, Hollywood, Disneyland, Everest Dağı, Sahra Çölü, Amazon Ormanı,
      Nil Nehri, Kuzey Kutbu, Van Gölü, Karadeniz, İstanbul Boğazı
    `),
  },
  {
    id: 'mekanlar',
    groupId: 'yerler',
    name: 'Günlük mekânlar',
    emoji: '🏠',
    words: w(`
      Hastane, Okul, Market, Bakkal, Eczane, Fırın, Cami, Kilise, Park, Lunapark,
      Sinema, Tiyatro, Müze, Kütüphane, Stadyum, Halı saha, Spor salonu, Yüzme havuzu, Plaj, Otel,
      Restoran, Kafe, Kahvehane, Pastane, Düğün salonu, AVM, Pazar yeri, Benzin istasyonu, Otogar, Havalimanı,
      Tren garı, Otopark, Karakol, Mahkeme, Hapishane, Banka, Postane, Fabrika, İnşaat, Çiftlik,
      Köy, Hayvanat bahçesi, Sirk, Mezarlık, Üniversite, Sınıf, Asansör, Balkon, Mutfak, Banyo,
      Tuvalet, Yatak odası, Bahçe, Hamam, Kuyumcu
    `),
  },

  // ───────────── Canlılar ─────────────
  {
    id: 'evcil-ciftlik',
    groupId: 'canlilar',
    name: 'Evcil & çiftlik hayvanları',
    emoji: '🐶',
    words: w(`
      Kedi, Köpek, Tavşan, Hamster, Muhabbet kuşu, Papağan, Kanarya, Japon balığı, Kaplumbağa, İnek,
      Boğa, Koyun, Kuzu, Keçi, At, Eşek, Tavuk, Horoz, Civciv, Hindi,
      Ördek, Kaz, Deve, Domuz, Güvercin
    `),
  },
  {
    id: 'vahsi-hayvanlar',
    groupId: 'canlilar',
    name: 'Vahşi hayvanlar',
    emoji: '🦁',
    words: w(`
      Aslan, Kaplan, Fil, Zürafa, Zebra, Maymun, Goril, Şempanze, Ayı, Kutup ayısı,
      Panda, Kurt, Tilki, Çakal, Sırtlan, Leopar, Çita, Gergedan, Su aygırı, Timsah,
      Yılan, Kobra, Kertenkele, Bukalemun, Kanguru, Koala, Geyik, Ceylan, Yaban domuzu, Sincap,
      Kirpi, Köstebek, Fare, Yarasa, Kunduz, Lama, Kurbağa, Salyangoz, Dinozor, Mamut
    `),
  },
  {
    id: 'deniz-canlilari',
    groupId: 'canlilar',
    name: 'Deniz canlıları',
    emoji: '🐬',
    words: w(`
      Balina, Yunus, Köpek balığı, Ahtapot, Kalamar, Denizanası, Deniz yıldızı, Denizatı, Yengeç, Istakoz,
      Karides, Midye, Fok, Penguen, Hamsi, Levrek, Çipura, Palamut, Somon, Alabalık,
      Ton balığı, Kılıç balığı, Deniz kaplumbağası, Yosun, İnci
    `),
  },
  {
    id: 'kuslar-bocekler',
    groupId: 'canlilar',
    name: 'Kuşlar & böcekler',
    emoji: '🦋',
    words: w(`
      Kartal, Şahin, Baykuş, Karga, Serçe, Martı, Leylek, Kırlangıç, Bülbül, Flamingo,
      Pelikan, Tavus kuşu, Deve kuşu, Kuğu, Ağaçkakan, Akbaba, Sinek, Sivrisinek, Arı, Kelebek,
      Karınca, Örümcek, Akrep, Hamam böceği, Uğur böceği, Çekirge, Ağustos böceği, Ateş böceği, Tırtıl, Solucan,
      Kene, Pire, Bit, Güve, Kırkayak
    `),
  },
  {
    id: 'cicek-agac',
    groupId: 'canlilar',
    name: 'Çiçekler & ağaçlar',
    emoji: '🌷',
    words: w(`
      Gül, Lale, Papatya, Karanfil, Menekşe, Orkide, Ayçiçeği, Zambak, Lavanta, Yasemin,
      Kaktüs, Gelincik, Kardelen, Çam ağacı, Meşe, Çınar, Kavak, Söğüt, Palmiye, Zeytin ağacı,
      Sarmaşık, Bambu, Yonca, Isırgan otu, Çimen
    `),
  },

  // ───────────── Yiyecek & içecek ─────────────
  {
    id: 'meyveler',
    groupId: 'yiyecek',
    name: 'Meyveler & kuruyemişler',
    emoji: '🍎',
    words: w(`
      Elma, Armut, Muz, Çilek, Kiraz, Vişne, Karpuz, Kavun, Üzüm, Portakal,
      Mandalina, Limon, Greyfurt, Şeftali, Kayısı, Erik, İncir, Nar, Ayva, Kivi,
      Ananas, Mango, Hindistan cevizi, Avokado, Dut, Böğürtlen, Hurma, Kestane, Ceviz, Fındık,
      Yer fıstığı, Badem, Antep fıstığı, Çekirdek, Leblebi
    `),
  },
  {
    id: 'sebzeler',
    groupId: 'yiyecek',
    name: 'Sebzeler & bakliyat',
    emoji: '🥕',
    words: w(`
      Domates, Salatalık, Biber, Patlıcan, Kabak, Patates, Soğan, Sarımsak, Havuç, Ispanak,
      Marul, Lahana, Karnabahar, Brokoli, Pırasa, Turp, Bezelye, Taze fasulye, Bamya, Enginar,
      Bal kabağı, Maydanoz, Nane, Mantar, Nohut, Mercimek, Pirinç, Bulgur, Acı biber, Mısır koçanı
    `),
  },
  {
    id: 'turk-yemekleri',
    groupId: 'yiyecek',
    name: 'Türk yemekleri',
    emoji: '🍲',
    words: w(`
      Döner, İskender, Adana kebap, Lahmacun, Pide, Mantı, Karnıyarık, İmam bayıldı, Kuru fasulye, Pilav,
      Makarna, Menemen, Sucuklu yumurta, Çiğ köfte, İçli köfte, Etli ekmek, Tantuni, Kokoreç, Midye dolma, Balık ekmek,
      Kumpir, Gözleme, Börek, Su böreği, Sigara böreği, Simit, Poğaça, Açma, Yaprak sarma, Biber dolması,
      Ali Nazik, Beyti, Çöp şiş, Tavuk şiş, Tavuk kanat, Güveç, Türlü, Musakka, Mercimek çorbası, Tarhana çorbası,
      İşkembe çorbası, Kelle paça, Cacık, Çoban salata, Kısır, Hamsi tava, Islak hamburger, Omlet, Kaşarlı tost, Köfte ekmek
    `),
  },
  {
    id: 'dunya-yemekleri',
    groupId: 'yiyecek',
    name: 'Fast food & dünya mutfağı',
    emoji: '🍕',
    words: w(`
      Pizza, Hamburger, Sosisli sandviç, Patates kızartması, Nugget, Spagetti, Lazanya, Suşi, Noodle, Kruvasan,
      Waffle, Pankek, Krep, Donut, Biftek, Sandviç, Cips, Patlamış mısır, Soğan halkası, Çıtır tavuk,
      Dürüm, Mısır gevreği, Ketçap, Mayonez, Humus
    `),
  },
  {
    id: 'tatlilar',
    groupId: 'yiyecek',
    name: 'Tatlılar & atıştırmalıklar',
    emoji: '🍰',
    words: w(`
      Baklava, Künefe, Sütlaç, Kazandibi, Muhallebi, Aşure, Lokma, Tulumba, Şekerpare, Revani,
      Kadayıf, Güllaç, Profiterol, Trileçe, Tiramisu, Cheesecake, Yaş pasta, Kek, Kurabiye, Bisküvi,
      Çikolata, Dondurma, Lokum, Pişmaniye, Helva, Pamuk şeker, Elma şekeri, Sakız, Lolipop, Jelibon,
      Gofret, Puding, Kabak tatlısı, Mozaik pasta, Maraş dondurması
    `),
  },
  {
    id: 'icecekler',
    groupId: 'yiyecek',
    name: 'İçecekler',
    emoji: '🍹',
    words: w(`
      Su, Çay, Türk kahvesi, Ayran, Kola, Gazoz, Soda, Limonata, Portakal suyu, Vişne suyu,
      Şalgam suyu, Boza, Salep, Süt, Kefir, Sıcak çikolata, Bitki çayı, Yeşil çay, Buzlu çay, Enerji içeceği,
      Meyve suyu, Milkshake, Rakı, Bira, Şarap, Şampanya, Şerbet, Hoşaf, Maden suyu, Turşu suyu
    `),
  },
  {
    id: 'kahvaltilik',
    groupId: 'yiyecek',
    name: 'Kahvaltılık & temel gıdalar',
    emoji: '🍳',
    words: w(`
      Ekmek, Beyaz peynir, Kaşar peyniri, Zeytin, Yumurta, Tereyağı, Bal, Sucuk, Pastırma, Salam,
      Sosis, Yoğurt, Un, Şeker, Tuz, Karabiber, Pul biber, Zeytinyağı, Sirke, Salça,
      Turşu, Lavaş, Kıyma, Reçel, Pekmez
    `),
  },

  // ───────────── Eşyalar ─────────────
  {
    id: 'ev-esyalari',
    groupId: 'esyalar',
    name: 'Ev eşyaları',
    emoji: '🛋️',
    words: w(`
      Televizyon, Koltuk, Masa, Sandalye, Yatak, Yastık, Yorgan, Battaniye, Dolap, Halı,
      Perde, Ayna, Avize, Lamba, Duvar saati, Çalar saat, Vazo, Tablo, Kitaplık, Buzdolabı,
      Çamaşır makinesi, Bulaşık makinesi, Ocak, Elektrik süpürgesi, Ütü, Klima, Vantilatör, Soba, Kombi, Kapı,
      Pencere, Anahtar, Kilit, Kapı zili, Paspas, Çöp kovası, Süpürge, Kova, Mandal, Havlu,
      Sabun, Şampuan, Diş fırçası, Diş macunu, Tarak, Tuvalet kağıdı, Peçete, Mum, Kibrit, Çakmak
    `),
  },
  {
    id: 'mutfak-esyalari',
    groupId: 'esyalar',
    name: 'Mutfak eşyaları',
    emoji: '🍴',
    words: w(`
      Tencere, Tava, Düdüklü tencere, Çaydanlık, Cezve, Bardak, Çay bardağı, Fincan, Kupa, Tabak,
      Kase, Kaşık, Çatal, Bıçak, Kepçe, Süzgeç, Rende, Oklava, Kesme tahtası, Tepsi,
      Sürahi, Termos, Tuzluk, Şişe, Kavanoz, Mikser, Blender, Tost makinesi, Su ısıtıcısı, Semaver,
      Mangal, Kürdan, Pipet, Biberon, Mikrodalga fırın
    `),
  },
  {
    id: 'elektronik',
    groupId: 'esyalar',
    name: 'Elektronik & teknoloji',
    emoji: '📱',
    words: w(`
      Cep telefonu, Bilgisayar, Laptop, Tablet, Kulaklık, Hoparlör, Şarj aleti, Powerbank, Kumanda, Klavye,
      Mouse, Yazıcı, Kamera, Fotoğraf makinesi, Drone, Akıllı saat, Oyun konsolu, Radyo, Hesap makinesi, Mikrofon,
      Modem, Wi-Fi, İnternet, Bluetooth, USB bellek, Pil, El feneri, Saç kurutma makinesi, Tıraş makinesi, Tartı,
      Termometre, Robot, Kaset, Ampul, Priz
    `),
  },
  {
    id: 'giysiler',
    groupId: 'esyalar',
    name: 'Giysiler & aksesuarlar',
    emoji: '👕',
    words: w(`
      Tişört, Gömlek, Kazak, Hırka, Ceket, Mont, Yağmurluk, Pantolon, Kot pantolon, Şort,
      Etek, Elbise, Gelinlik, Takım elbise, Eşofman, Pijama, Atlet, Çorap, Külot, Mayo,
      Bikini, Ayakkabı, Spor ayakkabı, Bot, Çizme, Terlik, Topuklu ayakkabı, Şapka, Bere, Atkı,
      Eldiven, Kemer, Kravat, Gözlük, Güneş gözlüğü, Kol saati, Yüzük, Kolye, Küpe, Bilezik,
      Sırt çantası, Cüzdan, Şemsiye, Parfüm, Ruj
    `),
  },
  {
    id: 'tasitlar',
    groupId: 'esyalar',
    name: 'Taşıtlar',
    emoji: '🚗',
    words: w(`
      Araba, Otobüs, Minibüs, Dolmuş, Taksi, Kamyon, TIR, Traktör, Motosiklet, Bisiklet,
      Scooter, Tren, Metro, Tramvay, Metrobüs, Uçak, Helikopter, Gemi, Vapur, Tekne,
      Yat, Kayık, Denizaltı, Roket, Ambulans, İtfaiye aracı, Polis arabası, Çöp kamyonu, Vinç, At arabası,
      Fayton, Kızak, Teleferik, Sıcak hava balonu, Paraşüt, Kaykay, Paten, Bebek arabası, Karavan, Tank
    `),
  },
  {
    id: 'aletler',
    groupId: 'esyalar',
    name: 'Aletler & malzemeler',
    emoji: '🔨',
    words: w(`
      Çekiç, Tornavida, Pense, Testere, Matkap, Çivi, Vida, Balta, Kürek, Kazma,
      Merdiven, El arabası, Bahçe hortumu, Metre, İğne, İplik, Dikiş makinesi, Bant, Boya fırçası, Halat,
      Zincir, Mıknatıs, Pusula, Dürbün, Büyüteç, Çadır, Olta, Tüfek, Kılıç, Düdük
    `),
  },
  {
    id: 'okul',
    groupId: 'esyalar',
    name: 'Okul & kırtasiye',
    emoji: '✏️',
    words: w(`
      Kalem, Kurşun kalem, Tükenmez kalem, Silgi, Kalemtıraş, Defter, Kitap, Cetvel, Pergel, Makas,
      Yapıştırıcı, Boya kalemi, Sulu boya, Okul çantası, Beslenme çantası, Suluk, Yazı tahtası, Tebeşir, Okul sırası, Karne,
      Ödev, Sınav, Teneffüs, Okul zili, Harita, Dünya küresi, Sözlük, Ataç, Zımba, Kağıt,
      Takvim, Matematik, Beden eğitimi, Kopya, Diploma
    `),
  },
  {
    id: 'oyuncak-oyun',
    groupId: 'esyalar',
    name: 'Oyuncaklar & oyunlar',
    emoji: '🎲',
    words: w(`
      Top, Balon, Uçurtma, Oyuncak ayı, Oyuncak bebek, Barbie, Lego, Yapboz, Oyun hamuru, Yoyo,
      Topaç, Misket, Hulahop, Atlama ipi, Su tabancası, Oyuncak araba, Salıncak, Kaydırak, Tahterevalli, Trambolin,
      Dönme dolap, Atlıkarınca, Çarpışan arabalar, Saklambaç, Körebe, Yakan top, Seksek, Sessiz sinema, Tavla, Okey,
      Satranç, Dama, Tombala, Monopoly, Tabu, Uno, İskambil, Batak, Domino, Langırt,
      Bilardo, Bowling, İsim şehir, Taş kağıt makas, Kardan adam
    `),
  },

  // ───────────── İnsanlar ─────────────
  {
    id: 'meslekler',
    groupId: 'insanlar',
    name: 'Meslekler',
    emoji: '👷',
    words: w(`
      Doktor, Hemşire, Öğretmen, Polis, Asker, İtfaiyeci, Avukat, Hâkim, Mühendis, Mimar,
      Pilot, Hostes, Kaptan, Şoför, Taksici, Kurye, Postacı, Aşçı, Garson, Fırıncı,
      Kasap, Manav, Berber, Kuaför, Terzi, Çiftçi, Çoban, Balıkçı, Marangoz, Elektrikçi,
      Tesisatçı, Boyacı, İnşaat işçisi, Temizlikçi, Kapıcı, Bekçi, Güvenlik görevlisi, Bankacı, Muhasebeci, Kasiyer,
      Eczacı, Diş hekimi, Veteriner, Psikolog, Gazeteci, Spiker, Yazar, Ressam, Fotoğrafçı, Şarkıcı,
      Yönetmen, Manken, Palyaço, Sihirbaz, Futbolcu, Hakem, Astronot, Dedektif, Madenci, İmam,
      Muhtar, Cumhurbaşkanı, YouTuber, Cankurtaran, Çöpçü
    `),
  },
  {
    id: 'aile-insanlar',
    groupId: 'insanlar',
    name: 'Aile & insanlar',
    emoji: '👪',
    words: w(`
      Anne, Baba, Kardeş, Abi, Abla, Dede, Babaanne, Anneanne, Amca, Dayı,
      Hala, Teyze, Kuzen, Yeğen, Torun, Bebek, Çocuk, Gelin, Damat, Kayınvalide,
      Enişte, Yenge, Komşu, Arkadaş, Sevgili, İkizler, Misafir, Ev sahibi, Öğrenci, Turist,
      Hırsız, Kral, Kraliçe, Prens, Prenses, Padişah, Korsan, Kovboy, Şövalye, Ninja
    `),
  },
  {
    id: 'tarihi-kisiler',
    groupId: 'insanlar',
    name: 'Tarihi kişiler & dünyaca ünlüler',
    emoji: '👑',
    words: w(`
      Atatürk, Fatih Sultan Mehmet, Kanuni Sultan Süleyman, Yavuz Sultan Selim, Osman Gazi, Hürrem Sultan, Mimar Sinan, Mevlana, Yunus Emre, Barbaros Hayrettin Paşa,
      Piri Reis, Evliya Çelebi, Alparslan, Attila, Cengiz Han, Ertuğrul Gazi, İsmet İnönü, Seyit Onbaşı, Nene Hatun, Sabiha Gökçen,
      Mehmet Akif Ersoy, Nazım Hikmet, Aziz Sancar, Napolyon, Büyük İskender, Sezar, Kleopatra, Kristof Kolomb, Leonardo da Vinci, Picasso,
      Shakespeare, Einstein, Newton, Edison, Graham Bell, Kraliçe Elizabeth, Donald Trump, Elon Musk, Bill Gates, Steve Jobs
    `),
  },

  // ───────────── Spor ─────────────
  {
    id: 'sporlar',
    groupId: 'spor',
    name: 'Spor dalları & terimler',
    emoji: '🏅',
    words: w(`
      Futbol, Basketbol, Voleybol, Tenis, Masa tenisi, Yüzme, Koşu, Maraton, Güreş, Boks,
      Karate, Judo, Tekvando, Halter, Okçuluk, Binicilik, Kayak, Buz pateni, Jimnastik, Bale,
      Yoga, Fitness, Hentbol, Golf, Beyzbol, Dalış, Sörf, Rafting, Yamaç paraşütü, Dağcılık,
      Formula 1, At yarışı, Yağlı güreş, Halat çekme, Penaltı, Ofsayt, Kırmızı kart, Dünya Kupası, Olimpiyatlar, Şampiyonlar Ligi
    `),
  },
  {
    id: 'sporcular',
    groupId: 'spor',
    name: 'Sporcular',
    emoji: '🏆',
    words: w(`
      Lionel Messi, Cristiano Ronaldo, Neymar, Kylian Mbappé, Erling Haaland, Maradona, Pelé, Zinedine Zidane, Ronaldinho, David Beckham,
      Roberto Carlos, Arda Güler, Arda Turan, Hakan Şükür, Hakan Çalhanoğlu, Burak Yılmaz, Volkan Demirel, Rüştü Reçber, Fernando Muslera, Alex de Souza,
      Gheorghe Hagi, Ricardo Quaresma, Didier Drogba, Wesley Sneijder, Mauro Icardi, Fatih Terim, Şenol Güneş, José Mourinho, Sergen Yalçın, Rıdvan Dilmen,
      Mesut Özil, Kenan Yıldız, Michael Jordan, LeBron James, Kobe Bryant, Hidayet Türkoğlu, Usain Bolt, Muhammed Ali, Mike Tyson, Naim Süleymanoğlu,
      Hamza Yerlikaya, Rıza Kayaalp, Kenan Sofuoğlu, Michael Schumacher, Roger Federer, Rafael Nadal, Zehra Güneş, Ebrar Karakurt, Yusuf Dikeç, Zlatan Ibrahimović
    `),
  },
  {
    id: 'takimlar',
    groupId: 'spor',
    name: 'Takımlar',
    emoji: '🏟️',
    words: w(`
      Galatasaray, Fenerbahçe, Beşiktaş, Trabzonspor, Başakşehir, Bursaspor, Göztepe, Samsunspor, Konyaspor, Kayserispor,
      Sivasspor, Antalyaspor, Kasımpaşa, Rizespor, Ankaragücü, Eskişehirspor, Kocaelispor, Adana Demirspor, Real Madrid, Barcelona,
      Manchester United, Manchester City, Liverpool, Chelsea, Bayern Münih, Juventus, PSG, A Milli Takım, Filenin Sultanları, 12 Dev Adam
    `),
  },

  // ───────────── Sinema, TV & müzik ─────────────
  {
    id: 'yabanci-yildizlar',
    groupId: 'eglence',
    name: 'Yabancı film yıldızları',
    emoji: '🎬',
    words: w(`
      Brad Pitt, Leonardo DiCaprio, Tom Cruise, Johnny Depp, Will Smith, Angelina Jolie, Jackie Chan, Bruce Lee, Arnold Schwarzenegger, Sylvester Stallone,
      Jean-Claude Van Damme, Al Pacino, Robert De Niro, Morgan Freeman, Tom Hanks, Jim Carrey, Charlie Chaplin, Marilyn Monroe, Scarlett Johansson, Julia Roberts,
      Keanu Reeves, Vin Diesel, Dwayne Johnson, Jason Statham, Robert Downey Jr., Mel Gibson, Bruce Willis, Nicolas Cage, Emma Watson, Megan Fox,
      Jennifer Aniston, Adam Sandler, Eddie Murphy, Steven Seagal, Chuck Norris, Clint Eastwood, Antonio Banderas, George Clooney, Kim Kardashian, Monica Bellucci
    `),
  },
  {
    id: 'turk-unluler',
    groupId: 'eglence',
    name: 'Türk oyuncular & ünlüler',
    emoji: '🎭',
    words: w(`
      Kemal Sunal, Şener Şen, Tarık Akan, Kadir İnanır, Cüneyt Arkın, Türkan Şoray, Hülya Koçyiğit, Fatma Girik, Adile Naşit, Münir Özkul,
      Halit Akçatepe, İlyas Salman, Metin Akpınar, Zeki Alasya, Levent Kırca, Cem Yılmaz, Şahan Gökbakar, Ata Demirer, Yılmaz Erdoğan, Tolga Çevik,
      Haluk Bilginer, Kıvanç Tatlıtuğ, Kenan İmirzalıoğlu, Çağatay Ulusoy, Burak Özçivit, Can Yaman, Aras Bulut İynemli, Necati Şaşmaz, Halit Ergenç, Serenay Sarıkaya,
      Beren Saat, Tuba Büyüküstün, Hande Erçel, Demet Akbağ, Gülse Birsel, Acun Ilıcalı, Beyazıt Öztürk, Mehmet Ali Erbil, Okan Bayülgen, Seda Sayan,
      Müge Anlı, Esra Erol, Hasan Can Kaya, Nusret, CZN Burak
    `),
  },
  {
    id: 'turk-sarkicilar',
    groupId: 'eglence',
    name: 'Türk şarkıcılar & gruplar',
    emoji: '🎤',
    words: w(`
      Tarkan, Sezen Aksu, Ajda Pekkan, İbrahim Tatlıses, Müslüm Gürses, Ferdi Tayfur, Orhan Gencebay, Zeki Müren, Barış Manço, Cem Karaca,
      Bülent Ersoy, Sibel Can, Ebru Gündeş, Hadise, Demet Akalın, Hande Yener, Gülşen, Serdar Ortaç, Mustafa Sandal, Kenan Doğulu,
      Murat Boz, Yalın, Teoman, Şebnem Ferah, Duman grubu, maNga, Sertab Erener, Sıla, Aleyna Tilki, Edis,
      Ceza, Sagopa Kajmer, Ezhel, Haluk Levent, Mahsun Kırmızıgül, Özcan Deniz, Alişan, Emrah, Yıldız Tilbe, Neşet Ertaş,
      Âşık Veysel, Ahmet Kaya, MFÖ, İsmail YK, Ankaralı Turgut
    `),
  },
  {
    id: 'yabanci-sarkicilar',
    groupId: 'eglence',
    name: 'Yabancı şarkıcılar & gruplar',
    emoji: '🎧',
    words: w(`
      Michael Jackson, Madonna, Shakira, Rihanna, Beyoncé, Lady Gaga, Justin Bieber, Taylor Swift, Adele, Ed Sheeran,
      Eminem, Elvis Presley, The Beatles, Queen, Bob Marley, Jennifer Lopez, Britney Spears, Katy Perry, Ariana Grande, Selena Gomez,
      Miley Cyrus, Billie Eilish, Dua Lipa, The Weeknd, Drake, Snoop Dogg, 50 Cent, Enrique Iglesias, Ricky Martin, Metallica,
      Mozart, Beethoven, BTS, Akon, ABBA
    `),
  },
  {
    id: 'filmler',
    groupId: 'eglence',
    name: 'Filmler',
    emoji: '🎥',
    words: w(`
      Titanik, Avatar, Yüzüklerin Efendisi, Yıldız Savaşları, Matrix, Baba filmi, Esaretin Bedeli, Yenilmezler, Hızlı ve Öfkeli, Karayip Korsanları,
      Jurassic Park, Evde Tek Başına, Forrest Gump, Cesur Yürek, Aslan Kral, Buz Devri, Karlar Ülkesi, Oyuncak Hikayesi, Arabalar, Kayıp Balık Nemo,
      Madagaskar, Kung Fu Panda, Minyonlar, G.O.R.A., A.R.O.G., Vizontele, Eşkıya, Babam ve Oğlum, Hababam Sınıfı, Süt Kardeşler,
      Kibar Feyzo, Çöpçüler Kralı, Züğürt Ağa, Neşeli Günler, Selvi Boylum Al Yazmalım, Düğün Dernek, Organize İşler, Ayla, 7. Koğuştaki Mucize, Fetih 1453
    `),
  },
  {
    id: 'diziler-tv',
    groupId: 'eglence',
    name: 'Diziler & TV programları',
    emoji: '📺',
    words: w(`
      Kurtlar Vadisi, Ezel, Muhteşem Yüzyıl, Diriliş Ertuğrul, Kuruluş Osman, Çukur, Arka Sokaklar, Avrupa Yakası, Çocuklar Duymasın, Leyla ile Mecnun,
      Behzat Ç., Yaprak Dökümü, Aşk-ı Memnu, Gümüş, Binbir Gece, Asmalı Konak, Bizimkiler, Süper Baba, Ekmek Teknesi, Yabancı Damat,
      Seksenler, Akasya Durağı, En Son Babalar Duyar, Geniş Aile, Adını Feriha Koydum, Fatmagül'ün Suçu Ne, Kara Sevda, Kiralık Aşk, Erkenci Kuş, Sen Çal Kapımı,
      Yargı, Kızılcık Şerbeti, Yalı Çapkını, Mucize Doktor, Güldür Güldür, Çok Güzel Hareketler, Survivor, MasterChef, O Ses Türkiye, Kim Milyoner Olmak İster,
      Var mısın Yok musun, Çarkıfelek, Yetenek Sizsiniz, Popstar, Yemekteyiz, Beyaz Show, İbo Show, Hava durumu, Game of Thrones, La Casa de Papel
    `),
  },
  {
    id: 'cizgi-film',
    groupId: 'eglence',
    name: 'Çizgi film karakterleri',
    emoji: '🐭',
    words: w(`
      Mickey Mouse, Donald Duck, Tom ve Jerry, Bugs Bunny, Daffy Duck, Tweety, Road Runner, Pembe Panter, Şirinler, Şirine,
      Gargamel, Temel Reis, Garfield, Scooby-Doo, Sünger Bob, Simpsonlar, Pikachu, Ben 10, Caillou, Pepee,
      Niloya, Rafadan Tayfa, Kral Şakir, Bambi, Winnie the Pooh, Heidi, Arı Maya, Voltran, He-Man, Ninja Kaplumbağalar,
      Tsubasa, Red Kit, Daltonlar, Tenten, Çakmaktaşlar, Susam Sokağı, Teletabiler, Elsa, Simba, Shrek,
      Maşa ile Koca Ayı, Hello Kitty, Casper, Varyemez Amca, Kabasakal
    `),
  },
  {
    id: 'kahramanlar-kurgu',
    groupId: 'eglence',
    name: 'Kahramanlar & kurgu karakterler',
    emoji: '⚡',
    words: w(`
      Süpermen, Batman, Örümcek Adam, Demir Adam, Kaptan Amerika, Hulk, Thor, Wonder Woman, Flash, Wolverine,
      Deadpool, Thanos, Joker, Kedi Kadın, Harry Potter, Hermione, Voldemort, Gandalf, Gollum, Darth Vader,
      Yoda, Jack Sparrow, James Bond, Sherlock Holmes, Rocky, Rambo, Terminatör, Zorro, Robin Hood, Tarzan,
      King Kong, Godzilla, Drakula, Frankenstein, Polat Alemdar, Memati, Recep İvedik, İnek Şaban, Güdük Necmi, Mahmut Hoca,
      Hafize Ana, Burhan Altıntop, Mr. Bean, Mario, Sonic
    `),
  },
  {
    id: 'masal-efsane',
    groupId: 'eglence',
    name: 'Masallar & efsaneler',
    emoji: '📖',
    words: w(`
      Keloğlan, Nasreddin Hoca, Karagöz ve Hacivat, Dede Korkut, Pamuk Prenses, Külkedisi, Uyuyan Güzel, Rapunzel, Kırmızı Başlıklı Kız, Hansel ve Gretel,
      Pinokyo, Alaaddin'in Sihirli Lambası, Ali Baba ve Kırk Haramiler, Çizmeli Kedi, Bremen Mızıkacıları, Üç Küçük Domuz, Ağustos Böceği ile Karınca, Tavşan ile Kaplumbağa, Çirkin Ördek Yavrusu, Kibritçi Kız,
      Küçük Prens, Alice Harikalar Diyarında, Peter Pan, Güzel ve Çirkin, Yedi Cüceler, Şahmeran, Ferhat ile Şirin, Romeo ve Juliet, Yalancı Çoban, Zombi,
      Vampir, Kurt adam, Hayalet, Cadı, Peri, Dev, Ejderha, Noel Baba, Uzaylı, Deniz kızı
    `),
  },
  {
    id: 'muzik-dans',
    groupId: 'eglence',
    name: 'Müzik & dans',
    emoji: '🎸',
    words: w(`
      Gitar, Piyano, Org, Keman, Flüt, Klarnet, Saksafon, Trompet, Davul, Bateri,
      Darbuka, Def, Saz, Ud, Kanun, Ney, Kaval, Zurna, Kemençe, Mızıka,
      Akordeon, Nota, Koro, Orkestra, Konser, Karaoke, Rap, Arabesk, Türkü, Halay,
      Horon, Zeybek, Tango, İstiklal Marşı, Ninni
    `),
  },

  // ───────────── Yaşam & dünya ─────────────
  {
    id: 'markalar',
    groupId: 'yasam',
    name: 'Markalar',
    emoji: '🏷️',
    words: w(`
      Coca-Cola, Pepsi, Fanta, Nike, Adidas, Puma, Apple, Samsung, Nokia, Huawei,
      Xiaomi, Sony, Arçelik, Beko, Vestel, Bosch, Mercedes, BMW, Audi, Volkswagen,
      Ford, Fiat, Renault, Toyota, Honda, Hyundai, Tesla, Togg, Ferrari, Lamborghini,
      Porsche, Tofaş, McDonald's, Burger King, KFC, Starbucks, Ülker, Eti, Torku, Pınar,
      Sütaş, Algida, Nutella, Nescafé, Lipton, Çaykur, Uludağ Gazoz, Red Bull, Ruffles, Doritos,
      Milka, Haribo, BİM, A101, Şok, Migros, LC Waikiki, Zara, IKEA, Türk Hava Yolları
    `),
  },
  {
    id: 'uygulamalar',
    groupId: 'yasam',
    name: 'Uygulamalar & internet',
    emoji: '💬',
    words: w(`
      WhatsApp, Instagram, TikTok, YouTube, Facebook, Twitter, Snapchat, Telegram, Google, Google Haritalar,
      Gmail, Netflix, Spotify, Twitch, Discord, Zoom, Tinder, Wikipedia, Ekşi Sözlük, Sahibinden,
      Trendyol, Hepsiburada, Getir, Yemeksepeti, Amazon, Temu, e-Devlet, ChatGPT, Windows, Android,
      iPhone, PlayStation, Xbox, Excel, Google Çeviri, Emoji, Selfie, Hashtag, Canlı yayın, Virüs
    `),
  },
  {
    id: 'video-oyunlari',
    groupId: 'yasam',
    name: 'Video oyunları',
    emoji: '🎮',
    words: w(`
      Minecraft, GTA, FIFA, PES, Counter-Strike, Valorant, League of Legends, PUBG, Fortnite, Call of Duty,
      Roblox, Among Us, Candy Crush, Subway Surfers, Angry Birds, Temple Run, Clash of Clans, Brawl Stars, Tetris, Need for Speed,
      Mortal Kombat, Tekken, The Sims, Metin2, Knight Online, Mayın Tarlası, Solitaire, Yılan oyunu, Atari, Pac-Man
    `),
  },
  {
    id: 'gunluk-isler',
    groupId: 'yasam',
    name: 'Günlük işler & hobiler',
    emoji: '🎨',
    words: w(`
      Kitap okumak, Film izlemek, Müzik dinlemek, Yemek yapmak, Resim yapmak, Fotoğraf çekmek, Balık tutmak, Kamp yapmak, Piknik, Mangal yapmak,
      Yürüyüş, Alışveriş, Örgü örmek, Bahçe işleri, Dans etmek, Şarkı söylemek, Tatil, Uyumak, Bisiklet sürmek, Araba sürmek,
      Sosyal medya, Dedikodu, Çay içmek, Kahve falı, Bulmaca çözmek, Temizlik, Bulaşık yıkamak, Ütü yapmak, Çamaşır asmak, Diş fırçalamak,
      Duş almak, Tıraş olmak, Makyaj yapmak, Ders çalışmak, Diyet
    `),
  },
  {
    id: 'ozel-gunler',
    groupId: 'yasam',
    name: 'Özel günler & gelenekler',
    emoji: '🎉',
    words: w(`
      Düğün, Nişan, Kına gecesi, Sünnet düğünü, Doğum günü, Mezuniyet, Asker uğurlaması, Sürpriz parti, Bayram ziyareti, İftar,
      Sahur, Kurban Bayramı, Ramazan Bayramı, Yılbaşı, Sevgililer Günü, Anneler Günü, Babalar Günü, 23 Nisan, 19 Mayıs, 29 Ekim,
      Öğretmenler Günü, Kandil, Hıdırellez, Cadılar Bayramı, Kız isteme, Altın günü, El öpmek, Bayram harçlığı, Ramazan davulcusu, Gelin arabası,
      Düğün pastası, Takı töreni, Nazar, Balayı, Evlilik teklifi
    `),
  },
  {
    id: 'doga',
    groupId: 'yasam',
    name: 'Doğa & hava olayları',
    emoji: '⛅',
    words: w(`
      Güneş, Ay, Yıldız, Bulut, Yağmur, Kar, Dolu, Rüzgâr, Fırtına, Kasırga,
      Şimşek, Yıldırım, Gökkuşağı, Sis, Buz, Sel, Deprem, Tsunami, Yanardağ, Çığ,
      Orman yangını, Deniz, Okyanus, Göl, Nehir, Şelale, Dağ, Vadi, Yayla, Orman,
      Çöl, Ada, Mağara, Kumsal, Kaya, Taş, Kum, Toprak, Çamur, Ateş,
      Duman, Gölge, Gün batımı, Gece, Dalga
    `),
  },
  {
    id: 'uzay',
    groupId: 'yasam',
    name: 'Uzay & gökyüzü',
    emoji: '🚀',
    words: w(`
      Dünya, Mars, Jüpiter, Satürn, Venüs, Plüton, Samanyolu, Kara delik, Kuyruklu yıldız, Göktaşı,
      Güneş tutulması, Ay tutulması, Dolunay, Hilal, Uzay istasyonu, Uydu, Yıldız kayması, Kutup Yıldızı, Yer çekimi, NASA
    `),
  },
  {
    id: 'vucut-saglik',
    groupId: 'yasam',
    name: 'Vücudumuz & sağlık',
    emoji: '💪',
    words: w(`
      Baş, Saç, Kaş, Kirpik, Göz, Kulak, Burun, Ağız, Dudak, Diş,
      Dil, Çene, Yanak, Boyun, Omuz, Kol, Dirsek, El, Parmak, Tırnak,
      Göğüs, Sırt, Karın, Göbek, Bacak, Diz, Ayak, Kalp, Beyin, Mide,
      Kemik, İskelet, Kan, Sakal, Bıyık, Sivilce, Gözyaşı, Hapşırık, Hıçkırık, Horlama,
      Grip, Alçı, Aşı, İlaç, Rüya
    `),
  },
  {
    id: 'renkler-sekiller',
    groupId: 'yasam',
    name: 'Renkler & şekiller',
    emoji: '🌈',
    words: w(`
      Kırmızı, Mavi, Sarı, Yeşil, Turuncu, Mor, Pembe, Siyah, Beyaz, Gri,
      Kahverengi, Lacivert, Turkuaz, Bordo, Daire, Kare, Üçgen, Dikdörtgen, Küp, Piramit,
      Çizgi, Nokta, Soru işareti, Sıfır, Kalp işareti
    `),
  },
  {
    id: 'gunluk-hayat',
    groupId: 'yasam',
    name: 'Para & şehir hayatı',
    emoji: '💰',
    words: w(`
      Para, Bozuk para, Kredi kartı, Altın, Dolar, Euro, Bitcoin, Maaş, Kira, Fatura,
      Vergi, Zam, İndirim, Borç, Piyango, Kumbara, Trafik lambası, Yaya geçidi, Kaldırım, Otobüs durağı,
      Trafik, Radar, Ehliyet, Kimlik, Pasaport, Bilet, Gazete, Mektup, Kargo, Türk bayrağı
    `),
  },
];

export const WORD_COUNT = CATEGORIES.reduce((sum, category) => sum + category.words.length, 0);
