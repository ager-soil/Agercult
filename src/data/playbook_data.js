// AgerCult crop playbook data
// Crop records are kept separate from playbook UI logic for easier
// migration to database-backed records after the initial release.
// Initial release target: 100 crops.

export const PLAYBOOK = {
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
,
    barley: {
        name: "Barley",
        soil: "Well-drained loam or sandy-loam soil; tolerates moderately saline conditions better than many cereals.",
        climate: "Cool, relatively dry conditions during growth and grain filling.",
        nutrition: "Apply nitrogen, phosphorus and potassium according to soil testing; avoid excessive late nitrogen.",
        management: "Use locally adapted seed, sow at the recommended time, manage weeds early and monitor rusts and foliar diseases."
    },
    oats: {
        name: "Oats",
        soil: "Fertile, well-drained loam to clay-loam soil.",
        climate: "Cool-season conditions with adequate moisture and mild weather during grain development.",
        nutrition: "Use balanced NPK based on soil testing; nitrogen needs vary between grain and fodder crops.",
        management: "Choose grain or fodder varieties, maintain a uniform stand and monitor rust and aphids."
    },
    rajma: {
        name: "Kidney Bean (Rajma)",
        soil: "Well-drained fertile loam with good organic matter; avoid waterlogging.",
        climate: "Mild conditions; high temperatures during flowering can reduce pod set.",
        nutrition: "Use soil-test-based phosphorus and potassium; avoid excessive nitrogen and inoculate seed where locally recommended.",
        management: "Use disease-free seed, provide suitable support for climbing types and monitor anthracnose and pod borers."
    },
    frenchBean: {
        name: "French Bean",
        soil: "Loose, fertile, well-drained loam or sandy-loam soil.",
        climate: "Mild, frost-free weather; extreme heat can reduce flowering and pod quality.",
        nutrition: "Apply balanced nutrients based on soil testing; avoid excessive nitrogen.",
        management: "Maintain even moisture, support climbing varieties and harvest green pods while tender."
    },
    clusterBean: {
        name: "Cluster Bean (Guar)",
        soil: "Well-drained sandy-loam to loam soil; tolerates low fertility and dry conditions.",
        climate: "Hot, semi-arid climate with limited to moderate rainfall.",
        nutrition: "Use modest soil-test-based fertiliser; avoid excess nitrogen and consider phosphorus where deficient.",
        management: "Sow with suitable seasonal moisture, control weeds early and harvest tender pods or mature seed as intended."
    },
    broadBean: {
        name: "Broad Bean (Fava Bean)",
        soil: "Moisture-retentive but well-drained loam soil.",
        climate: "Cool-season conditions; flowering and pod set are sensitive to high temperatures.",
        nutrition: "Apply phosphorus, potassium and other nutrients according to soil testing; avoid unnecessary nitrogen.",
        management: "Provide support for tall types, maintain even moisture and monitor chocolate spot and aphids."
    },
    beetroot: {
        name: "Beetroot",
        soil: "Deep, loose, stone-free, well-drained sandy-loam soil.",
        climate: "Cool to mild conditions produce good root quality; hot weather can reduce quality.",
        nutrition: "Use balanced nutrition based on soil testing; avoid excessive nitrogen and ensure adequate boron only where deficient.",
        management: "Thin seedlings to suitable spacing, maintain even moisture and harvest roots before they become woody."
    },
    turnip: {
        name: "Turnip",
        soil: "Loose, fertile, well-drained loam or sandy-loam soil.",
        climate: "Cool-season conditions; warm weather can make roots woody or strongly flavoured.",
        nutrition: "Apply balanced nutrients based on soil tests; avoid excessive nitrogen.",
        management: "Sow at the correct seasonal window, thin plants and keep soil evenly moist for tender roots."
    },
    spinach: {
        name: "Spinach",
        soil: "Fertile, moisture-retentive but well-drained loam rich in organic matter.",
        climate: "Cool, mild conditions; heat and long days can encourage early bolting.",
        nutrition: "Needs steady nitrogen and balanced nutrients based on soil testing; avoid over-fertilising leafy crops.",
        management: "Sow in succession, maintain even moisture and harvest outer leaves or whole plants before bolting."
    },
    amaranth: {
        name: "Amaranth (Leaf Amaranth)",
        soil: "Well-drained fertile loam or sandy-loam soil with organic matter.",
        climate: "Warm tropical conditions; tolerates heat better than many leafy vegetables.",
        nutrition: "Apply moderate nitrogen and balanced nutrients based on soil testing; avoid excessive nitrogen.",
        management: "Sow shallowly, thin or transplant at suitable spacing and harvest tender leaves regularly."
    },
    lettuce: {
        name: "Lettuce",
        soil: "Loose, fertile, well-drained soil with good organic matter and moisture retention.",
        climate: "Cool conditions are best; heat can cause bitterness and bolting.",
        nutrition: "Use balanced nutrition with adequate nitrogen based on soil testing; avoid excessive salts.",
        management: "Maintain consistent moisture, provide suitable spacing and harvest leaves or heads before bolting."
    },
    capsicum: {
        name: "Capsicum (Bell Pepper)",
        soil: "Well-drained fertile loam rich in organic matter.",
        climate: "Mild, frost-free conditions; extreme heat can reduce fruit set.",
        nutrition: "Requires balanced NPK with adequate calcium and potassium; base applications on soil tests.",
        management: "Use healthy seedlings, stake plants if needed, maintain even moisture and monitor thrips, mites and fruit rots."
    },
    celery: {
        name: "Celery",
        soil: "Deep, fertile, moisture-retentive soil with good drainage and abundant organic matter.",
        climate: "Cool, mild conditions; heat and moisture stress reduce stalk quality.",
        nutrition: "Requires steady balanced nutrition, particularly nitrogen and potassium, guided by soil testing.",
        management: "Transplant carefully, maintain consistent moisture and monitor leaf blights and aphids."
    },
    broccoli: {
        name: "Broccoli",
        soil: "Fertile, well-drained loam with good organic matter.",
        climate: "Cool, mild weather supports compact head formation; heat can cause loose heads.",
        nutrition: "Needs balanced NPK and adequate boron where deficiency is confirmed.",
        management: "Use season-appropriate varieties, maintain even moisture and monitor caterpillars and downy mildew."
    },
    apple: {
        name: "Apple",
        soil: "Deep, well-drained loam with good organic matter; avoid waterlogged sites.",
        climate: "Temperate conditions; cultivar chilling requirements and local altitude are important.",
        nutrition: "Apply balanced nutrients according to soil and leaf analysis, tree age and crop load.",
        management: "Select locally suitable cultivars and pollinisers, prune annually and monitor apple scab, borers and fruit pests."
    },
    pear: {
        name: "Pear",
        soil: "Deep, fertile, well-drained loam soil.",
        climate: "Temperate to subtropical conditions depending on cultivar; chilling needs vary.",
        nutrition: "Use soil- and leaf-test-based fertiliser, with balanced nitrogen and potassium.",
        management: "Choose adapted cultivars, ensure pollination where required, prune for light and monitor pear psylla and fruit diseases."
    },
    peach: {
        name: "Peach",
        soil: "Well-drained sandy-loam to loam soil; sensitive to waterlogging.",
        climate: "Temperate or suitable subtropical conditions depending on cultivar and chilling requirement.",
        nutrition: "Apply balanced nutrients based on soil testing and tree age; avoid excess nitrogen.",
        management: "Prune annually, thin fruit where needed and monitor leaf curl, borers and fruit fly."
    },
    plum: {
        name: "Plum",
        soil: "Well-drained loam with good organic matter.",
        climate: "Temperate to subtropical conditions depending on species and cultivar.",
        nutrition: "Use soil-test-based balanced fertiliser; adjust nitrogen to tree growth and fruit load.",
        management: "Select suitable polliniser combinations where needed, prune for an open canopy and monitor fruit rot and borers."
    },
    ber: {
        name: "Indian Jujube (Ber)",
        soil: "Adaptable to a range of well-drained soils, including light and semi-arid soils.",
        climate: "Hot, dry and semi-arid conditions; relatively drought tolerant once established.",
        nutrition: "Apply organic manure and balanced fertiliser according to soil testing and tree age.",
        management: "Prune to maintain productive shoots, regulate irrigation and monitor fruit fly and powdery mildew."
    },
    aonla: {
        name: "Indian Gooseberry (Aonla)",
        soil: "Well-drained loam to light soils; tolerates some marginal soil conditions.",
        climate: "Subtropical climate with warm summers and a distinct seasonal cycle.",
        nutrition: "Apply organic matter and balanced nutrients based on soil tests and tree age.",
        management: "Maintain orchard sanitation, prune carefully and monitor fruit rot and bark-eating caterpillars."
    },
    sapota: {
        name: "Sapota (Chikoo)",
        soil: "Deep, well-drained sandy-loam to loam soil.",
        climate: "Warm tropical conditions; protect young trees from cold and strong winds.",
        nutrition: "Use regular organic matter and balanced fertiliser based on soil testing and tree age.",
        management: "Maintain drainage, prune lightly, harvest mature fruits carefully and monitor fruit flies and scale insects."
    },
    cashew: {
        name: "Cashew",
        soil: "Well-drained sandy-loam, lateritic or red soils; avoid waterlogging.",
        climate: "Warm tropical conditions with a distinct dry period during flowering and nut development.",
        nutrition: "Apply organic manure and balanced nutrients according to soil testing and tree age.",
        management: "Maintain orchard sanitation, prune dead branches and monitor tea mosquito bug and stem-and-root borers."
    },
    rubber: {
        name: "Natural Rubber",
        soil: "Deep, well-drained loam or clay-loam soil with good depth for root development.",
        climate: "Hot, humid tropical climate with well-distributed rainfall and no prolonged dry season.",
        nutrition: "Use balanced fertiliser based on soil testing, tree age and tapping status.",
        management: "Establish recommended clones, maintain weed control and drainage, and follow safe tapping practices."
    },
    cocoa: {
        name: "Cocoa",
        soil: "Deep, fertile, well-drained soil rich in organic matter.",
        climate: "Warm, humid tropical conditions with shade and regular moisture.",
        nutrition: "Apply organic matter and balanced nutrients based on soil testing and tree age.",
        management: "Maintain shade and drainage, prune for airflow and monitor black pod disease and cocoa pod borer."
    },
    arecanut: {
        name: "Arecanut",
        soil: "Deep, well-drained loam with good organic matter and moisture-holding capacity.",
        climate: "Warm, humid tropical climate with regular rainfall or irrigation.",
        nutrition: "Apply organic manure and balanced nutrients according to soil testing and palm age.",
        management: "Maintain drainage and suitable shade for young palms, mulch where appropriate and monitor fruit rot and spindle bug."
    },

    dwarfPetunia: {
        name: "Dwarf Petunia",
        soil: "Use a light, well-drained potting mix or porous substrate in containers; avoid waterlogged roots.",
        climate: "Best in mild to warm conditions with bright sunlight; protect from intense heat and prolonged heavy rain.",
        nutrition: "Feed moderately with balanced flowering-plant nutrition; avoid excess nitrogen that favours foliage over blooms.",
        management: "Choose compact dwarf cultivars, pinch young tips if needed, remove spent flowers and provide airflow."
    },
    aparajita: {
        name: "Aparajita (Butterfly Pea)",
        soil: "Grows in well-drained soil or an aerated container substrate; provide a trellis for its climbing stems.",
        climate: "Warm tropical conditions and good sunlight are preferred; protect young plants from waterlogging and cold.",
        nutrition: "Use modest balanced nutrition; avoid excessive nitrogen and maintain adequate phosphorus and potassium.",
        management: "Train vines on a support, prune to manage growth and monitor aphids, caterpillars and leaf spots."
    },
    nightQueen: {
        name: "Night Queen (Cestrum nocturnum)",
        soil: "Use fertile, well-drained soil or a moisture-retentive but aerated container mix.",
        climate: "Warm, frost-free conditions with bright light or partial sun; protect from cold and prolonged waterlogging.",
        nutrition: "Apply moderate balanced nutrition during active growth; avoid excess nitrogen that can reduce flowering.",
        management: "Grow as a shrub and prune after flowering. Its strong fragrance can be overwhelming; all plant parts are toxic if eaten."
    },
    tulip: {
        name: "Tulip",
        soil: "Use a loose, sharply drained growing medium; bulbs are highly susceptible to rot in waterlogged conditions.",
        climate: "Tulips need a suitable cool period for bulb development and flowering; choose varieties and pre-cooled bulbs suited to the local climate.",
        nutrition: "Use modest bulb-appropriate nutrition and avoid excessive nitrogen.",
        management: "Plant healthy bulbs at the recommended depth, provide bright light and excellent drainage, and allow foliage to yellow naturally after flowering."
    },
    jasmine: {
        name: "Jasmine (Jasminum spp.)",
        soil: "Use fertile, well-drained soil or an aerated container substrate with reliable drainage.",
        climate: "Most commonly grown jasmines prefer warm conditions and bright light; exact needs vary by species.",
        nutrition: "Use balanced nutrition during active growth and avoid excess nitrogen when encouraging flowering.",
        management: "Provide a trellis for climbing types, prune after flowering and monitor aphids, mites and scale insects."
    },
    lily: {
        name: "True Lily (Lilium spp.)",
        soil: "Use loose, well-drained soil or clean, aerated substrate; choose a deep container for the basal roots and bulb.",
        climate: "Asiatic and Oriental lilies generally prefer cool to mild growing conditions; cultivar and bulb type determine the best planting season.",
        nutrition: "Use balanced, crop-appropriate nutrition during active growth and monitor pH and electrical conductivity in soilless systems.",
        management: "Plant healthy Lilium bulbs, keep the root zone cool and well drained, support tall stems when needed and distinguish true lilies from daylilies and other plants called lily."
    },
    marigold: {
        name: "Marigold",
        soil: "Well-drained growing media; can be grown in soil or clean substrate-based soilless systems.",
        climate: "Warm conditions and good light support compact growth and flowering.",
        nutrition: "Use balanced nutrition; avoid excess nitrogen that can favour foliage over flowers.",
        management: "Pinch young plants where suitable, remove spent flowers and monitor aphids and leaf spots."
    },
    gerbera: {
        name: "Gerbera",
        soil: "A clean, porous, well-aerated substrate with excellent drainage is important for healthy roots.",
        climate: "Mild conditions, good light and airflow support flowering; protect plants from heat extremes.",
        nutrition: "Use a complete nutrient programme and monitor pH and EC when grown soilless.",
        management: "Keep the crown above the wet substrate surface, remove old leaves and maintain good hygiene."
    },
    rose: {
        name: "Rose",
        soil: "Can be grown in soil or in a well-aerated substrate with reliable drainage.",
        climate: "Good light and airflow support flowering; choose varieties suited to local heat and humidity.",
        nutrition: "Provide balanced nutrition and adjust feeding to vegetative growth and flowering.",
        management: "Prune appropriately, remove diseased material and scout regularly for mites, aphids and black spot."
    },
    pothos: {
        name: "Pothos",
        soil: "Adaptable ornamental foliage plant; grows in a suitable potting mix or supported water-based culture.",
        climate: "Warm indoor or shaded conditions with indirect light are generally suitable.",
        nutrition: "Use light, balanced feeding during active growth; avoid overfeeding.",
        management: "Allow the growing medium to drain, prune long vines and monitor mealybugs and scale."
    },
    snakePlant: {
        name: "Snake Plant",
        soil: "Use a very free-draining substrate; avoid media that remain wet for long periods.",
        climate: "Warm conditions and indirect light are suitable; protect from cold.",
        nutrition: "Feed sparingly with a balanced nutrient solution during active growth.",
        management: "Avoid overwatering, divide crowded clumps when needed and inspect for root rot."
    },
    monstera: {
        name: "Monstera",
        soil: "Use a chunky, aerated substrate that supports roots while retaining moderate moisture.",
        climate: "Warm, humid conditions with bright indirect light support foliage growth.",
        nutrition: "Apply balanced nutrition during active growth and reduce feeding in cooler periods.",
        management: "Provide climbing support, maintain airflow and monitor thrips, mites and scale."
    },
};
