const cropData = {
    rice: {
        name: "Rice",
        soil: "Clay or clay-loam soil with good water retention.",
        climate: "Warm and humid climate with plenty of water.",
        nutrition: "Requires nitrogen, phosphorus and potassium. Nitrogen is important during vegetative growth.",
        management: "Maintain proper water level, control weeds early and monitor pests regularly."
    },
    wheat: {
        name: "Wheat",
        soil: "Well-drained loamy soil with good fertility.",
        climate: "Cool climate during growth and dry weather during harvest.",
        nutrition: "Balanced NPK fertilizer is important, especially nitrogen during early growth.",
        management: "Avoid waterlogging, manage weeds and monitor rust diseases."
    },
    tomato: {
        name: "Tomato",
        soil: "Well-drained sandy loam soil rich in organic matter.",
        climate: "Warm climate with moderate temperature.",
        nutrition: "Needs good potassium and calcium support for fruit development.",
        management: "Use staking, avoid overwatering and watch for leaf curl and blight."
    },
    potato: {
        name: "Potato",
        soil: "Loose, well-drained sandy loam soil.",
        climate: "Cool climate is best for tuber formation.",
        nutrition: "Requires potassium-rich nutrition with balanced nitrogen.",
        management: "Earthing up, disease-free seed tubers and proper irrigation are important."
    },
    maize: {
        name: "Maize",
        soil: "Well-drained fertile loam soil.",
        climate: "Warm climate with good sunlight.",
        nutrition: "Requires nitrogen, phosphorus and potassium, especially nitrogen.",
        management: "Proper spacing, weed control and timely irrigation improve yield."
    },
    chickpea: {
        name: "Chickpea (Gram)",
        soil: "Well-drained loam to clay-loam soil; avoid waterlogged fields.",
        climate: "Cool, relatively dry growing conditions are generally suitable.",
        nutrition: "Use balanced nutrition; avoid excessive nitrogen and consider phosphorus based on soil testing.",
        management: "Use healthy seed, manage weeds early and monitor pod borer and wilt."
    },
    pigeonpea: {
        name: "Pigeon Pea (Tur)",
        soil: "Well-drained loam or sandy-loam soil; tolerates a range of soil types.",
        climate: "Warm conditions and a moderate growing-season water supply.",
        nutrition: "Support with phosphorus and other nutrients according to soil testing; avoid excess nitrogen.",
        management: "Provide suitable spacing, control weeds during early growth and monitor pod borer and wilt."
    },
    greenGram: {
        name: "Green Gram (Moong)",
        soil: "Well-drained sandy-loam to loam soil.",
        climate: "Warm conditions; prolonged waterlogging and heavy rain can damage the crop.",
        nutrition: "Use healthy inoculated seed where recommended and apply nutrients based on soil testing.",
        management: "Ensure good drainage, control weeds early and monitor yellow mosaic disease and whiteflies."
    },
    lentil: {
        name: "Lentil (Masoor)",
        soil: "Well-drained loam to clay-loam soil.",
        climate: "Cool, dry conditions during crop development and maturity.",
        nutrition: "Use balanced nutrition with phosphorus and other nutrients guided by soil testing.",
        management: "Avoid waterlogging, use clean seed and monitor rust, wilt and pod borer."
    },
    soybean: {
        name: "Soybean",
        soil: "Well-drained fertile loam soil with good organic matter.",
        climate: "Warm growing conditions with adequate moisture and no prolonged waterlogging.",
        nutrition: "Use appropriate seed inoculation where recommended and base fertiliser on soil testing.",
        management: "Sow at the recommended time, maintain plant population and monitor rust, girdle beetle and defoliators."
    },
    groundnut: {
        name: "Groundnut",
        soil: "Loose, well-drained sandy-loam soil that allows good peg penetration.",
        climate: "Warm conditions with adequate moisture, especially during flowering and pod formation.",
        nutrition: "Calcium is important for pod development; apply gypsum and other nutrients according to local recommendations.",
        management: "Maintain a friable soil surface, avoid waterlogging and monitor leaf spots and soil pests."
    },
    mustard: {
        name: "Mustard",
        soil: "Well-drained loam to sandy-loam soil.",
        climate: "Cool, dry weather is generally suitable for flowering and seed development.",
        nutrition: "Requires balanced NPK and sulphur; use soil-test-based fertiliser recommendations.",
        management: "Maintain timely sowing, control weeds early and monitor aphids and Alternaria blight."
    },
    cotton: {
        name: "Cotton",
        soil: "Deep, well-drained black or other suitable loamy soils.",
        climate: "Warm, frost-free growing season with adequate sunlight.",
        nutrition: "Needs balanced nitrogen, phosphorus and potassium; avoid excessive nitrogen and follow soil testing.",
        management: "Use locally recommended varieties, monitor sucking pests and bollworms, and follow integrated pest management."
    },
    sugarcane: {
        name: "Sugarcane",
        soil: "Deep, fertile, well-drained loam to clay-loam soil.",
        climate: "Warm, sunny conditions with a long growing season and adequate water.",
        nutrition: "Requires substantial nutrients, particularly nitrogen and potassium, applied in locally recommended splits.",
        management: "Use healthy setts, earth up as recommended, manage weeds and monitor borers and red rot."
    },
    jute: {
        name: "Jute",
        soil: "Fertile alluvial loam or clay-loam soil with good drainage.",
        climate: "Warm, humid conditions with well-distributed rainfall.",
        nutrition: "Apply balanced nutrients based on soil testing and local recommendations.",
        management: "Maintain suitable plant spacing, thin crowded seedlings, control weeds and harvest at the recommended stage for fibre quality."
    },
    onion: {
        name: "Onion",
        soil: "Loose, fertile, well-drained sandy-loam soil.",
        climate: "Mild conditions during vegetative growth and relatively dry weather during bulb maturity.",
        nutrition: "Requires balanced nutrition; avoid excessive late nitrogen and follow soil-test-based sulphur recommendations.",
        management: "Maintain even moisture, avoid waterlogging and monitor thrips, purple blotch and basal rot."
    },
    chilli: {
        name: "Chilli",
        soil: "Well-drained fertile loam or sandy-loam soil rich in organic matter.",
        climate: "Warm conditions with moderate moisture and good sunlight.",
        nutrition: "Use balanced NPK and organic matter; adjust fertiliser to soil tests and crop stage.",
        management: "Avoid waterlogging, use healthy seedlings and monitor thrips, mites, fruit borers and leaf curl."
    },
    brinjal: {
        name: "Brinjal (Eggplant)",
        soil: "Well-drained fertile loam soil rich in organic matter.",
        climate: "Warm conditions with a relatively long frost-free growing period.",
        nutrition: "Requires balanced nutrition with adequate potassium during fruiting.",
        management: "Stake plants if needed, remove infested shoots and fruits, and monitor shoot and fruit borer."
    },
    okra: {
        name: "Okra (Lady's Finger)",
        soil: "Well-drained loam or sandy-loam soil.",
        climate: "Warm conditions; the crop is sensitive to frost.",
        nutrition: "Apply balanced nutrients based on soil testing; avoid excessive nitrogen that encourages leafy growth.",
        management: "Maintain spacing, harvest tender pods regularly and monitor yellow vein mosaic disease and fruit borers."
    },
    cauliflower: {
        name: "Cauliflower",
        soil: "Fertile, well-drained loam soil with good moisture-holding capacity.",
        climate: "Cool conditions; choose varieties suited to the local season and temperature.",
        nutrition: "Needs balanced nutrition and adequate boron and molybdenum where soil deficiency is identified.",
        management: "Maintain even moisture, avoid heat stress during curd formation and monitor diamondback moth and black rot."
    },
    cabbage: {
        name: "Cabbage",
        soil: "Fertile, well-drained loam soil rich in organic matter.",
        climate: "Cool, mild conditions are best for head formation.",
        nutrition: "Requires balanced NPK and adequate boron where deficiency occurs.",
        management: "Maintain consistent soil moisture, avoid overcrowding and monitor diamondback moth, aphids and black rot."
    },
    cucumber: {
        name: "Cucumber",
        soil: "Well-drained sandy-loam soil rich in organic matter.",
        climate: "Warm conditions with good sunlight and protection from frost.",
        nutrition: "Use balanced nutrition with adequate potassium during fruit development.",
        management: "Provide support for climbing types, maintain even moisture and monitor downy mildew, powdery mildew and fruit flies."
    },
    banana: {
        name: "Banana",
        soil: "Deep, fertile, well-drained loam soil with good organic matter.",
        climate: "Warm, humid tropical conditions with protection from strong winds.",
        nutrition: "Requires regular, balanced nutrition, especially potassium; base rates on soil and plant condition.",
        management: "Maintain drainage, remove unwanted suckers, support heavy bunches and monitor wilt and leaf diseases."
    },
    mango: {
        name: "Mango",
        soil: "Deep, well-drained loam soil; avoid sites with prolonged waterlogging.",
        climate: "Tropical and subtropical conditions with a relatively dry period that supports flowering.",
        nutrition: "Apply organic matter and balanced fertiliser according to tree age, soil testing and local recommendations.",
        management: "Prune carefully, maintain orchard sanitation and monitor mango hopper, fruit fly and powdery mildew."
    },
    turmeric: {
        name: "Turmeric",
        soil: "Loose, fertile, well-drained loam rich in organic matter.",
        climate: "Warm, humid conditions with adequate rainfall or irrigation.",
        nutrition: "Requires organic matter and balanced nutrients; adjust fertiliser to soil testing and local guidance.",
        management: "Use healthy rhizomes, mulch where suitable, maintain drainage and monitor rhizome rot and leaf spot."
    },
    sorghum: {
        name: "Sorghum (Jowar)",
        soil: "Well-drained loam to clay-loam soils; suited to semi-arid regions.",
        climate: "Warm conditions; many varieties tolerate drought and heat.",
        nutrition: "Soil-test-based NPK; split nitrogen as locally recommended.",
        management: "Sow adapted varieties with suitable seasonal moisture, weed early and monitor shoot fly and grain mould."
    },
    pearlMillet: {
        name: "Pearl Millet (Bajra)",
        soil: "Light to medium, well-drained soils; tolerates low fertility.",
        climate: "Hot, dry climate with low to moderate rainfall; highly drought tolerant.",
        nutrition: "Balanced, modest fertiliser based on soil testing; nitrogen and phosphorus support establishment.",
        management: "Use adapted varieties, maintain spacing and monitor downy mildew and ergot."
    },
    fingerMillet: {
        name: "Finger Millet (Ragi)",
        soil: "Well-drained red, lateritic or loamy soils; tolerates relatively poor soils.",
        climate: "Warm conditions with moderate rainfall; suitable for rainfed uplands.",
        nutrition: "Balanced NPK and organic matter according to soil tests.",
        management: "Use healthy seedlings or recommended direct sowing, weed early and harvest mature earheads."
    },
    foxtailMillet: {
        name: "Foxtail Millet",
        soil: "Well-drained sandy-loam to loam soils, including uplands.",
        climate: "Warm, relatively dry conditions; suited to short rainfed seasons.",
        nutrition: "Soil-test-based nutrition, with early nitrogen and phosphorus as needed.",
        management: "Sow at the local window, maintain a uniform stand and control weeds early."
    },
    littleMillet: {
        name: "Little Millet",
        soil: "Well-drained upland soils, including shallow red and gravelly soils.",
        climate: "Warm conditions; performs in rainfed areas and tolerates dry spells.",
        nutrition: "Organic matter and balanced nutrients guided by soil testing.",
        management: "Use clean seed, sow on time, weed early and harvest mature panicles promptly."
    },
    kodoMillet: {
        name: "Kodo Millet",
        soil: "Well-drained light to medium upland soils.",
        climate: "Warm climate with seasonal rainfall; suited to rainfed production.",
        nutrition: "Modest soil-test-based NPK and organic matter where available.",
        management: "Prepare a fine seedbed, establish an even stand and monitor grain smut."
    },
    barnyardMillet: {
        name: "Barnyard Millet",
        soil: "Well-drained loam to sandy-loam soils; grown in upland and hill regions.",
        climate: "Warm to mild conditions; short duration and suitable for rainfed seasons.",
        nutrition: "Balanced nutrients based on soil testing and local recommendations.",
        management: "Sow at recommended depth and spacing, weed early and harvest at maturity."
    },
    prosoMillet: {
        name: "Proso Millet",
        soil: "Well-drained sandy-loam or loam soils; avoid prolonged waterlogging.",
        climate: "Warm conditions and short growing seasons; tolerates limited moisture.",
        nutrition: "Modest nitrogen and adequate phosphorus guided by soil tests.",
        management: "Use locally adapted varieties, control weeds early and harvest before grain shattering."
    },
    blackGram: {
        name: "Black Gram (Urad)",
        soil: "Well-drained loam to clay-loam soils; avoid standing water.",
        climate: "Warm, humid conditions; suitable for kharif and selected rice-fallow seasons.",
        nutrition: "Phosphorus and other nutrients based on soil testing; avoid excess nitrogen.",
        management: "Ensure drainage, use clean seed and monitor yellow mosaic virus, whiteflies and pod borers."
    },
    cowpea: {
        name: "Cowpea (Lobia)",
        soil: "Well-drained sandy-loam to loam soils; tolerates moderately poor soils.",
        climate: "Warm tropical conditions; tolerates heat and some drought.",
        nutrition: "Balanced nutrients based on soil tests; avoid excessive nitrogen.",
        management: "Choose grain, vegetable or fodder types, weed early and monitor aphids and pod borers."
    },
    horseGram: {
        name: "Horse Gram (Kulthi)",
        soil: "Well-drained light to medium soils, including red and gravelly uplands.",
        climate: "Warm, dry conditions; suited to rainfed and drought-prone areas.",
        nutrition: "Modest fertiliser; apply phosphorus and other nutrients according to soil tests.",
        management: "Sow with suitable seasonal moisture, maintain drainage and harvest mature dry pods."
    },
    mothBean: {
        name: "Moth Bean (Matki)",
        soil: "Sandy and sandy-loam soils of arid and semi-arid regions.",
        climate: "Hot, dry climate; highly adapted to low rainfall.",
        nutrition: "Modest soil-test-based nutrients; avoid excess nitrogen.",
        management: "Use locally adapted seed, establish an even stand and monitor weeds and pod pests."
    },
    fieldPea: {
        name: "Field Pea",
        soil: "Well-drained loam to clay-loam soils with adequate moisture.",
        climate: "Cool, dry rabi-season conditions are generally suitable.",
        nutrition: "Phosphorus and other nutrients based on soil testing; avoid unnecessary nitrogen.",
        management: "Sow in the local rabi window and monitor powdery mildew and pod borers."
    },
    sesame: {
        name: "Sesame (Til)",
        soil: "Well-drained sandy-loam to loam soils; sensitive to waterlogging.",
        climate: "Warm conditions with moderate rainfall and dry weather at maturity.",
        nutrition: "Balanced fertiliser based on soil testing; sulphur where deficient.",
        management: "Sow on time, avoid excess irrigation, thin to spacing and monitor phyllody and leaf webber."
    },
    sunflower: {
        name: "Sunflower",
        soil: "Well-drained loam to clay-loam soils; avoid prolonged waterlogging.",
        climate: "Warm, sunny conditions; suitable varieties allow several Indian seasons.",
        nutrition: "Balanced NPK and boron only where deficiency is confirmed.",
        management: "Maintain spacing, protect pollinators and monitor head rot and capitulum pests."
    },
    safflower: {
        name: "Safflower (Kusum)",
        soil: "Deep, well-drained black or medium-textured soils.",
        climate: "Cool rabi conditions; relatively drought tolerant after establishment.",
        nutrition: "Phosphorus and balanced nutrients based on soil tests.",
        management: "Sow on time, maintain plant stand and monitor aphids and Alternaria leaf spot."
    },
    castor: {
        name: "Castor",
        soil: "Well-drained sandy-loam to black soils; avoid waterlogging.",
        climate: "Warm, frost-free season; tolerates dry spells after establishment.",
        nutrition: "Balanced nutrients based on soil testing, with split nitrogen where recommended.",
        management: "Use suitable varieties, maintain spacing and monitor capsule borer, semilooper and wilt."
    },
    linseed: {
        name: "Linseed (Flaxseed)",
        soil: "Well-drained loam to clay-loam soils with good tilth.",
        climate: "Cool, dry rabi weather suits flowering and seed development.",
        nutrition: "Balanced fertiliser based on soil testing; consider phosphorus and sulphur if deficient.",
        management: "Sow at the recommended time, avoid excess irrigation and monitor powdery mildew and wilt."
    },
    niger: {
        name: "Niger (Ramtil)",
        soil: "Well-drained light soils, including red and gravelly uplands.",
        climate: "Warm rainfed conditions; suited to marginal and hilly areas.",
        nutrition: "Modest soil-test-based fertiliser and organic matter where available.",
        management: "Sow with suitable rains, control weeds early and harvest mature seed heads."
    },
    garlic: {
        name: "Garlic",
        soil: "Loose, fertile, well-drained loam or sandy-loam soil rich in organic matter.",
        climate: "Mild, cool conditions during vegetative growth; avoid excessive heat during bulb development.",
        nutrition: "Balanced nutrition; split nitrogen and apply sulphur according to soil-test guidance.",
        management: "Plant healthy cloves, maintain even moisture, avoid waterlogging and cure bulbs after harvest."
    },
    gardenPea: {
        name: "Garden Pea",
        soil: "Well-drained fertile loam rich in organic matter.",
        climate: "Cool weather; heat during flowering can reduce pod set.",
        nutrition: "Balanced nutrition with phosphorus and potassium; avoid excess nitrogen.",
        management: "Support climbing varieties, harvest pods regularly and monitor powdery mildew and pod borers."
    },
    radish: {
        name: "Radish",
        soil: "Loose, stone-free, well-drained sandy-loam soil.",
        climate: "Cool to mild conditions; heat can cause pithiness and bolting.",
        nutrition: "Mature compost and balanced nutrients; avoid excessive nitrogen.",
        management: "Sow directly, thin seedlings, keep moisture even and harvest at suitable size."
    },
    carrot: {
        name: "Carrot",
        soil: "Deep, loose, stone-free sandy-loam soil with good drainage.",
        climate: "Cool conditions favour colour and root quality; choose locally suited varieties.",
        nutrition: "Mature compost and balanced nutrients; avoid fresh manure and excess nitrogen.",
        management: "Direct sow, thin carefully, maintain even moisture and weed without damaging roots."
    },
    bottleGourd: {
        name: "Bottle Gourd (Lauki)",
        soil: "Fertile, well-drained sandy-loam to loam soil with organic matter.",
        climate: "Warm, frost-free conditions with adequate moisture.",
        nutrition: "Balanced NPK and organic matter; potassium supports fruiting.",
        management: "Use a sturdy trellis where suitable, irrigate evenly and harvest tender fruits frequently."
    },
    bitterGourd: {
        name: "Bitter Gourd (Karela)",
        soil: "Well-drained fertile loam or sandy-loam soil rich in organic matter.",
        climate: "Warm, humid conditions; sensitive to frost.",
        nutrition: "Balanced nutrients with adequate potassium during fruiting.",
        management: "Train vines on a trellis, harvest tender fruits and monitor fruit fly and mildews."
    },
    ridgeGourd: {
        name: "Ridge Gourd (Turai)",
        soil: "Well-drained fertile loam or sandy-loam soil with organic matter.",
        climate: "Warm conditions with adequate sunlight and moisture.",
        nutrition: "Balanced nutrition and well-decomposed organic matter; adjust potassium to soil needs.",
        management: "Provide trellising, maintain regular moisture and harvest young fruits."
    },
    spongeGourd: {
        name: "Sponge Gourd (Gilki)",
        soil: "Fertile, well-drained loam or sandy-loam soil.",
        climate: "Warm, frost-free weather with adequate water during fruiting.",
        nutrition: "Balanced NPK and organic matter according to soil testing.",
        management: "Train vines on support, maintain drainage and harvest tender fruits regularly."
    },
    pumpkin: {
        name: "Pumpkin",
        soil: "Well-drained fertile loam to sandy-loam soil with organic matter.",
        climate: "Warm growing season with adequate moisture; protect from frost.",
        nutrition: "Balanced nutrition with adequate potassium; avoid excessive nitrogen.",
        management: "Allow vine space, support pollinators, monitor fruit fly and powdery mildew and harvest mature fruits."
    },
    drumstick: {
        name: "Drumstick (Moringa)",
        soil: "Well-drained sandy-loam to loam soil; tolerates relatively poor soils.",
        climate: "Tropical and subtropical warmth; established trees tolerate dry periods.",
        nutrition: "Apply farmyard manure and balanced nutrients according to tree age and soil condition.",
        management: "Prune for accessible branching, maintain drainage and harvest pods while tender."
    },
    sweetPotato: {
        name: "Sweet Potato",
        soil: "Loose, well-drained sandy-loam soil that allows root enlargement.",
        climate: "Warm, frost-free conditions with moderate moisture.",
        nutrition: "Balanced nutrition; avoid excess nitrogen that favours vines over storage roots.",
        management: "Plant healthy vine cuttings, earth up where appropriate, control weevils and harvest carefully."
    },
    colocasia: {
        name: "Colocasia (Arbi)",
        soil: "Moisture-retentive fertile loam with good drainage.",
        climate: "Warm, humid climate with reliable moisture.",
        nutrition: "Organic matter and balanced nutrients based on soil testing.",
        management: "Maintain moisture without stagnant water, earth up as needed and harvest mature corms."
    },
    yam: {
        name: "Yam (Dioscorea)",
        soil: "Deep, fertile, well-drained loam rich in organic matter.",
        climate: "Warm, humid tropical conditions with a long growing season.",
        nutrition: "Incorporate compost or farmyard manure and apply balanced nutrients based on soil tests.",
        management: "Provide strong staking or trellising, mulch where suitable and harvest tubers carefully."
    },
    papaya: {
        name: "Papaya",
        soil: "Deep, fertile, well-drained sandy-loam soil; sensitive to waterlogging.",
        climate: "Warm tropical and subtropical climate without frost.",
        nutrition: "Regular balanced nutrition, particularly potassium, based on soil and plant age.",
        management: "Use healthy seedlings, ensure drainage and monitor ringspot virus and mealybugs."
    },
    guava: {
        name: "Guava",
        soil: "Well-drained loam to clay-loam soils; tolerates varied conditions.",
        climate: "Tropical and subtropical climate; established trees tolerate some drought.",
        nutrition: "Organic manure and balanced fertiliser according to tree age and soil tests.",
        management: "Prune for canopy management, maintain orchard sanitation and monitor fruit fly and wilt."
    },
    pomegranate: {
        name: "Pomegranate",
        soil: "Well-drained sandy-loam to loam soil; avoid prolonged waterlogging.",
        climate: "Semi-arid and subtropical conditions; dry weather can support fruit quality.",
        nutrition: "Organic matter and balanced nutrients based on soil testing and tree age.",
        management: "Manage irrigation carefully, prune for an open canopy and monitor bacterial blight and fruit cracking."
    },
    grapes: {
        name: "Grapes",
        soil: "Deep, well-drained loam to sandy-loam soils; avoid saline or waterlogged sites.",
        climate: "Sunny, relatively dry conditions during ripening; choose region-appropriate varieties.",
        nutrition: "Balanced nutrition based on soil tests; adjust potassium and micronutrients to vine stage.",
        management: "Train and prune vines, maintain canopy airflow and monitor mildews and berry cracking."
    },
    litchi: {
        name: "Litchi",
        soil: "Deep, fertile, well-drained loam with adequate moisture retention.",
        climate: "Warm humid subtropical conditions; protect fruit from hot dry winds.",
        nutrition: "Organic manure and balanced nutrients according to tree age and soil testing.",
        management: "Maintain moisture during fruit development, protect young trees from wind and monitor litchi mite."
    },
    jackfruit: {
        name: "Jackfruit",
        soil: "Deep, well-drained loam or lateritic soil; established trees tolerate varied soils.",
        climate: "Humid tropical conditions with good rainfall.",
        nutrition: "Apply compost or farmyard manure and balanced nutrients according to tree age.",
        management: "Allow canopy space, maintain orchard sanitation and harvest at correct maturity."
    },
    pineapple: {
        name: "Pineapple",
        soil: "Well-drained acidic sandy-loam soil rich in organic matter.",
        climate: "Warm humid tropical conditions; tolerates short dry periods once established.",
        nutrition: "Balanced nutrition with potassium and micronutrients guided by soil testing.",
        management: "Use healthy planting material, mulch where appropriate and monitor mealybugs and heart rot."
    },
    watermelon: {
        name: "Watermelon",
        soil: "Loose, well-drained sandy-loam soil with organic matter.",
        climate: "Warm, sunny and relatively dry conditions during fruit maturation.",
        nutrition: "Balanced nutrition with adequate potassium; avoid excess nitrogen during fruiting.",
        management: "Allow vine space, maintain even moisture and monitor fruit fly and wilt."
    },
    muskmelon: {
        name: "Muskmelon",
        soil: "Well-drained sandy-loam soil with good tilth and organic matter.",
        climate: "Warm, dry weather with low humidity during ripening.",
        nutrition: "Balanced nutrients, with potassium important for fruit quality.",
        management: "Use adapted varieties, avoid waterlogging and monitor fruit fly and powdery mildew."
    },
    ginger: {
        name: "Ginger",
        soil: "Loose, fertile, well-drained loam rich in organic matter.",
        climate: "Warm, humid conditions with partial shade and well-distributed rainfall.",
        nutrition: "Well-rotted organic manure and balanced nutrients based on soil testing.",
        management: "Plant healthy rhizomes, mulch, ensure drainage and monitor soft rot and rhizome scale."
    },
    coriander: {
        name: "Coriander (Dhania)",
        soil: "Well-drained loam to sandy-loam soil with good tilth.",
        climate: "Cool, dry rabi conditions; excessive heat can cause early bolting.",
        nutrition: "Balanced nutrition based on soil tests; avoid excessive nitrogen for seed production.",
        management: "Sow at recommended depth, maintain establishment moisture and monitor aphids and powdery mildew."
    },
    cumin: {
        name: "Cumin (Jeera)",
        soil: "Well-drained sandy-loam to loam soil; sensitive to waterlogging.",
        climate: "Cool, dry winter conditions with low humidity are preferred.",
        nutrition: "Apply nutrients according to soil tests; avoid excess nitrogen and irrigation.",
        management: "Use clean seed, ensure drainage and monitor wilt, blight and aphids."
    },
    fenugreek: {
        name: "Fenugreek (Methi)",
        soil: "Well-drained loam or sandy-loam soil with moderate fertility.",
        climate: "Cool, dry rabi weather; leafy types suit mild seasons.",
        nutrition: "Modest balanced nutrition and organic matter; avoid excessive nitrogen.",
        management: "Sow densely for leafy harvest or wider for seed, irrigate lightly and harvest at the right stage."
    },
    blackPepper: {
        name: "Black Pepper",
        soil: "Deep, fertile, well-drained soil rich in organic matter, often on humid tropical slopes.",
        climate: "Hot, humid tropical climate with high rainfall and partial shade.",
        nutrition: "Organic manures and balanced nutrients according to vine age and soil tests.",
        management: "Train vines on suitable standards, mulch, ensure drainage and monitor quick wilt and pollu beetle."
    },
    cardamom: {
        name: "Small Cardamom",
        soil: "Deep, humus-rich, well-drained forest loam with good moisture retention.",
        climate: "Cool, humid high-rainfall conditions under filtered shade in suitable hill regions.",
        nutrition: "Organic matter and balanced fertiliser according to soil tests and local guidance.",
        management: "Maintain shade and mulch, provide drainage, remove diseased clumps and monitor thrips and capsule rot."
    },
    coconut: {
        name: "Coconut",
        soil: "Deep, well-drained sandy-loam to lateritic soils with adequate moisture.",
        climate: "Humid tropical coastal and inland climates with warm temperatures.",
        nutrition: "Regular balanced nutrition, especially potassium, plus organic matter guided by soil tests.",
        management: "Mulch basins, ensure drainage, manage weeds and monitor rhinoceros beetle and red palm weevil."
    },
    tea: {
        name: "Tea",
        soil: "Deep, acidic, well-drained soil rich in organic matter, often on sloping terrain.",
        climate: "Humid climate with well-distributed rainfall and suitable cool-to-warm temperatures.",
        nutrition: "Carefully managed regular nutrition; monitor nitrogen, soil pH and other nutrients.",
        management: "Maintain shade and drainage, prune to a plucking table and monitor blister blight and tea mosquito bug."
    },
    coffee: {
        name: "Coffee",
        soil: "Deep, well-drained, slightly acidic loam rich in organic matter.",
        climate: "Moderate tropical conditions with shade and well-distributed rainfall; Arabica and Robusta suit different sites.",
        nutrition: "Balanced nutrients and organic matter based on soil tests, coffee type and bearing stage.",
        management: "Maintain suitable shade, prune stems, conserve soil moisture and monitor berry borer and leaf rust."
    }
};

const cropSelect = document.getElementById("cropSelect");
const cropInfo = document.getElementById("cropInfo");
const cropAskAi = document.getElementById("cropAskAi");
const cropAskBtn = document.getElementById("cropAskBtn");
const cropAskAnswer = document.getElementById("cropAskAnswer");

if (cropSelect) {
    // Build the Playbook dropdown from cropData so new crops appear automatically.
    const placeholderOption = cropSelect.querySelector('option[value=""]');
    cropSelect.replaceChildren();

    if (placeholderOption) {
        cropSelect.appendChild(placeholderOption);
    } else {
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select Crop";
        cropSelect.appendChild(placeholder);
    }

    Object.entries(cropData).forEach(([cropKey, crop]) => {
        const option = document.createElement("option");
        option.value = cropKey;
        option.textContent = crop.name;
        cropSelect.appendChild(option);
    });

    cropSelect.addEventListener("change", () => {

        const selectedCrop = cropSelect.value;

        if (!selectedCrop) {
            cropInfo.innerHTML = "Please select a crop to view guidance.";
            cropAskAi.style.display = "none";
            return;
        }

        const crop = cropData[selectedCrop];

        cropInfo.innerHTML = `
            <h3>${crop.name} Guidance</h3>
            <p><strong>Soil:</strong> ${crop.soil}</p>
            <p><strong>Climate:</strong> ${crop.climate}</p>
            <p><strong>Nutrition:</strong> ${crop.nutrition}</p>
            <p><strong>Management:</strong> ${crop.management}</p>
        `;

        cropAskAi.style.display = "block";
        cropAskAnswer.textContent = "";
    });
}

if (cropAskBtn) {

    cropAskBtn.addEventListener("click", async () => {

        const question = document.getElementById("cropAskInput").value.trim();
        const crop = cropData[cropSelect.value];

        if (!question || !crop) return;

        cropAskBtn.disabled = true;
        cropAskAnswer.textContent = "Thinking...";

        try {

            const { ok, data } = await apiJson("/api/expert/chat", {
                method: "POST",
                body: JSON.stringify({
                    message: `Regarding my ${crop.name} crop: ${question}`,
                    language: window.AgerCultI18n?.getLanguage() || "en-IN"
                })
            });

            if (!ok) {
                if (data.code === "NO_GEMINI_KEY") {
                    cropAskAnswer.innerHTML = `⚠️ Add your Gemini API key in <a href="#" id="cropAskSettingsLink">Settings</a> first.`;
                } else {
                    cropAskAnswer.textContent = data.message || "Something went wrong.";
                }
                return;
            }

            cropAskAnswer.textContent = data.reply;

        } catch (err) {
            console.error(err);
            cropAskAnswer.textContent = "Something went wrong.";
        } finally {
            cropAskBtn.disabled = false;
        }
    });
}

document.addEventListener("click", (e) => {
    if (e.target.id === "cropAskSettingsLink") {
        e.preventDefault();
        goToPage("settingsPage");
        if (typeof loadSettingsForm === "function") loadSettingsForm();
    }
});
