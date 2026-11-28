/* AgerCult's offline language pack. No translation service or API key is used. */
(() => {
  const languages = [
    ["en-IN","English","English"],["as-IN","অসমীয়া","Assamese"],["bn-IN","বাংলা","Bengali"],
    ["brx-IN","बड़ो","Bodo"],["doi-IN","डोगरी","Dogri"],["gu-IN","ગુજરાતી","Gujarati"],
    ["hi-IN","हिन्दी","Hindi"],["kn-IN","ಕನ್ನಡ","Kannada"],["ks-IN","کٲشُر","Kashmiri"],
    ["kok-IN","कोंकणी","Konkani"],["mai-IN","मैथिली","Maithili"],["ml-IN","മലയാളം","Malayalam"],
    ["mni-IN","মৈতৈলোন্","Manipuri (Meitei)"],["mr-IN","मराठी","Marathi"],["ne-IN","नेपाली","Nepali"],
    ["or-IN","ଓଡ଼ିଆ","Odia"],["pa-IN","ਪੰਜਾਬੀ","Punjabi"],["sa-IN","संस्कृतम्","Sanskrit"],
    ["sat-IN","ᱥᱟᱱᱛᱟᱲᱤ","Santali"],["sd-IN","سنڌي","Sindhi"],["ta-IN","தமிழ்","Tamil"],
    ["te-IN","తెలుగు","Telugu"],["ur-IN","اردو","Urdu"]
  ];
  const keys = ["language","tagline","createAccount","fullName","email","password","passwordHint","selectRole","farmer","expert","cooperative","register","login","home","plotcrop","agerbot","experts","settings","logout","farmInformation","farmerInformation","location","farmSize","mainCrop","soilType","irrigation","experience","phone","memberSince","accountType","cropPlaybook","cropPlaybookHelp","selectCrop","selectCropGuidance","askAgerbot","ask","typeQuestion","send","voiceInput","expertWelcome","pestDisease","scanHistory","uploadPhoto","analyzePhoto","analyzing","healthy","lowSeverity","mediumSeverity","highSeverity","symptoms","organicTreatment","chemicalTreatment","prevention","noneNoted","noScans","saveChanges","profileSettings","aiConfiguration","geminiHint","languageSaved","speechUnsupported","speechError"];
  const en = ["Language","Smart Agriculture Platform for Farmers, Experts and Cooperatives","Create Account","Full Name","Email","Password","Password (at least 12 characters)","Select Role","Farmer","Expert","Cooperative","Register","Login","Home","PlotCrop","AgerBot AI","Experts","Settings","Logout","Farm Information","Farmer Information","Location","Farm Size","Main Crop","Soil Type","Irrigation","Experience","Phone","Member Since","Account Type","Crop Playbook","Select a crop to view basic guidance for soil, climate, nutrition and management.","Select Crop","Please select a crop to view guidance.","Ask AgerBot AI about this crop","Ask","Type your question...","Send","Voice input","Hi, I'm your AgerBot Expert Advisor. Ask me anything about crops, soil, pests, irrigation or farm planning.","AgerBot AI — Pest & Disease Detection","Scan History","Upload or capture a photo of a leaf, stem or fruit. AgerBot AI will analyze it for pests and disease and suggest treatment.","Analyze Photo","Analyzing...","Healthy","Low Severity","Medium Severity","High Severity","Symptoms","Organic Treatment","Chemical Treatment","Prevention","None noted.","No scans yet.","Save Changes","Profile Settings","AI Configuration (Gemini API)","Your Gemini API key powers AgerBot AI and Expert Consultation.","Language preference saved.","Speech recognition is not supported in this browser.","Could not start voice input. Check microphone permission."];
  const packs = {
    "hi-IN":["भाषा","किसानों, विशेषज्ञों और सहकारी समितियों के लिए स्मार्ट कृषि मंच","खाता बनाएँ","पूरा नाम","ईमेल","पासवर्ड","पासवर्ड (कम से कम 12 अक्षर)","भूमिका चुनें","किसान","विशेषज्ञ","सहकारी समिति","रजिस्टर करें","लॉगिन","होम","प्लॉटक्रॉप","एगरबॉट AI","विशेषज्ञ","सेटिंग्स","लॉगआउट","खेत की जानकारी","किसान की जानकारी","स्थान","खेत का आकार","मुख्य फसल","मिट्टी का प्रकार","सिंचाई","अनुभव","फ़ोन","सदस्य बने","खाता प्रकार","फसल मार्गदर्शिका","मिट्टी, जलवायु, पोषण और प्रबंधन की जानकारी के लिए फसल चुनें।","फसल चुनें","मार्गदर्शन देखने के लिए फसल चुनें।","इस फसल के बारे में एगरबॉट AI से पूछें","पूछें","अपना सवाल लिखें...","भेजें","आवाज़ से लिखें","नमस्ते, मैं आपका एगरबॉट कृषि सलाहकार हूँ। फसल, मिट्टी, कीट, सिंचाई या खेती के बारे में पूछें।","एगरबॉट AI — कीट और रोग पहचान","स्कैन इतिहास","पत्ती, तने या फल की फोटो अपलोड करें। एगरबॉट AI कीट और रोग की जाँच करके उपचार सुझाएगा।","फोटो का विश्लेषण करें","विश्लेषण हो रहा है...","स्वस्थ","कम गंभीरता","मध्यम गंभीरता","अधिक गंभीरता","लक्षण","जैविक उपचार","रासायनिक उपचार","बचाव","कोई जानकारी नहीं।","अभी कोई स्कैन नहीं।","बदलाव सहेजें","प्रोफ़ाइल सेटिंग्स","AI सेटिंग्स (Gemini API)","आपकी Gemini API कुंजी AgerBot AI और विशेषज्ञ सलाह को चलाती है।","भाषा की पसंद सहेजी गई।","इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है।","माइक्रोफ़ोन अनुमति जाँचें।"],
    "bn-IN":["ভাষা","কৃষক, বিশেষজ্ঞ ও সমবায়ের জন্য স্মার্ট কৃষি প্ল্যাটফর্ম","অ্যাকাউন্ট তৈরি করুন","পুরো নাম","ইমেল","পাসওয়ার্ড","পাসওয়ার্ড (কমপক্ষে ১২ অক্ষর)","ভূমিকা নির্বাচন করুন","কৃষক","বিশেষজ্ঞ","সমবায়","নিবন্ধন","লগইন","হোম","প্লটক্রপ","এগারবট AI","বিশেষজ্ঞ","সেটিংস","লগআউট","খামারের তথ্য","কৃষকের তথ্য","অবস্থান","খামারের আকার","প্রধান ফসল","মাটির ধরন","সেচ","অভিজ্ঞতা","ফোন","সদস্য হওয়ার তারিখ","অ্যাকাউন্টের ধরন","ফসল নির্দেশিকা","মাটি, জলবায়ু, পুষ্টি ও ব্যবস্থাপনার নির্দেশিকা দেখতে ফসল বেছে নিন।","ফসল নির্বাচন করুন","নির্দেশিকা দেখতে একটি ফসল নির্বাচন করুন।","এই ফসল সম্পর্কে এগারবট AI-কে জিজ্ঞাসা করুন","জিজ্ঞাসা","আপনার প্রশ্ন লিখুন...","পাঠান","কণ্ঠে লিখুন","নমস্কার, আমি আপনার এগারবট কৃষি পরামর্শদাতা। ফসল, মাটি, পোকা, সেচ বা চাষ সম্পর্কে জিজ্ঞাসা করুন।","এগারবট AI — পোকা ও রোগ শনাক্তকরণ","স্ক্যানের ইতিহাস","পাতা, কাণ্ড বা ফলের ছবি দিন। এগারবট AI রোগ ও পোকা বিশ্লেষণ করে চিকিৎসা জানাবে।","ছবি বিশ্লেষণ করুন","বিশ্লেষণ চলছে...","সুস্থ","কম তীব্রতা","মাঝারি তীব্রতা","উচ্চ তীব্রতা","লক্ষণ","জৈব চিকিৎসা","রাসায়নিক চিকিৎসা","প্রতিরোধ","কিছু উল্লেখ নেই।","এখনও কোনো স্ক্যান নেই।","পরিবর্তন সংরক্ষণ করুন","প্রোফাইল সেটিংস","AI কনফিগারেশন (Gemini API)","আপনার Gemini API কী AgerBot AI ও বিশেষজ্ঞ পরামর্শ চালায়।","ভাষার পছন্দ সংরক্ষিত হয়েছে।","এই ব্রাউজারে স্পিচ রিকগনিশন সমর্থিত নয়।","মাইক্রোফোনের অনুমতি পরীক্ষা করুন।"],
    "ta-IN":["மொழி","விவசாயிகள், நிபுணர்கள் மற்றும் கூட்டுறவுகளுக்கான ஸ்மார்ட் விவசாய தளம்","கணக்கை உருவாக்கு","முழுப் பெயர்","மின்னஞ்சல்","கடவுச்சொல்","கடவுச்சொல் (குறைந்தது 12 எழுத்துகள்)","பங்கைத் தேர்ந்தெடு","விவசாயி","நிபுணர்","கூட்டுறவு","பதிவு செய்","உள்நுழை","முகப்பு","ப்ளாட்கிராப்","ஏகர்பாட் AI","நிபுணர்கள்","அமைப்புகள்","வெளியேறு","பண்ணைத் தகவல்","விவசாயி தகவல்","இடம்","பண்ணை அளவு","முக்கிய பயிர்","மண் வகை","நீர்ப்பாசனம்","அனுபவம்","தொலைபேசி","உறுப்பினர் ஆன நாள்","கணக்கு வகை","பயிர் வழிகாட்டி","மண், காலநிலை, ஊட்டச்சத்து மற்றும் மேலாண்மை வழிகாட்டுதலுக்கு பயிரைத் தேர்ந்தெடுக்கவும்.","பயிரைத் தேர்ந்தெடு","வழிகாட்டுதலைப் பார்க்க பயிரைத் தேர்ந்தெடுக்கவும்.","இந்தப் பயிரைப் பற்றி ஏகர்பாட் AI-யிடம் கேளுங்கள்","கேள்","உங்கள் கேள்வியை உள்ளிடவும்...","அனுப்பு","குரல் உள்ளீடு","வணக்கம், நான் உங்கள் ஏகர்பாட் வேளாண் ஆலோசகர். பயிர்கள், மண், பூச்சிகள், நீர்ப்பாசனம் அல்லது விவசாயம் பற்றி கேளுங்கள்.","ஏகர்பாட் AI — பூச்சி மற்றும் நோய் கண்டறிதல்","ஸ்கேன் வரலாறு","இலை, தண்டு அல்லது பழத்தின் படத்தைப் பதிவேற்றவும். ஏகர்பாட் AI நோய் மற்றும் பூச்சிகளை ஆய்வு செய்து சிகிச்சையைப் பரிந்துரைக்கும்.","படத்தை ஆய்வு செய்","ஆய்வு செய்கிறது...","ஆரோக்கியமானது","குறைந்த தீவிரம்","மிதமான தீவிரம்","அதிக தீவிரம்","அறிகுறிகள்","இயற்கை சிகிச்சை","வேதியியல் சிகிச்சை","தடுப்பு","எதுவும் குறிப்பிடப்படவில்லை.","ஸ்கேன்கள் எதுவும் இல்லை.","மாற்றங்களைச் சேமி","சுயவிவர அமைப்புகள்","AI அமைப்பு (Gemini API)","உங்கள் Gemini API விசை AgerBot AI மற்றும் நிபுணர் ஆலோசனையை இயக்குகிறது.","மொழி விருப்பம் சேமிக்கப்பட்டது.","இந்த உலாவியில் குரல் அடையாளம் ஆதரிக்கப்படவில்லை.","மைக்ரோஃபோன் அனுமதியைச் சரிபார்க்கவும்."],
    "te-IN":["భాష","రైతులు, నిపుణులు మరియు సహకార సంఘాల కోసం స్మార్ట్ వ్యవసాయ వేదిక","ఖాతా సృష్టించండి","పూర్తి పేరు","ఇమెయిల్","పాస్‌వర్డ్","పాస్‌వర్డ్ (కనీసం 12 అక్షరాలు)","పాత్రను ఎంచుకోండి","రైతు","నిపుణుడు","సహకార సంఘం","నమోదు","లాగిన్","హోమ్","ప్లాట్‌క్రాప్","ఏగర్‌బాట్ AI","నిపుణులు","సెట్టింగ్‌లు","లాగ్ అవుట్","వ్యవసాయ సమాచారం","రైతు సమాచారం","ప్రాంతం","వ్యవసాయ భూమి పరిమాణం","ప్రధాన పంట","నేల రకం","నీటిపారుదల","అనుభవం","ఫోన్","సభ్యత్వ తేదీ","ఖాతా రకం","పంట మార్గదర్శిని","నేల, వాతావరణం, పోషకాలు మరియు నిర్వహణ వివరాల కోసం పంటను ఎంచుకోండి.","పంటను ఎంచుకోండి","మార్గదర్శిని చూడటానికి పంటను ఎంచుకోండి.","ఈ పంట గురించి ఏగర్‌బాట్ AIని అడగండి","అడగండి","మీ ప్రశ్నను టైప్ చేయండి...","పంపండి","వాయిస్ ఇన్‌పుట్","నమస్కారం, నేను మీ ఏగర్‌బాట్ వ్యవసాయ సలహాదారుని. పంటలు, నేల, పురుగులు, నీటిపారుదల లేదా వ్యవసాయం గురించి అడగండి.","ఏగర్‌బాట్ AI — పురుగు మరియు వ్యాధి గుర్తింపు","స్కాన్ చరిత్ర","ఆకు, కాండం లేదా పండు ఫోటోను అప్‌లోడ్ చేయండి. ఏగర్‌బాట్ AI పురుగులు, వ్యాధులను విశ్లేషించి చికిత్స సూచిస్తుంది.","ఫోటోను విశ్లేషించండి","విశ్లేషిస్తోంది...","ఆరోగ్యంగా ఉంది","తక్కువ తీవ్రత","మధ్యస్థ తీవ్రత","అధిక తీవ్రత","లక్షణాలు","సేంద్రీయ చికిత్స","రసాయన చికిత్స","నివారణ","ఏమీ గుర్తించలేదు.","ఇంకా స్కాన్‌లు లేవు.","మార్పులను సేవ్ చేయండి","ప్రొఫైల్ సెట్టింగ్‌లు","AI కాన్ఫిగరేషన్ (Gemini API)","మీ Gemini API కీ AgerBot AI మరియు నిపుణుల సలహాను నడుపుతుంది.","భాషా ప్రాధాన్యత సేవ్ అయింది.","ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.","మైక్రోఫోన్ అనుమతిని తనిఖీ చేయండి."]
  };
  // Every scheduled language is selectable. Unreviewed packs deliberately fall back
  // to English until their reviewed translation strings are added.
  const coreKeys=["language","createAccount","register","login","home","farmer","expert","settings","logout","cropPlaybook","selectCrop","ask","send","voiceInput","symptoms","prevention","healthy","analyzePhoto","scanHistory"];
  const corePacks={
    "as-IN":["ভাষা","একাউণ্ট সৃষ্টি কৰক","পঞ্জীয়ন","লগ ইন","মুখ্য পৃষ্ঠা","কৃষক","বিশেষজ্ঞ","ছেটিংছ","লগ আউট","শস্যৰ নিৰ্দেশিকা","শস্য বাছনি কৰক","সোধক","পঠিয়াওক","কণ্ঠ ইনপুট","লক্ষণ","প্ৰতিৰোধ","সুস্থ","ছবি বিশ্লেষণ কৰক","স্কেনৰ ইতিহাস"],
    "brx-IN":["राव","एकाउन्ट सृजि","रजिस्टर","लगिन","न'","किसान","मावगिरि","सेटिंग्स","लग आउट","आबादारि गाइड","आबादारि बासिख","सों","दै","रावनि इनपुट","लक्षण","रोकथाम","स्वस्थ","फोटो बिस्लेसन खालाम","स्केन इतिहास"],
    "doi-IN":["भाशा","खाता बनाओ","रजिस्टर","लॉग इन","घर","किसान","माहिर","सेटिंग्स","लॉग आउट","फसल मार्गदर्शन","फसल चुनो","पुच्छो","भेजो","आवाज़ इनपुट","लक्षण","बचाऽ","सेहतमंद","फोटो दा विश्लेषण करो","स्कैन इतिहास"],
    "gu-IN":["ભાષા","ખાતું બનાવો","નોંધણી કરો","લૉગ ઇન","હોમ","ખેડૂત","નિષ્ણાત","સેટિંગ્સ","લૉગ આઉટ","પાક માર્ગદર્શિકા","પાક પસંદ કરો","પૂછો","મોકલો","અવાજ ઇનપુટ","લક્ષણો","નિવારણ","તંદુરસ્ત","ફોટોનું વિશ્લેષણ કરો","સ્કેન ઇતિહાસ"],
    "kn-IN":["ಭಾಷೆ","ಖಾತೆ ರಚಿಸಿ","ನೋಂದಣಿ","ಲಾಗಿನ್","ಮುಖಪುಟ","ರೈತ","ತಜ್ಞ","ಸೆಟ್ಟಿಂಗ್‌ಗಳು","ಲಾಗ್ ಔಟ್","ಬೆಳೆ ಮಾರ್ಗದರ್ಶಿ","ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ","ಕೇಳಿ","ಕಳುಹಿಸಿ","ಧ್ವನಿ ಇನ್‌ಪುಟ್","ಲಕ್ಷಣಗಳು","ತಡೆಗಟ್ಟುವಿಕೆ","ಆರೋಗ್ಯಕರ","ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಿ","ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸ"],
    "ks-IN":["زَبان","اکاؤنٹ بناو","رجسٹر","لاگ اِن","گھر","کسان","ماہر","ترتیبات","لاگ آؤٹ","فصل ہدایت","فصل چُنِو","پُچھو","بھیجو","آواز اِن پُٹ","علامت","بچاؤ","صحت مند","تصویر تجزیہ کٔرِو","اسکین تاریخ"],
    "kok-IN":["भास","खातें तयार करात","नोंदणी","लॉग इन","मुखेल","शेतकार","तज्ञ","सेटिंग्स","लॉग आउट","पीक मार्गदर्शन","पीक निवडात","विचारात","धाडात","आवाज इनपुट","लक्षणां","प्रतिबंध","निरोगी","फोटो विश्लेषण करात","स्कॅन इतिहास"],
    "mai-IN":["भाषा","खाता बनाउ","पंजीकरण","लॉगिन","घर","किसान","विशेषज्ञ","सेटिंग","लॉगआउट","फसल मार्गदर्शिका","फसल चुनू","पूछू","पठाउ","आवाज इनपुट","लक्षण","बचाव","स्वस्थ","फोटो विश्लेषण करू","स्कैन इतिहास"],
    "ml-IN":["ഭാഷ","അക്കൗണ്ട് സൃഷ്ടിക്കുക","രജിസ്റ്റർ","ലോഗിൻ","ഹോം","കർഷകൻ","വിദഗ്ധൻ","ക്രമീകരണങ്ങൾ","ലോഗ് ഔട്ട്","വിള മാർഗ്ഗനിർദ്ദേശം","വിള തിരഞ്ഞെടുക്കുക","ചോദിക്കുക","അയയ്ക്കുക","ശബ്ദ ഇൻപുട്ട്","ലക്ഷണങ്ങൾ","പ്രതിരോധം","ആരോഗ്യമുള്ളത്","ഫോട്ടോ വിശകലനം ചെയ്യുക","സ്കാൻ ചരിത്രം"],
    "mni-IN":["লোন","একাউন্ট শেম্বা","রেজিস্টর","লগ ইন","হোম","চাষী","এক্সপার্ট","সেটিংস","লগ আউট","ফসলগী গাইড","ফসল খনবা","হংদোকউ","থাবা","ভয়েস ইনপুট","লক্ষণ","থীবা","ফানা","ফটো এনালাইসিস তৌ","স্কেন হিস্টরি"],
    "mr-IN":["भाषा","खाते तयार करा","नोंदणी","लॉगिन","मुख्यपृष्ठ","शेतकरी","तज्ज्ञ","सेटिंग्ज","लॉगआउट","पीक मार्गदर्शक","पीक निवडा","विचारा","पाठवा","आवाज इनपुट","लक्षणे","प्रतिबंध","निरोगी","फोटोचे विश्लेषण करा","स्कॅन इतिहास"],
    "ne-IN":["भाषा","खाता बनाउनुहोस्","दर्ता गर्नुहोस्","लगइन","गृहपृष्ठ","किसान","विज्ञ","सेटिङहरू","लगआउट","बाली मार्गदर्शन","बाली छान्नुहोस्","सोध्नुहोस्","पठाउनुहोस्","आवाज इनपुट","लक्षणहरू","रोकथाम","स्वस्थ","तस्बिर विश्लेषण गर्नुहोस्","स्क्यान इतिहास"],
    "or-IN":["ଭାଷା","ଖାତା ତିଆରି କରନ୍ତୁ","ପଞ୍ଜୀକରଣ","ଲଗଇନ୍","ମୂଳପୃଷ୍ଠା","ଚାଷୀ","ବିଶେଷଜ୍ଞ","ସେଟିଂ","ଲଗଆଉଟ୍","ଫସଲ ମାର୍ଗଦର୍ଶିକା","ଫସଲ ବାଛନ୍ତୁ","ପଚାରନ୍ତୁ","ପଠାନ୍ତୁ","ଭଏସ୍ ଇନପୁଟ୍","ଲକ୍ଷଣ","ପ୍ରତିରୋଧ","ସୁସ୍ଥ","ଫଟୋ ବିଶ୍ଳେଷଣ କରନ୍ତୁ","ସ୍କାନ୍ ଇତିହାସ"],
    "pa-IN":["ਭਾਸ਼ਾ","ਖਾਤਾ ਬਣਾਓ","ਰਜਿਸਟਰ","ਲਾਗ ਇਨ","ਮੁੱਖ ਪੰਨਾ","ਕਿਸਾਨ","ਮਾਹਰ","ਸੈਟਿੰਗਾਂ","ਲਾਗ ਆਉਟ","ਫ਼ਸਲ ਮਾਰਗਦਰਸ਼ਨ","ਫ਼ਸਲ ਚੁਣੋ","ਪੁੱਛੋ","ਭੇਜੋ","ਆਵਾਜ਼ ਇਨਪੁੱਟ","ਲੱਛਣ","ਰੋਕਥਾਮ","ਸਿਹਤਮੰਦ","ਫ਼ੋਟੋ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਕਰੋ","ਸਕੈਨ ਇਤਿਹਾਸ"],
    "sa-IN":["भाषा","खातं निर्मीयताम्","पञ्जीकरणम्","प्रवेशः","गृहम्","कृषकः","विशेषज्ञः","विन्यासाः","निर्गमनम्","सस्य मार्गदर्शनम्","सस्यं वृणुत","पृच्छतु","प्रेषयतु","स्वर निवेशः","लक्षणानि","निवारणम्","स्वस्थम्","चित्रं विश्लेषयतु","अन्वेषण इतिहासः"],
    "sat-IN":["ᱯᱟᱹᱨᱥᱤ","ᱠᱷᱟᱛᱟ ᱵᱮᱱᱟᱣ","ᱨᱮᱡᱤᱥᱴᱟᱨ","ᱞᱚᱜᱤᱱ","ᱚᱲᱟᱜ","ᱪᱟᱥᱤ","ᱵᱤᱥᱮᱥᱚᱜᱽᱜᱚ","ᱥᱮᱴᱤᱝ","ᱞᱚᱜᱟᱣᱴ","ᱯᱟᱦᱴᱟ ᱜᱟᱭᱤᱰ","ᱯᱟᱦᱴᱟ ᱵᱟᱪᱷᱟᱣ","ᱠᱩᱞᱤ","ᱠᱩᱞᱤ ᱯᱮ","ᱥᱟᱰᱮ ᱤᱱᱯᱩᱴ","ᱞᱟᱠᱷᱚᱱ","ᱵᱟᱪᱟᱣ","ᱵᱩᱜᱤᱱ","ᱯᱷᱚᱴᱚ ᱵᱤᱥᱞᱮᱥᱚᱱ","ᱥᱠᱮᱱ ᱦᱤᱥᱴᱨᱤ"],
    "sd-IN":["ٻولي","اڪائونٽ ٺاهيو","رجسٽر","لاگ ان","گهر","هاري","ماهر","سيٽنگون","لاگ آئوٽ","فصل جي رهنمائي","فصل چونڊيو","پڇو","موڪليو","آواز ان پٽ","نشانيون","بچاءُ","صحتمند","تصوير جو تجزيو ڪريو","اسڪين جي تاريخ"],
    "ur-IN":["زبان","اکاؤنٹ بنائیں","رجسٹر کریں","لاگ اِن","ہوم","کسان","ماہر","ترتیبات","لاگ آؤٹ","فصل کی رہنمائی","فصل منتخب کریں","پوچھیں","بھیجیں","آواز سے لکھیں","علامات","بچاؤ","صحت مند","تصویر کا تجزیہ کریں","اسکین کی تاریخ"]
  };
  const names = Object.fromEntries(languages.map(([code,native,english])=>[code,{native,english}]));
  const dict = {"en-IN":Object.fromEntries(keys.map((k,i)=>[k,en[i]]))};
  Object.entries(packs).forEach(([code,values])=>dict[code]=Object.fromEntries(keys.map((k,i)=>[k,values[i]||en[i]])));
  Object.entries(corePacks).forEach(([code,values])=>{dict[code]=dict[code]||Object.fromEntries(keys.map((k,i)=>[k,en[i]]));coreKeys.forEach((key,i)=>{dict[code][key]=values[i];});});
  const localeByCode = Object.fromEntries(languages.map(([code])=>[code,code]));
  let current = localStorage.getItem("agercult-language") || "en-IN";
  const supported = new Set(languages.map(([code])=>code));
  function getLanguage(){return supported.has(current)?current:"en-IN";}
  function translate(key){return (dict[getLanguage()]&&dict[getLanguage()][key])||dict["en-IN"][key]||key;}
  function apply(){
    current=getLanguage();
    document.documentElement.lang=current;
    document.querySelectorAll("[data-i18n]").forEach(node=>{const value=translate(node.dataset.i18n);if(value)node.textContent=value;});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(node=>{node.placeholder=translate(node.dataset.i18nPlaceholder);});
    document.querySelectorAll("[data-i18n-title]").forEach(node=>{node.title=translate(node.dataset.i18nTitle);});
    document.querySelectorAll(".language-select").forEach(select=>{if(select.value!==current)select.value=current;});
    document.dispatchEvent(new CustomEvent("agercult:languagechange",{detail:{code:current,name:names[current].english}}));
  }
  function setLanguage(code){
    if(!supported.has(code))return;
    current=code;localStorage.setItem("agercult-language",code);apply();
  }
  function recognitionLanguage(){
    const map={"brx-IN":"hi-IN","doi-IN":"hi-IN","ks-IN":"ks-IN","kok-IN":"kok-IN","mai-IN":"mai-IN","mni-IN":"mni-IN","sa-IN":"hi-IN","sat-IN":"sat-IN","sd-IN":"sd-IN"};
    return map[getLanguage()]||getLanguage();
  }
  function attachVoice(input,button){
    const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Recognition){button.disabled=true;button.title=translate("speechUnsupported");return;}
    const recognition=new Recognition();recognition.continuous=false;recognition.interimResults=true;
    let listening=false;
    recognition.onstart=()=>{listening=true;button.textContent="⏹️";button.setAttribute("aria-pressed","true");};
    recognition.onresult=e=>{let value="";for(let i=e.resultIndex;i<e.results.length;i++)value+=e.results[i][0].transcript;input.value=value;};
    recognition.onerror=()=>{button.title=translate("speechError");};
    recognition.onend=()=>{listening=false;button.textContent="🎙️";button.setAttribute("aria-pressed","false");};
    button.addEventListener("click",()=>{try{if(listening)recognition.stop();else{recognition.lang=recognitionLanguage();recognition.start();}}catch(e){button.title=translate("speechError");}});
    document.addEventListener("agercult:languagechange",()=>{if(listening)recognition.stop();});
  }
  window.AgerCultI18n={languages,names,getLanguage,translate,setLanguage,recognitionLanguage,attachVoice,apply};
  document.addEventListener("DOMContentLoaded",()=>{
    document.querySelectorAll(".language-select").forEach(select=>{
      select.innerHTML=languages.map(([code,native,english])=>`<option value="${code}">${native} — ${english}</option>`).join("");
      select.addEventListener("change",()=>setLanguage(select.value));
    });
    apply();
    const cropInput=document.getElementById("cropAskInput"),cropMic=document.getElementById("cropAskMic");
    if(cropInput&&cropMic)attachVoice(cropInput,cropMic);
  });
})();