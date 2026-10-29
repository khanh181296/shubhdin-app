/** Mantras, stutis and aartis: traditional texts in the public domain */

export const DEITIES = [
  'shiva',
  'vishnu',
  'krishna',
  'ram',
  'hanuman',
  'ganesha',
  'lakshmi',
  'durga',
  'saraswati',
  'surya',
  'shani',
  'navagraha',
  'shanti',
] as const
export type Deity = (typeof DEITIES)[number]

/** The deity worshipped on each weekday, Sunday first */
export const DAY_DEITY: readonly Deity[] = [
  'surya',
  'shiva',
  'hanuman',
  'ganesha',
  'vishnu',
  'lakshmi',
  'shani',
]

export type PujaKind = 'mantra' | 'beej' | 'stuti' | 'aarti' | 'chalisa'

type Bilingual = { en: string; hi: string }

export type PujaText = {
  id: string
  kind: PujaKind
  deity: Deity
  /** Devanagari, one verse or line per entry; an entry starting with "#" is a section heading */
  lines: string[]
  /** Romanised reading for chanting, when the text is short */
  roman?: string
  meaning: Bilingual
  /** Repetitions traditionally kept for a full jaap */
  count?: number
}

export const PUJA_TEXTS: readonly PujaText[] = [
  {
    id: 'gayatri',
    kind: 'mantra',
    deity: 'surya',
    lines: [
      'ॐ भूर्भुवः स्वः ।',
      'तत्सवितुर्वरेण्यं',
      'भर्गो देवस्य धीमहि ।',
      'धियो यो नः प्रचोदयात् ॥',
    ],
    roman:
      'Om bhūr bhuvaḥ svaḥ, tat savitur vareṇyaṃ, bhargo devasya dhīmahi, dhiyo yo naḥ pracodayāt.',
    meaning: {
      en: 'We meditate on the most excellent light of the divine Savitr, the Sun behind the sun. May it awaken our minds and turn them towards what is true.',
      hi: 'हम उस दिव्य सविता के श्रेष्ठ तेज का ध्यान करते हैं। वह हमारी बुद्धि को सत्य और सन्मार्ग की ओर प्रेरित करे।',
    },
    count: 108,
  },
  {
    id: 'mahamrityunjaya',
    kind: 'mantra',
    deity: 'shiva',
    lines: [
      'ॐ त्र्यम्बकं यजामहे',
      'सुगन्धिं पुष्टिवर्धनम् ।',
      'उर्वारुकमिव बन्धनान्',
      'मृत्योर्मुक्षीय मामृतात् ॥',
    ],
    roman:
      'Om tryambakaṃ yajāmahe sugandhiṃ puṣṭivardhanam, urvārukam iva bandhanān mṛtyor mukṣīya māmṛtāt.',
    meaning: {
      en: 'We worship the three-eyed Lord, fragrant, who nourishes every being. As a ripe cucumber slips free of its vine, may we be freed from death, and never from the deathless.',
      hi: 'हम सुगंधित, सबका पोषण करने वाले त्रिनेत्र शिव की उपासना करते हैं। जैसे पका खीरा बेल से सहज छूट जाता है, वैसे ही हम मृत्यु के बंधन से मुक्त हों, अमृत से नहीं।',
    },
    count: 108,
  },
  {
    id: 'omNamahShivaya',
    kind: 'mantra',
    deity: 'shiva',
    lines: ['ॐ नमः शिवाय'],
    roman: 'Om namaḥ śivāya',
    meaning: {
      en: 'Salutation to Shiva, the auspicious one. The five-syllable Panchakshari mantra.',
      hi: 'कल्याणकारी शिव को नमन। यह पाँच अक्षरों का पंचाक्षरी मंत्र है।',
    },
    count: 108,
  },
  {
    id: 'vishnu',
    kind: 'mantra',
    deity: 'vishnu',
    lines: ['ॐ नमो भगवते वासुदेवाय'],
    roman: 'Om namo bhagavate vāsudevāya',
    meaning: {
      en: 'Salutation to the Lord Vasudeva, who dwells in all beings. The twelve-syllable Dvadashakshari mantra.',
      hi: 'सबमें वास करने वाले भगवान वासुदेव को नमन। यह बारह अक्षरों का द्वादशाक्षरी मंत्र है।',
    },
    count: 108,
  },
  {
    id: 'shantakaram',
    kind: 'stuti',
    deity: 'vishnu',
    lines: [
      'शान्ताकारं भुजगशयनं पद्मनाभं सुरेशं',
      'विश्वाधारं गगनसदृशं मेघवर्णं शुभाङ्गम् ।',
      'लक्ष्मीकान्तं कमलनयनं योगिभिर्ध्यानगम्यं',
      'वन्दे विष्णुं भवभयहरं सर्वलोकैकनाथम् ॥',
    ],
    meaning: {
      en: 'I bow to Vishnu: serene, resting on the serpent, lotus at his navel, lord of the gods; the support of the universe, vast as the sky, dark as a rain cloud; beloved of Lakshmi, lotus-eyed, reached by yogis in meditation; who removes the fear of worldly life, the one lord of all worlds.',
      hi: 'शांत स्वरूप, शेषनाग पर शयन करने वाले, नाभि में कमल वाले, देवताओं के स्वामी, विश्व के आधार, आकाश के समान व्यापक, मेघ के रंग वाले, लक्ष्मीपति, कमलनयन, योगियों के ध्यान से प्राप्त, संसार का भय हरने वाले सब लोकों के एकमात्र नाथ विष्णु को मैं प्रणाम करता हूँ।',
    },
  },
  {
    id: 'hareKrishna',
    kind: 'mantra',
    deity: 'krishna',
    lines: ['हरे कृष्ण हरे कृष्ण', 'कृष्ण कृष्ण हरे हरे ।', 'हरे राम हरे राम', 'राम राम हरे हरे ॥'],
    roman: 'Hare Kṛṣṇa Hare Kṛṣṇa, Kṛṣṇa Kṛṣṇa Hare Hare, Hare Rāma Hare Rāma, Rāma Rāma Hare Hare',
    meaning: {
      en: 'The Maha Mantra of the Kali Santarana Upanishad: a call to the Lord by his names, Hari, Krishna and Rama.',
      hi: 'कलि संतरण उपनिषद् का महामंत्र: भगवान को उनके नामों हरि, कृष्ण और राम से पुकारना।',
    },
    count: 108,
  },
  {
    id: 'krishna',
    kind: 'stuti',
    deity: 'krishna',
    lines: ['वसुदेवसुतं देवं कंसचाणूरमर्दनम् ।', 'देवकीपरमानन्दं कृष्णं वन्दे जगद्गुरुम् ॥'],
    meaning: {
      en: 'I bow to Krishna, son of Vasudeva, who overcame Kamsa and Chanura, the supreme joy of Devaki, teacher of the world.',
      hi: 'वसुदेव के पुत्र, कंस और चाणूर का मर्दन करने वाले, देवकी के परम आनंद, जगद्गुरु श्रीकृष्ण को मैं प्रणाम करता हूँ।',
    },
  },
  {
    id: 'ram',
    kind: 'mantra',
    deity: 'ram',
    lines: ['श्री राम जय राम जय जय राम'],
    roman: 'Śrī Rām jay Rām jay jay Rām',
    meaning: {
      en: 'Victory to Shri Ram. The thirteen-syllable taraka mantra, chanted as a japa of devotion.',
      hi: 'श्री राम की जय। तेरह अक्षरों का यह तारक मंत्र भक्ति के जप के लिए है।',
    },
    count: 108,
  },
  {
    id: 'ramRaksha',
    kind: 'stuti',
    deity: 'ram',
    lines: [
      'लोकाभिरामं रणरङ्गधीरं',
      'राजीवनेत्रं रघुवंशनाथम् ।',
      'कारुण्यरूपं करुणाकरं तं',
      'श्रीरामचन्द्रं शरणं प्रपद्ये ॥',
    ],
    meaning: {
      en: 'I take refuge in Shri Ramachandra: delight of the world, steady on the field of battle, lotus-eyed lord of the Raghu line, compassion itself and the source of mercy.',
      hi: 'संसार को आनंद देने वाले, रणभूमि में धीर, कमलनयन, रघुवंश के स्वामी, करुणा के स्वरूप और करुणा के भंडार श्रीरामचंद्र की मैं शरण लेता हूँ।',
    },
  },
  {
    id: 'manojavam',
    kind: 'stuti',
    deity: 'hanuman',
    lines: [
      'मनोजवं मारुततुल्यवेगं',
      'जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।',
      'वातात्मजं वानरयूथमुख्यं',
      'श्रीरामदूतं शरणं प्रपद्ये ॥',
    ],
    roman:
      'Manojavaṃ mārutatulyavegaṃ jitendriyaṃ buddhimatāṃ variṣṭham, vātātmajaṃ vānarayūthamukhyaṃ śrīrāmadūtaṃ śaraṇaṃ prapadye.',
    meaning: {
      en: 'I take refuge in the messenger of Shri Ram: swift as the mind and the wind, master of the senses, wisest of the wise, son of the Wind, leader of the vanara host.',
      hi: 'मन के समान वेगवान, वायु के समान गतिवाले, इंद्रियों को जीतने वाले, बुद्धिमानों में श्रेष्ठ, पवनपुत्र, वानरसेना के प्रमुख श्रीराम के दूत की मैं शरण लेता हूँ।',
    },
    count: 11,
  },
  {
    id: 'hanumanChalisa',
    kind: 'chalisa',
    deity: 'hanuman',
    lines: [
      '#दोहा',
      'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि ।\nबरनउँ रघुबर बिमल जसु, जो दायकु फल चारि ॥',
      'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार ।\nबल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार ॥',
      '#चौपाई',
      'जय हनुमान ज्ञान गुन सागर ।\nजय कपीस तिहुँ लोक उजागर ॥',
      'राम दूत अतुलित बल धामा ।\nअंजनि-पुत्र पवनसुत नामा ॥',
      'महाबीर बिक्रम बजरंगी ।\nकुमति निवार सुमति के संगी ॥',
      'कंचन बरन बिराज सुबेसा ।\nकानन कुंडल कुंचित केसा ॥',
      'हाथ बज्र औ ध्वजा बिराजै ।\nकाँधे मूँज जनेऊ साजै ॥',
      'संकर सुवन केसरीनंदन ।\nतेज प्रताप महा जग बंदन ॥',
      'बिद्यावान गुनी अति चातुर ।\nराम काज करिबे को आतुर ॥',
      'प्रभु चरित्र सुनिबे को रसिया ।\nराम लखन सीता मन बसिया ॥',
      'सूक्ष्म रूप धरि सियहिं दिखावा ।\nबिकट रूप धरि लंक जरावा ॥',
      'भीम रूप धरि असुर सँहारे ।\nरामचंद्र के काज सँवारे ॥',
      'लाय सजीवन लखन जियाये ।\nश्रीरघुबीर हरषि उर लाये ॥',
      'रघुपति कीन्ही बहुत बड़ाई ।\nतुम मम प्रिय भरतहि सम भाई ॥',
      'सहस बदन तुम्हरो जस गावैं ।\nअस कहि श्रीपति कंठ लगावैं ॥',
      'सनकादिक ब्रह्मादि मुनीसा ।\nनारद सारद सहित अहीसा ॥',
      'जम कुबेर दिगपाल जहाँ ते ।\nकबि कोबिद कहि सके कहाँ ते ॥',
      'तुम उपकार सुग्रीवहिं कीन्हा ।\nराम मिलाय राज पद दीन्हा ॥',
      'तुम्हरो मंत्र बिभीषन माना ।\nलंकेस्वर भए सब जग जाना ॥',
      'जुग सहस्र जोजन पर भानू ।\nलील्यो ताहि मधुर फल जानू ॥',
      'प्रभु मुद्रिका मेलि मुख माहीं ।\nजलधि लाँघि गये अचरज नाहीं ॥',
      'दुर्गम काज जगत के जेते ।\nसुगम अनुग्रह तुम्हरे तेते ॥',
      'राम दुआरे तुम रखवारे ।\nहोत न आज्ञा बिनु पैसारे ॥',
      'सब सुख लहै तुम्हारी सरना ।\nतुम रच्छक काहू को डर ना ॥',
      'आपन तेज सम्हारो आपै ।\nतीनों लोक हाँक तें काँपै ॥',
      'भूत पिसाच निकट नहिं आवै ।\nमहाबीर जब नाम सुनावै ॥',
      'नासै रोग हरै सब पीरा ।\nजपत निरंतर हनुमत बीरा ॥',
      'संकट तें हनुमान छुड़ावै ।\nमन क्रम बचन ध्यान जो लावै ॥',
      'सब पर राम तपस्वी राजा ।\nतिन के काज सकल तुम साजा ॥',
      'और मनोरथ जो कोई लावै ।\nसोइ अमित जीवन फल पावै ॥',
      'चारों जुग परताप तुम्हारा ।\nहै परसिद्ध जगत उजियारा ॥',
      'साधु संत के तुम रखवारे ।\nअसुर निकंदन राम दुलारे ॥',
      'अष्ट सिद्धि नौ निधि के दाता ।\nअस बर दीन जानकी माता ॥',
      'राम रसायन तुम्हरे पासा ।\nसदा रहो रघुपति के दासा ॥',
      'तुम्हरे भजन राम को पावै ।\nजनम जनम के दुख बिसरावै ॥',
      'अंत काल रघुबर पुर जाई ।\nजहाँ जन्म हरि-भक्त कहाई ॥',
      'और देवता चित्त न धरई ।\nहनुमत सेइ सर्ब सुख करई ॥',
      'संकट कटै मिटै सब पीरा ।\nजो सुमिरै हनुमत बलबीरा ॥',
      'जै जै जै हनुमान गोसाईं ।\nकृपा करहु गुरुदेव की नाईं ॥',
      'जो सत बार पाठ कर कोई ।\nछूटहि बंदि महा सुख होई ॥',
      'जो यह पढ़ै हनुमान चालीसा ।\nहोय सिद्धि साखी गौरीसा ॥',
      'तुलसीदास सदा हरि चेरा ।\nकीजै नाथ हृदय महँ डेरा ॥',
      '#दोहा',
      'पवन तनय संकट हरन, मंगल मूरति रूप ।\nराम लखन सीता सहित, हृदय बसहु सुर भूप ॥',
    ],
    meaning: {
      en: 'Forty verses by Goswami Tulsidas (16th century) in praise of Hanuman: his strength, wisdom and devotion to Shri Ram, the deeds of the Ramayana, and his promise to shield those who remember him from fear, illness and trouble. Traditionally read on Tuesdays and Saturdays.',
      hi: 'गोस्वामी तुलसीदास (16वीं शताब्दी) रचित चालीस चौपाइयाँ, जिनमें हनुमान जी के बल, बुद्धि और श्रीराम भक्ति, रामायण के प्रसंगों तथा स्मरण करने वालों को भय, रोग और संकट से बचाने का वर्णन है। परंपरा से मंगलवार और शनिवार को पढ़ी जाती है।',
    },
  },
  {
    id: 'vakratunda',
    kind: 'stuti',
    deity: 'ganesha',
    lines: [
      'वक्रतुण्ड महाकाय',
      'सूर्यकोटि समप्रभ ।',
      'निर्विघ्नं कुरु मे देव',
      'सर्वकार्येषु सर्वदा ॥',
    ],
    roman:
      'Vakratuṇḍa mahākāya sūryakoṭi samaprabha, nirvighnaṃ kuru me deva sarvakāryeṣu sarvadā.',
    meaning: {
      en: 'O Lord with the curved trunk and mighty body, radiant as a crore of suns: keep every work of mine free of obstacles, always.',
      hi: 'हे वक्रतुंड, महाकाय, करोड़ों सूर्यों के समान तेजस्वी देव, मेरे सभी कार्य सदा बिना विघ्न के पूरे करें।',
    },
    count: 21,
  },
  {
    id: 'ganeshBeej',
    kind: 'beej',
    deity: 'ganesha',
    lines: ['ॐ गं गणपतये नमः'],
    roman: 'Om gaṃ gaṇapataye namaḥ',
    meaning: {
      en: 'Salutation to Ganapati, with his seed syllable "gam". Chanted before beginning anything new.',
      hi: 'बीज अक्षर "गं" सहित गणपति को नमन। किसी भी नए कार्य के आरंभ में जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'ganeshAarti',
    kind: 'aarti',
    deity: 'ganesha',
    lines: [
      'जय गणेश जय गणेश, जय गणेश देवा ।\nमाता जाकी पार्वती, पिता महादेवा ॥',
      'एक दंत दयावंत, चार भुजा धारी ।\nमाथे सिंदूर सोहे, मूसे की सवारी ॥',
      'पान चढ़े फल चढ़े, और चढ़े मेवा ।\nलड्डुअन का भोग लगे, संत करें सेवा ॥',
      'अंधन को आँख देत, कोढ़िन को काया ।\nबाँझन को पुत्र देत, निर्धन को माया ॥',
      'दीनन की लाज रखो, शंभु सुतकारी ।\nकामना को पूर्ण करो, जाऊँ बलिहारी ॥',
      "'सूर' श्याम शरण आए, सफल कीजे सेवा ।\nमाता जाकी पार्वती, पिता महादेवा ॥",
    ],
    meaning: {
      en: 'The best-loved aarti of Ganesha, son of Parvati and Mahadev: one-tusked and kind, four-armed, riding his mouse, offered sweets and fruit, who gives sight, health and plenty to those who come to him.',
      hi: 'पार्वती और महादेव के पुत्र गणेश जी की सबसे प्रिय आरती: एकदंत, दयालु, चार भुजाओं वाले, मूषक पर सवार, लड्डुओं का भोग पाने वाले, जो शरण में आए हर व्यक्ति की कामना पूरी करते हैं।',
    },
  },
  {
    id: 'lakshmi',
    kind: 'beej',
    deity: 'lakshmi',
    lines: ['ॐ श्रीं महालक्ष्म्यै नमः'],
    roman: 'Om śrīṃ mahālakṣmyai namaḥ',
    meaning: {
      en: 'Salutation to Mahalakshmi, with her seed syllable "shreem": the goddess of prosperity, beauty and well-being. Chanted on Fridays and at Diwali.',
      hi: 'बीज अक्षर "श्रीं" सहित महालक्ष्मी को नमन, जो समृद्धि, सौंदर्य और कल्याण की देवी हैं। शुक्रवार और दीपावली पर जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'sarvaMangala',
    kind: 'stuti',
    deity: 'durga',
    lines: [
      'सर्वमङ्गलमाङ्गल्ये',
      'शिवे सर्वार्थसाधिके ।',
      'शरण्ये त्र्यम्बके गौरि',
      'नारायणि नमोऽस्तु ते ॥',
    ],
    roman:
      'Sarvamaṅgalamāṅgalye śive sarvārthasādhike, śaraṇye tryambake gauri nārāyaṇi namo’stu te.',
    meaning: {
      en: 'From the Devi Mahatmya: salutation to you, Narayani, auspiciousness of all that is auspicious, who fulfils every aim, the refuge, three-eyed Gauri.',
      hi: 'देवी माहात्म्य से: सब मंगलों में मंगलरूपा, कल्याणकारी, सब कामनाएँ पूरी करने वाली, शरण देने वाली, त्रिनेत्रा गौरी नारायणी, आपको नमस्कार है।',
    },
    count: 108,
  },
  {
    id: 'durgaBeej',
    kind: 'beej',
    deity: 'durga',
    lines: ['ॐ दुं दुर्गायै नमः'],
    roman: 'Om duṃ durgāyai namaḥ',
    meaning: {
      en: 'Salutation to Durga, with her seed syllable "dum": the mother who protects. Chanted through Navratri.',
      hi: 'बीज अक्षर "दुं" सहित माँ दुर्गा को नमन, जो रक्षा करती हैं। नवरात्रि में जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'saraswati',
    kind: 'beej',
    deity: 'saraswati',
    lines: ['ॐ ऐं सरस्वत्यै नमः'],
    roman: 'Om aiṃ sarasvatyai namaḥ',
    meaning: {
      en: 'Salutation to Saraswati, with her seed syllable "aim": goddess of learning, music and speech. Chanted before study and on Vasant Panchami.',
      hi: 'बीज अक्षर "ऐं" सहित माँ सरस्वती को नमन, जो विद्या, संगीत और वाणी की देवी हैं। पढ़ाई से पहले और वसंत पंचमी पर जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'surya',
    kind: 'mantra',
    deity: 'surya',
    lines: ['ॐ घृणि सूर्याय नमः'],
    roman: 'Om ghṛṇi sūryāya namaḥ',
    meaning: {
      en: 'Salutation to Surya, the radiant. Chanted at sunrise while offering water (arghya) to the Sun.',
      hi: 'तेजस्वी सूर्य देव को नमन। सूर्योदय के समय अर्घ्य देते हुए जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'shani',
    kind: 'mantra',
    deity: 'shani',
    lines: ['ॐ शं शनैश्चराय नमः'],
    roman: 'Om śaṃ śanaiścarāya namaḥ',
    meaning: {
      en: 'Salutation to Shani, the slow-moving one, lord of discipline and patience. Chanted on Saturdays.',
      hi: 'धीमी गति से चलने वाले, अनुशासन और धैर्य के स्वामी शनि देव को नमन। शनिवार को जपा जाता है।',
    },
    count: 108,
  },
  {
    id: 'jaiJagdish',
    kind: 'aarti',
    deity: 'vishnu',
    lines: [
      'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे ।\nभक्त जनों के संकट, दास जनों के संकट,\nक्षण में दूर करे ॥',
      'जो ध्यावे फल पावे, दुःख बिनसे मन का,\nस्वामी दुःख बिनसे मन का ।\nसुख सम्पति घर आवे, कष्ट मिटे तन का ॥',
      'मात पिता तुम मेरे, शरण गहूँ मैं किसकी,\nस्वामी शरण गहूँ मैं किसकी ।\nतुम बिन और न दूजा, आस करूँ मैं जिसकी ॥',
      'तुम पूरण परमात्मा, तुम अन्तर्यामी,\nस्वामी तुम अन्तर्यामी ।\nपारब्रह्म परमेश्वर, तुम सब के स्वामी ॥',
      'तुम करुणा के सागर, तुम पालनकर्ता,\nस्वामी तुम पालनकर्ता ।\nमैं सेवक तुम स्वामी, कृपा करो भर्ता ॥',
      'तुम हो एक अगोचर, सबके प्राणपति,\nस्वामी सबके प्राणपति ।\nकिस विधि मिलूँ दयामय, तुमको मैं कुमति ॥',
      'दीनबन्धु दुःखहर्ता, ठाकुर तुम मेरे,\nस्वामी रक्षक तुम मेरे ।\nअपने हाथ उठाओ, द्वार पड़ा तेरे ॥',
      'विषय विकार मिटाओ, पाप हरो देवा,\nस्वामी पाप हरो देवा ।\nश्रद्धा भक्ति बढ़ाओ, सन्तन की सेवा ॥',
      'तन मन धन सब है तेरा,\nस्वामी सब कुछ है तेरा ।\nतेरा तुझको अर्पण, क्या लागे मेरा ॥',
    ],
    meaning: {
      en: 'The aarti sung in almost every Hindu home, written by Pandit Shardha Ram Phillauri around 1870. It praises the Lord of the universe as mother, father and refuge, who removes his devotees’ troubles in an instant, and ends by offering everything back to him.',
      hi: 'लगभग हर हिंदू घर में गाई जाने वाली आरती, जिसे पंडित श्रद्धाराम फिल्लौरी ने लगभग 1870 में लिखा। इसमें जगत के स्वामी को माता, पिता और शरणदाता कहकर स्तुति की गई है, जो भक्तों के संकट क्षण में दूर करते हैं, और अंत में सब कुछ उन्हीं को अर्पित किया जाता है।',
    },
  },
  ...(
    [
      ['sun', 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', 'Om hrāṃ hrīṃ hrauṃ saḥ sūryāya namaḥ', 7000],
      [
        'moon',
        'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः',
        'Om śrāṃ śrīṃ śrauṃ saḥ candramase namaḥ',
        11000,
      ],
      ['mars', 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः', 'Om krāṃ krīṃ krauṃ saḥ bhaumāya namaḥ', 10000],
      ['mercury', 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः', 'Om brāṃ brīṃ brauṃ saḥ budhāya namaḥ', 9000],
      ['jupiter', 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः', 'Om grāṃ grīṃ grauṃ saḥ gurave namaḥ', 19000],
      [
        'venus',
        'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः',
        'Om drāṃ drīṃ drauṃ saḥ śukrāya namaḥ',
        16000,
      ],
      [
        'saturn',
        'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः',
        'Om prāṃ prīṃ prauṃ saḥ śanaiścarāya namaḥ',
        23000,
      ],
      ['rahu', 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', 'Om bhrāṃ bhrīṃ bhrauṃ saḥ rāhave namaḥ', 18000],
      ['ketu', 'ॐ स्रां स्रीं स्रौं सः केतवे नमः', 'Om srāṃ srīṃ srauṃ saḥ ketave namaḥ', 17000],
    ] as const
  ).map(([graha, line, roman, count]): PujaText => ({
    id: `graha-${graha}`,
    kind: 'beej',
    deity: 'navagraha',
    lines: [line],
    roman,
    meaning: {
      en: 'Navagraha beej mantra, chanted to steady this planet’s influence, often in its weekday or during its dasha. The traditional full jaap is shown below.',
      hi: 'नवग्रह बीज मंत्र, इस ग्रह के प्रभाव को शांत करने के लिए, अक्सर उसके वार या उसकी दशा में जपा जाता है। पूर्ण जप की पारंपरिक संख्या नीचे दी है।',
    },
    count,
  })),
  {
    id: 'sahaNavavatu',
    kind: 'mantra',
    deity: 'shanti',
    lines: [
      'ॐ सह नाववतु । सह नौ भुनक्तु ।',
      'सह वीर्यं करवावहै ।',
      'तेजस्वि नावधीतमस्तु मा विद्विषावहै ॥',
      'ॐ शान्तिः शान्तिः शान्तिः ॥',
    ],
    roman:
      'Om saha nāvavatu, saha nau bhunaktu, saha vīryaṃ karavāvahai, tejasvi nāvadhītam astu mā vidviṣāvahai. Om śāntiḥ śāntiḥ śāntiḥ.',
    meaning: {
      en: 'From the Taittiriya Upanishad, said before learning: may we be protected together, nourished together, may we work with vigour together; may our study be bright, and may we never quarrel. Peace, peace, peace.',
      hi: 'तैत्तिरीय उपनिषद् से, अध्ययन से पहले: हम दोनों की साथ रक्षा हो, साथ पोषण हो, हम साथ पराक्रम करें, हमारा अध्ययन तेजस्वी हो और हम कभी द्वेष न करें। ॐ शांति, शांति, शांति।',
    },
  },
  {
    id: 'asatoMa',
    kind: 'mantra',
    deity: 'shanti',
    lines: [
      'ॐ असतो मा सद्गमय ।',
      'तमसो मा ज्योतिर्गमय ।',
      'मृत्योर्मा अमृतं गमय ।',
      'ॐ शान्तिः शान्तिः शान्तिः ॥',
    ],
    roman:
      'Om asato mā sad gamaya, tamaso mā jyotir gamaya, mṛtyor mā amṛtaṃ gamaya. Om śāntiḥ śāntiḥ śāntiḥ.',
    meaning: {
      en: 'From the Brihadaranyaka Upanishad: lead me from the unreal to the real, from darkness to light, from death to immortality. Peace, peace, peace.',
      hi: 'बृहदारण्यक उपनिषद् से: मुझे असत्य से सत्य की ओर, अंधकार से प्रकाश की ओर, मृत्यु से अमरता की ओर ले चलो। ॐ शांति, शांति, शांति।',
    },
  },
]

export const pujaText = (id: string) => PUJA_TEXTS.find((text) => text.id === id)

/** Short texts that suit counting on a mala */
export const JAAP_TEXTS = PUJA_TEXTS.filter((text) => text.lines.length <= 4 && text.count)

/** The mantra for a weekday's deity */
export const dayMantra = (vara: number) =>
  PUJA_TEXTS.find((text) => text.deity === DAY_DEITY[vara] && text.count) ?? PUJA_TEXTS[0]!
