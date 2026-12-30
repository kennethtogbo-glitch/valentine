# (name, [more lines], [(hook, source)])  W = World Bank 2024
W = "Source: World Bank, 2024"
C = {
"ETH": ("Ethiopia", ["Ethiopia is a huge home market that still imports or makes informally much of what it consumes.", "Businesses that produce locally, or process what Ethiopia already grows, are best placed to win."], [
 ("Ethiopia has 132 million people, the second-largest population in Africa.\nA huge home market for food, clothing, building materials and phones.", W),
 ("Ethiopia grew 8% in 2024, one of the fastest rates in Africa.\nFast growth means new demand for housing, transport and services.", W),
 ("80% of Ethiopia's goods exports are food: coffee, oilseeds and pulses.\nRoasting and packaging coffee in Ethiopia keeps the value at home.", W),
 ("Ethiopia built industrial parks for clothing and textile factories.\nA large workforce and cheap hydropower make it a manufacturing base.", ""),
 ("Ethiopians abroad sent home $7.1 billion in 2024.\nProperty, investment and transfer services for the diaspora are a big market.", W),
 ("Only 24% of Ethiopians live in cities, but cities are growing fast.\nAddis Ababa needs homes, transport, food distribution and retail.", W)]),
"MAR": ("Morocco", ["Morocco has built industries that export to Europe, and local suppliers have grown around them.", "Its ports and trade agreements make it one of the best export bases in Africa."], [
 ("Morocco makes cars for Europe, from parts to finished vehicles.\nHundreds of local suppliers have grown around those factories.", ""),
 ("Morocco is one of the world's biggest exporters of phosphate and fertiliser.\nMoroccan fertiliser feeds farms across Africa.", ""),
 ("Exports are 42% of Morocco's economy.\nWith trade deals with Europe, the US and Africa, a Moroccan factory can sell to all of them.", W),
 ("91% of Moroccans use the internet.\nOnline retail, digital services and call centres are already big industries.", W),
 ("Tanger Med is one of the biggest ports in Africa.\nIt connects Morocco to Europe in a few hours.", ""),
 ("Moroccans abroad sent home $12.5 billion in 2024.\nDiaspora investment and property are a growing market.", W)]),
"SEN": ("Senegal", ["Senegal is stable, growing and well connected to the rest of West Africa.", "New oil and gas projects are creating demand for local suppliers."], [
 ("Senegal started producing oil in 2024.\nEvery project needs local suppliers: transport, catering, maintenance and safety.", ""),
 ("Senegal grew 6% in 2024.\nDakar is becoming a hub for services, tech and finance in West Africa.", W),
 ("The port of Dakar serves Mali, which has no coastline.\nTrucking and logistics on the Dakar–Bamako corridor are big business.", ""),
 ("Senegal is one of West Africa's biggest fish exporters.\nProcessing, cold storage and packaging add value before export.", ""),
 ("76% of adults in Senegal have an account, many through mobile money.\nIt's easy to sell and get paid across the country.", "Source: World Bank (Global Findex), 2024"),
 ("Senegal uses the CFA franc, like 7 other WAEMU countries.\nSelling to Côte d'Ivoire, Mali or Benin means no currency risk.", "")]),
"TZA": ("Tanzania", ["Tanzania is large, young and connected to both East and Southern Africa.", "Its port and its natural resources create opportunities for local businesses."], [
 ("Tanzania has 69 million people, and 43% are under 15.\nA young, growing market for food, schools, clothing and phones.", W),
 ("Gold is Tanzania's biggest export.\nRefining and jewellery making could keep more of that value at home.", ""),
 ("Dar es Salaam port serves Zambia, Malawi, Rwanda, Burundi, Uganda and eastern DR Congo.\nWarehousing, trucking and clearing are big opportunities.", ""),
 ("Tanzania is in both the EAC and SADC.\nFrom one base, you can sell to East and Southern Africa.", ""),
 ("Zanzibar, Serengeti and Kilimanjaro bring tourists from all over the world.\nHotels, tours, food supply and transport grow with them.", ""),
 ("Banks in Tanzania lend the equivalent of only 16% of GDP.\nThat leaves room for fintechs, microfinance and invoice financing.", W)]),
"AGO": ("Angola", ["Angola is trying to grow beyond oil, and that creates room for new businesses.", "Farming, logistics and consumer goods are the sectors to watch."], [
 ("94% of Angola's exports are oil.\nNow it wants to grow farming, fishing and manufacturing.", W),
 ("Angola imports much of its food.\nWith rich land and good rain, farming for the home market is a big opportunity.", ""),
 ("The Lobito Corridor railway links Angola's coast to the copper mines of Zambia and DR Congo.\nLogistics along it is a growing business.", ""),
 ("44% of Angolans are under 15.\nEducation, food and consumer goods for young people will keep growing.", W),
 ("71% of Angolans live in cities.\nLuanda needs housing, retail, transport and services.", W),
 ("Banks in Angola lend the equivalent of just 7% of GDP.\nSMEs with clean records and confirmed orders will stand out.", W)]),
"RWA": ("Rwanda", ["Rwanda is small, but it has made itself one of the easiest places in Africa to do business.", "Many companies use it as a base for East and Central Africa."], [
 ("Rwanda grew 7% in 2024.\nSmall country, one of the fastest-growing economies in Africa.", W),
 ("Rwanda is one of the easiest places in Africa to register a business.\nCompanies use Kigali as a base for East and Central Africa.", ""),
 ("Kigali hosts major international conferences every year.\nEvents, hotels, catering and transport are growing industries.", ""),
 ("Rwandan coffee and tea are sold in premium markets around the world.\nBranding them in Rwanda adds value.", ""),
 ("Rwanda is a member of the EAC and COMESA.\nA Rwandan business can reach hundreds of millions of customers in the region.", ""),
 ("37% of Rwandans are under 15.\nTech, education and youth services are long-term opportunities.", W)]),
"DZA": ("Algeria", ["Algeria is a big, wealthy market that still imports much of what it consumes.", "The push to grow non-oil exports opens doors for local producers."], [
 ("93% of Algeria's exports are oil and gas.\nThe country wants more non-oil exports, from food to building materials.", W),
 ("Algeria has 47 million people and imports much of its food and consumer goods.\nProducing for that market locally is a big opportunity.", W),
 ("77% of Algerians use the internet.\nE-commerce and digital payments are still young, with lots of room to grow.", W),
 ("Only 35% of adults in Algeria have a bank account.\nPayment and fintech solutions have a huge untapped market.", "Source: World Bank (Global Findex), 2024"),
 ("Algeria supplies gas to Europe through pipelines under the Mediterranean.\nEnergy services and maintenance are business opportunities too.", ""),
 ("Algeria is Africa's largest country by area.\nTransport and logistics across it are a big business.", "")]),
"TUN": ("Tunisia", ["Tunisia is close to Europe and has a skilled workforce.", "It is a strong base for factories and services that sell to Europe and Africa."], [
 ("Exports are 50% of Tunisia's economy.\nIt makes car parts, electrical wiring and clothing for European companies.", W),
 ("Tunisia is one of the world's biggest olive oil exporters.\nBottling and branding it at home earns much more than selling it in bulk.", ""),
 ("76% of Tunisians use the internet.\nTunisia has a strong base of engineers and IT service companies.", W),
 ("Tunisia is a few hours from Europe by sea.\nMoving factories and services closer to Europe is a real opportunity.", ""),
 ("Tunisians abroad sent home $3.3 billion in 2024.\nDiaspora investment in businesses and property keeps growing.", W),
 ("Tunisia is a member of COMESA.\nIt's a bridge between North Africa and Eastern and Southern Africa.", "")]),
"UGA": ("Uganda", ["Uganda is young, fertile and at the centre of East Africa.", "Food processing and services for a young population are where the opportunities are."], [
 ("44% of Ugandans are under 15.\nUganda has one of the youngest populations in the world.", W),
 ("Uganda is one of Africa's biggest coffee exporters.\nRoasting and branding coffee in Uganda keeps the value at home.", ""),
 ("Uganda grew 6% in 2024.\nOil projects around Lake Albert are creating demand for local suppliers.", W),
 ("73% of adults in Uganda have an account, mostly mobile money.\nPayments work, even where the internet doesn't yet.", "Source: World Bank (Global Findex), 2024"),
 ("Many parts of Uganda have two harvests a year.\nFood processing for East Africa is a big opportunity.", ""),
 ("Uganda has no coastline, but sits at the centre of East Africa.\nIt trades with Kenya, Rwanda, South Sudan and DR Congo.", "")]),
"CMR": ("Cameroon", ["Cameroon is Central Africa's biggest economy and a gateway to its landlocked neighbours.", "It can grow almost anything, and processing is where the value is."], [
 ("Cameroon is the biggest economy in CEMAC.\nA business in Cameroon can sell to 5 neighbours with the same currency.", ""),
 ("Cameroon is called 'Africa in miniature': coast, forest, mountains and savannah.\nIt can grow almost everything.", ""),
 ("The port of Douala serves Chad and the Central African Republic.\nLogistics to the north is a big business.", ""),
 ("Cameroon is a major producer of cocoa, coffee and bananas.\nProcessing them locally adds value before export.", ""),
 ("41% of Cameroonians are under 15.\nEducation, food and fashion for young people will keep growing.", W),
 ("Banks in Cameroon lend the equivalent of 14% of GDP.\nSMEs need trade finance, not just loans.", "Source: World Bank, 2019")]),
"ZMB": ("Zambia", ["Zambia sits at the centre of Southern Africa and holds metals the world needs.", "Processing and logistics are its biggest opportunities."], [
 ("73% of Zambia's exports are metals, mostly copper.\nCables, wires and parts made in Zambia would earn far more.", W),
 ("Copper and cobalt are essential for electric cars and batteries.\nZambia and DR Congo want to build battery supply chains at home.", ""),
 ("Zambia borders 8 countries.\nIt's a natural trade hub for Southern and Central Africa.", ""),
 ("Zambia has good land and water for farming.\nSoybeans, maize and fertiliser for the region are growing businesses.", ""),
 ("Zambia is in both SADC and COMESA.\nA Zambian business can sell to dozens of African countries.", ""),
 ("41% of Zambians are under 15.\nTheir needs will shape the market for the next 20 years.", W)]),
"MOZ": ("Mozambique", ["Mozambique has a long coast, big gas reserves and rich farmland.", "Its ports serve the whole interior of Southern Africa."], [
 ("Mozambique has some of the biggest gas reserves in Africa.\nGas projects need local suppliers for transport, food, housing and services.", ""),
 ("Mozambique has about 2,500 km of coastline on the Indian Ocean.\nIts ports serve Malawi, Zambia and Zimbabwe.", ""),
 ("Exports are 42% of Mozambique's economy.\nCoal, aluminium and gas lead, but farm exports are growing.", W),
 ("44% of Mozambicans are under 15.\nA young market for food, clothing, phones and education.", W),
 ("The Beira and Nacala corridors carry goods deep into Southern Africa.\nTrucking and warehousing are big opportunities.", ""),
 ("Mozambique has rich farmland, and much of it is still unused.\nCashew, sesame, sugar and fruit all grow there.", "")]),
"COD": ("DR Congo", ["DR Congo is one of Africa's biggest markets and holds the metals the world's batteries depend on.", "Processing those metals, and serving its huge young population, are the big opportunities."], [
 ("DR Congo has 109 million people.\nFood, building materials and consumer goods are in huge demand.", W),
 ("DR Congo produces about 70% of the world's cobalt.\nIt's in almost every phone and electric car battery.", ""),
 ("76% of DR Congo's exports are metals, mostly copper and cobalt.\nThe value is in processing them before they leave.", W),
 ("46% of Congolese are under 15.\nIt's one of the youngest markets on the continent.", W),
 ("Only 20% of people in DR Congo use the internet.\nDigital services and mobile payments have a massive market to reach.", W),
 ("DR Congo has huge rivers and the Inga site on the Congo River.\nInga could become one of the biggest hydropower projects in the world.", "")]),
"BWA": ("Botswana", ["Botswana is stable, well managed and open to investors.", "Its challenge is to grow beyond diamonds."], [
 ("Botswana is one of the world's biggest diamond producers.\nCutting and polishing them at home keeps more of the value.", ""),
 ("Botswana's economy shrank 3% in 2024 as diamond sales fell.\nOne product is a risk. Tourism, beef and services are the way forward.", W),
 ("Botswana is known for stable government and low corruption.\nIt's one of the safest places in Africa to invest.", ""),
 ("Botswana beef is exported to Europe.\nMeat processing and packaging are proven businesses there.", ""),
 ("Botswana is a member of SACU.\nGoods move to South Africa, Namibia, Lesotho and Eswatini with no customs duties.", ""),
 ("Botswana's Okavango Delta is one of Africa's top safari destinations.\nTourism services are a growing opportunity.", "")]),
"NAM": ("Namibia", ["Namibia is a small market with big trade and a strategic port.", "Energy, mining services and logistics are its biggest opportunities."], [
 ("Namibia is one of the world's top uranium producers.\nMining services and supply are big business.", ""),
 ("Walvis Bay port links the Atlantic to Zambia, Botswana and DR Congo.\nLogistics is one of Namibia's biggest opportunities.", ""),
 ("Namibia has some of the best sun and wind in the world.\nIt plans to produce green hydrogen for export.", ""),
 ("Namibia has only 3 million people, but exports are 41% of its economy.\nSmall country, big trade.", W),
 ("Namibian beef and fish are sold in Europe.\nProcessing, packaging and cold chains add value.", ""),
 ("Banks in Namibia lend the equivalent of 55% of GDP.\nThat's high for Africa, so finance is easier to reach.", W)]),
"ZWE": ("Zimbabwe", ["Zimbabwe has skilled people, rich minerals and good farmland.", "The opportunity is in processing and in financing the businesses that do it."], [
 ("Zimbabweans abroad sent home $3.5 billion in 2024.\nThat's one of the country's biggest sources of dollars.", W),
 ("Zimbabwe has some of Africa's biggest lithium deposits, the metal used in batteries.\nProcessing it locally is a big opportunity.", ""),
 ("Zimbabwe is one of the world's biggest tobacco producers.\nFarmers are now looking at new crops and processing too.", ""),
 ("Banks in Zimbabwe lend the equivalent of only 6% of GDP.\nBusinesses rely on their own cash. Trade finance can change that.", W),
 ("Victoria Falls brings tourists from all over the world.\nHotels, tours and transport around it are growing.", ""),
 ("Zimbabwe has some of the highest literacy rates in Africa.\nSkilled workers are an advantage for any business.", "")]),
"MLI": ("Mali", ["Mali produces gold, cotton and livestock, mostly sold raw.", "Processing at home is where the jobs and the value are."], [
 ("Mali is one of Africa's biggest gold producers.\nGold refining and jewellery could create jobs at home.", ""),
 ("Mali is one of Africa's biggest cotton producers.\nMost of it is exported raw. Spinning and weaving it locally adds value.", ""),
 ("46% of Malians are under 15.\nOne of the youngest populations in the world.", W),
 ("Mali has no coastline. Its goods go through Dakar, Abidjan and other ports.\nTransport and logistics are essential businesses.", ""),
 ("Mali has millions of cattle, sheep and goats.\nMeat processing and leather are big opportunities.", ""),
 ("Malians abroad sent home $1.1 billion in 2024.\nDiaspora money could finance local businesses.", W)]),
"BFA": ("Burkina Faso", ["Burkina Faso grows and mines products the world buys, but mostly sells them raw.", "Processing is the opportunity."], [
 ("Gold is Burkina Faso's biggest export.\nRefining and mining services are opportunities for local companies.", ""),
 ("Burkina Faso is one of Africa's top cotton producers.\nTextile factories could turn that cotton into clothing.", ""),
 ("Burkina Faso is a big producer of shea nuts.\nShea butter is used in cosmetics all over the world.", ""),
 ("Burkina Faso grew 5% in 2024.\nFarming, mining and trade with its neighbours drive the economy.", W),
 ("Burkina Faso is a big exporter of sesame and cashew.\nCleaning, roasting and packaging them adds value.", ""),
 ("42% of people in Burkina Faso are under 15.\nFood, schools and phones for young people are long-term markets.", W)]),
"BEN": ("Benin", ["Benin is growing fast and is building industrial zones for exporters.", "Its port and its border with Nigeria make it a natural trade hub."], [
 ("Benin grew 8% in 2024, one of the fastest rates in Africa.\nThe port of Cotonou and new industrial zones are driving it.", W),
 ("Benin's Glo-Djigbé industrial zone processes cotton, cashew and soy locally.\nIt's built for companies that want to export.", ""),
 ("Benin is one of Africa's biggest cotton producers.\nNow it's building factories to make clothing from it.", ""),
 ("Cotonou port is a gateway to Niger, Burkina Faso and Nigeria.\nRe-export and logistics are big business.", ""),
 ("40% of Benin's goods exports are food: cashew, soy, pineapple and more.\nProcessing adds value before export.", W),
 ("Benin borders Nigeria, Africa's biggest market.\nA business in Benin can reach 233 million Nigerian customers.", W)]),
"TGO": ("Togo", ["Togo has turned its port into a regional hub.", "Logistics, finance and processing for export are its strongest opportunities."], [
 ("Lomé has one of the deepest ports in West Africa.\nShips too big for other ports can dock in Lomé.", ""),
 ("Togo grew 7% in 2024.\nLogistics, port services and trade are driving the economy.", W),
 ("Lomé is home to the headquarters of Ecobank and the airline ASKY.\nIt's a natural base for regional business.", ""),
 ("Togo produces phosphate.\nFertiliser for West African farms is a big opportunity.", ""),
 ("Togo's Adétikopé industrial platform processes cotton, soy and cashew.\nIt's designed for exporters.", ""),
 ("Togo connects the coast to Burkina Faso, Niger and Mali.\nIt's a corridor to the Sahel.", "")]),
"GIN": ("Guinea", ["Guinea holds some of the world's biggest mineral reserves.", "The opportunity for local businesses is in supplying, transporting and processing."], [
 ("Guinea has the world's largest reserves of bauxite, used to make aluminium.\nMost of it leaves the country raw.", ""),
 ("The Simandou project is making Guinea one of the world's big iron ore exporters.\nSuppliers, transport and services will be in high demand.", ""),
 ("Guinea is called the water tower of West Africa.\nThe Niger, Senegal and Gambia rivers all start there.", ""),
 ("Guinea grew 6% in 2024.\nMining drives the economy, and farming has room to grow.", W),
 ("Banks in Guinea lend the equivalent of only 7% of GDP.\nTrade finance for local suppliers is a big gap.", W),
 ("41% of Guineans are under 15.\nEducation, food and consumer goods for young people are growing markets.", W)]),
"NER": ("Niger", ["Niger is young, growing and now an oil exporter.", "Livestock, farming and basic services are its biggest opportunities."], [
 ("47% of people in Niger are under 15.\nIt's the youngest country in the world.", W),
 ("Niger now exports oil through a pipeline to Benin's coast.\nOil brings new demand for local services.", ""),
 ("Niger grew 8% in 2024.\nOil and farming are driving the growth.", W),
 ("Niger is one of the world's uranium producers.\nMining services and logistics are key opportunities.", ""),
 ("Only 15% of adults in Niger have an account.\nMobile money and simple financial services have a huge market.", "Source: World Bank (Global Findex), 2024"),
 ("Niger has millions of cattle, goats and camels.\nLivestock trade with Nigeria is a big business.", "")]),
"MDG": ("Madagascar", ["Madagascar has products and nature found nowhere else.", "Processing and branding them at home is the opportunity."], [
 ("Madagascar produces most of the world's natural vanilla.\nCuring, grading and branding it locally earns far more.", ""),
 ("Madagascar's plants and animals exist nowhere else on Earth.\nEco-tourism is a big opportunity.", ""),
 ("Madagascar produces nickel and cobalt.\nThese metals go into batteries.", ""),
 ("Madagascar makes clothing for Europe and the US.\nTextiles are one of its biggest employers.", ""),
 ("Only 24% of adults in Madagascar have an account.\nMobile money has a huge market to reach.", "Source: World Bank (Global Findex), 2024"),
 ("Madagascar is a member of SADC and COMESA.\nIts products can reach markets across Eastern and Southern Africa.", "")]),
"MWI": ("Malawi", ["Malawi's economy is farming, and most of its crops leave unprocessed.", "Processing and cheaper transport would change everything."], [
 ("90% of Malawi's goods exports are farm products, led by tobacco.\nThe country needs new crops and processing.", W),
 ("Only 17% of Malawians live in cities.\nFarm inputs, storage and processing are the key businesses.", W),
 ("Lake Malawi is one of the biggest lakes in Africa.\nFishing, tourism and water transport are opportunities.", ""),
 ("Malawi grows macadamia nuts, groundnuts and soybeans.\nThey sell for much more when processed.", ""),
 ("Banks in Malawi lend the equivalent of only 8% of GDP.\nFarmers and SMEs need better access to finance.", W),
 ("Malawi is landlocked and uses ports in Mozambique and Tanzania.\nCheaper transport would change everything for its exporters.", "")]),
"SDN": ("Sudan", ["Sudan has rich land and valuable exports, but war has damaged its economy.", "Rebuilding will create huge demand."], [
 ("Sudan is the world's biggest producer of gum arabic.\nIt's used in soft drinks, sweets and medicines worldwide.", ""),
 ("Sudan has huge farmland along the Nile.\nWith peace, its agriculture could feed much of the region.", ""),
 ("Sudan's economy shrank 14% in 2024 because of war.\nRebuilding will need building materials, energy and food supply.", W),
 ("Sudan is one of the world's biggest sesame exporters.\nCleaning and packaging sesame adds value.", ""),
 ("Sudan has one of the biggest livestock herds in Africa.\nMeat processing for the Gulf is a big market.", ""),
 ("Port Sudan sits on the Red Sea, across from Saudi Arabia.\nIt's a gateway between Africa and the Gulf.", "")]),
"LBY": ("Libya", ["Libya is wealthy from oil but imports almost everything else.", "Supplying its cities is a big opportunity."], [
 ("94% of Libya's exports are oil.\nAlmost everything else is imported.", W),
 ("Libya has Africa's largest proven oil reserves.\nOil services and supplies are big business.", ""),
 ("82% of Libyans use the internet.\nOnline retail and digital payments can grow fast.", W),
 ("88% of Libyans live in cities.\nTripoli and Benghazi need housing, retail and services.", W),
 ("Libya sits between Egypt, Tunisia and the Sahel.\nRebuilt roads and ports would reopen old trade routes across the Sahara.", ""),
 ("Libya imports most of its food.\nFood processing and supply chains are huge opportunities.", "")]),
"TCD": ("Chad", ["Chad is landlocked and depends on Cameroon's port.", "Livestock and farm exports are its biggest opportunities beyond oil."], [
 ("Chad has about 20 million people and no coastline.\nIts goods travel to the port of Douala in Cameroon.", W),
 ("Chad exports oil through a pipeline to Cameroon's coast.\nOil is its biggest export.", ""),
 ("Chad has one of the biggest livestock herds in Africa.\nMeat and leather processing are big opportunities.", ""),
 ("Chad is a big producer of gum arabic and sesame.\nBoth sell well in Asia and the Middle East.", ""),
 ("Only 21% of adults in Chad have an account.\nMobile money could change how people pay and save.", "Source: World Bank (Global Findex), 2024"),
 ("46% of Chadians are under 15.\nA young country with fast-growing needs.", W)]),
"GAB": ("Gabon", ["Gabon is small but rich in forests and minerals.", "It is pushing to process more at home."], [
 ("Gabon is one of the world's biggest producers of manganese.\nIt's used to make steel and batteries.", ""),
 ("Gabon banned exports of raw logs to process wood at home.\nThe Nkok zone now makes plywood, veneer and furniture.", ""),
 ("92% of people in Gabon live in cities.\nLibreville needs housing, food supply and services.", W),
 ("About 88% of Gabon is covered by forest.\nSustainable timber and eco-tourism are big opportunities.", ""),
 ("Gabon is a CEMAC member.\nIt shares one currency with Cameroon, Congo and Chad.", ""),
 ("Exports are 56% of Gabon's economy.\nOil, manganese and wood lead the way.", W)]),
"COG": ("Congo-Brazzaville", ["Congo-Brazzaville depends on oil but has forests, farmland and a key port.", "Growing beyond oil is the opportunity."], [
 ("93% of Congo-Brazzaville's exports are oil.\nThe country wants to grow farming and forestry.", W),
 ("Pointe-Noire is one of Central Africa's main ports.\nIt serves Congo, the Central African Republic and parts of DR Congo.", ""),
 ("Brazzaville and Kinshasa face each other across the Congo River.\nThey are the two closest capital cities in the world.", ""),
 ("Congo-Brazzaville has huge forests and rich farmland.\nWood processing and agriculture are opportunities beyond oil.", ""),
 ("64% of people in Congo-Brazzaville live in cities.\nUrban markets for food and services are growing.", W),
 ("Congo-Brazzaville is a CEMAC member.\nA business there can sell to 5 neighbours with the same currency.", "")]),
"GNQ": ("Equatorial Guinea", ["Equatorial Guinea is small and oil-rich.", "Building other industries is its big challenge and opportunity."], [
 ("Equatorial Guinea is one of Africa's big oil and gas producers.\nThe challenge now is building other industries.", ""),
 ("Equatorial Guinea has fewer than 2 million people.\nIt's a small market, but it can sell to the whole CEMAC zone.", W),
 ("The capital Malabo is on an island, and Bata is on the mainland.\nShipping and air transport between them are key.", ""),
 ("Equatorial Guinea's waters are rich in fish and tuna.\nFisheries and processing are opportunities.", ""),
 ("Equatorial Guinea is the only Spanish-speaking country in Africa.\nIt's a bridge to Spain and Latin America.", ""),
 ("71% of people in Equatorial Guinea live in cities.\nRetail and services are growing.", W)]),
"MUS": ("Mauritius", ["Mauritius moved from sugar to textiles to finance and tech.", "It is one of the best bases for investing into Africa."], [
 ("Mauritius is one of Africa's richest countries per person.\nIt grew from sugar to textiles to finance and tech.", ""),
 ("Mauritius is a financial hub for investment into Africa.\nMany funds and companies use it as their base.", ""),
 ("90% of adults in Mauritius have an account.\nIt's one of the most banked countries in Africa.", "Source: World Bank (Global Findex), 2024"),
 ("Exports are 66% of Mauritius's economy.\nTourism, textiles, seafood and services lead.", W),
 ("Mauritius controls a huge ocean area for its size.\nThe blue economy, from fishing to ports, is a focus.", ""),
 ("Mauritius is a member of SADC, COMESA and the AfCFTA.\nIt's a gateway between Africa and Asia.", "")]),
"SYC": ("Seychelles", ["Seychelles is tiny but has one of Africa's highest incomes.", "Tourism, tuna and the ocean are its economy."], [
 ("Seychelles has about 100,000 people and one of Africa's highest incomes.\nTourism is the engine.", W),
 ("86% of Seychelles' goods exports are food, mostly canned tuna.\nThe tuna cannery in Victoria is one of the biggest in the world.", W),
 ("Exports are 81% of Seychelles' economy.\nSmall country, very open economy.", W),
 ("88% of people in Seychelles use the internet.\nDigital services can be sold to the world from there.", W),
 ("Seychelles controls a huge ocean zone in the Indian Ocean.\nFishing, marine research and sustainable tourism are opportunities.", ""),
 ("Seychelles is a member of SADC and COMESA.\nA small market connected to big ones.", "")]),
"CPV": ("Cabo Verde", ["Cabo Verde is small, stable and well placed in the Atlantic.", "Tourism and its diaspora drive the economy."], [
 ("Cabo Verde grew 7% in 2024, mostly from tourism.\nHotels, food supply and transport are big opportunities.", W),
 ("Cabo Verde sits in the Atlantic between Africa, Europe and the Americas.\nIt wants to be a hub for air and sea transport.", ""),
 ("Cabo Verde has little farmland and water, and imports most of its food.\nSupplying it is a business.", ""),
 ("Cabo Verde is a member of ECOWAS.\nIts companies can sell to all of West Africa.", ""),
 ("75% of Cabo Verdeans use the internet.\nDigital services and remote work are growing.", W),
 ("More Cabo Verdeans live abroad than at home.\nThe diaspora is a big market for investment and property.", "")]),
"STP": ("São Tomé and Príncipe", ["São Tomé and Príncipe is tiny, but its cocoa is among the best in the world.", "Premium products and eco-tourism are its opportunities."], [
 ("São Tomé was once one of the world's biggest cocoa producers.\nToday it is known for premium organic chocolate.", ""),
 ("São Tomé and Príncipe has about 230,000 people.\nA small market, but its cocoa sells at premium prices.", W),
 ("São Tomé's islands are among the least visited in Africa.\nEco-tourism is a big untapped opportunity.", ""),
 ("São Tomé sits in the Gulf of Guinea, close to Nigeria, Gabon and Cameroon.\nIt could become a regional service hub.", ""),
 ("99% of São Tomé's goods exports are food, mainly cocoa.\nNew products would make the economy stronger.", W),
 ("São Tomé and Príncipe is a member of ECCAS.\nIts companies can trade across Central Africa.", "")]),
"COM": ("Comoros", ["Comoros grows rare spices and perfume plants.", "Processing them at home is the opportunity."], [
 ("Comoros is one of the world's top producers of ylang-ylang, used in perfumes.\nDistilling it locally adds value.", ""),
 ("Comoros also grows vanilla and cloves.\nPremium spices sell well in Europe and Asia.", ""),
 ("Comorians abroad sent home $0.3 billion in 2023.\nThat's about a fifth of the economy.", "Source: World Bank, 2023"),
 ("Comoros sits between Madagascar and Mozambique.\nIt's a natural stop for shipping and tourism.", ""),
 ("Comoros is a member of SADC, COMESA and the Arab League.\nIts businesses can reach several markets.", ""),
 ("Only 33% of people in Comoros use the internet.\nDigital services have lots of room to grow.", W)]),
"DJI": ("Djibouti", ["Djibouti is a port country: its economy is trade.", "Logistics and services for Ethiopia and the Red Sea are its opportunity."], [
 ("Djibouti's exports are bigger than its whole economy.\nThat's because it's a port and logistics hub.", W),
 ("Most of Ethiopia's trade passes through Djibouti's port.\nEthiopia has 132 million people and no coastline.", ""),
 ("Djibouti sits at the entrance to the Red Sea.\nA large share of world trade passes nearby.", ""),
 ("Djibouti has one of the largest free trade zones in Africa.\nCompanies use it to store and re-export goods.", ""),
 ("Djibouti grew 7% in 2024.\nPorts, logistics and services drive the economy.", W),
 ("A railway links Djibouti to Addis Ababa.\nGoods can travel from the port to Ethiopia's capital by train.", "")]),
"SOM": ("Somalia", ["Somalia has the longest coastline in mainland Africa and a young population.", "Livestock, fishing and ports are its biggest opportunities."], [
 ("Somalia has the longest coastline in mainland Africa.\nFishing and ports are big opportunities.", ""),
 ("Somalia exports millions of live animals to the Gulf every year.\nLivestock is its biggest export.", ""),
 ("In Somalia, mobile money is used for almost everything, even small purchases.\nDigital payments and services are a big opportunity.", ""),
 ("Banks in Somalia lend the equivalent of just 5% of GDP.\nMobile money fills much of the gap.", W),
 ("47% of Somalis are under 15.\nOne of the youngest populations in the world.", W),
 ("Somalia's ports connect the Horn of Africa to the Gulf.\nLogistics is a growing business.", "")]),
"ERI": ("Eritrea", ["Eritrea is small and strategically placed on the Red Sea.", "Mining and ports are its main opportunities."], [
 ("Eritrea sits on the Red Sea, one of the world's busiest shipping routes.\nIts ports of Massawa and Assab could serve the region.", ""),
 ("Eritrea has gold, copper and zinc mines.\nMining is its main export.", ""),
 ("Eritrea has 3.5 million people.\nSmall, but placed between Africa and Arabia.", W),
 ("Only 14% of Eritreans use the internet.\nDigital services are almost untouched.", "Source: World Bank, 2020"),
 ("Asmara's historic architecture is a UNESCO World Heritage site.\nHeritage tourism is an untapped opportunity.", ""),
 ("Eritrea's coast and the Dahlak islands are almost untouched by tourism.\nA potential destination for the future.", "")]),
"SSD": ("South Sudan", ["South Sudan is Africa's newest country, with almost everything still to build.", "Farming and basic services are its biggest opportunities."], [
 ("South Sudan is Africa's newest country, independent since 2011.\nAlmost everything still needs to be built.", ""),
 ("South Sudan's economy depends almost entirely on oil.\nFarming could feed the country and its neighbours.", ""),
 ("Only 6% of adults in South Sudan have an account.\nMobile money has a massive market to reach.", "Source: World Bank (Global Findex), 2021"),
 ("South Sudan is a member of the EAC.\nIts main trade route runs through Uganda and Kenya.", ""),
 ("South Sudanese abroad sent home $1.2 billion in 2023.\nThat's a big source of income for families and businesses.", "Source: World Bank, 2023"),
 ("South Sudan has rich land along the Nile.\nAgriculture and food processing are long-term opportunities.", "")]),
"BDI": ("Burundi", ["Burundi is small, young and densely populated.", "Premium coffee and regional trade are its opportunities."], [
 ("Burundi grows high-quality coffee and tea.\nSpecialty coffee buyers pay premium prices for it.", ""),
 ("45% of Burundians are under 15.\nIt's one of the youngest and most densely populated countries in Africa.", W),
 ("Only 9% of Burundians use the internet.\nDigital services have almost everything ahead of them.", W),
 ("Burundi sits on Lake Tanganyika.\nBujumbura port connects it by water to Tanzania, Zambia and DR Congo.", ""),
 ("Burundi has nickel deposits, a key battery metal.\nMining could become a new export.", ""),
 ("Burundi is a member of the EAC and COMESA.\nIts businesses can trade across East Africa.", "")]),
"CAF": ("Central African Republic", ["The Central African Republic is rich in resources but mostly sells them raw.", "Its lifeline is the road to Cameroon's port."], [
 ("The Central African Republic has gold, diamonds and timber.\nAlmost all of it leaves the country raw.", ""),
 ("49% of people in the Central African Republic are under 15.\nIt's one of the youngest countries in the world.", W),
 ("The Central African Republic is landlocked and depends on the port of Douala.\nThe road to Cameroon is its lifeline.", ""),
 ("Only 14% of adults in the Central African Republic have an account.\nMobile money could change daily life there.", "Source: World Bank (Global Findex), 2017"),
 ("The country has huge forests and rivers.\nSustainable timber and hydropower are long-term opportunities.", ""),
 ("The Central African Republic uses the CFA franc and is in CEMAC.\nIt trades easily with Cameroon, Chad and Congo.", "")]),
"LSO": ("Lesotho", ["Lesotho is surrounded by South Africa, its biggest market.", "Textiles, water and diamonds are its main exports."], [
 ("Lesotho is completely surrounded by South Africa.\nIts biggest market is right next door.", ""),
 ("Lesotho makes jeans and clothing for the US market.\nTextiles are one of its biggest employers.", ""),
 ("Lesotho sells water to South Africa through the Highlands Water Project.\nWater is one of its biggest exports.", ""),
 ("Lesotho's mines produce some of the world's biggest diamonds.\nCutting and polishing them locally adds value.", ""),
 ("Exports are 42% of Lesotho's economy.\nSmall country, open economy.", W),
 ("Lesotho's mountains get snow every winter.\nIt even has a ski resort, a rare tourism opportunity in Africa.", "")]),
"SWZ": ("Eswatini", ["Eswatini is small but deeply connected to South Africa and the region.", "Sugar and processing are its strengths."], [
 ("Eswatini is one of Africa's biggest sugar producers.\nSugar goes into soft drinks across the region.", ""),
 ("Eswatini makes soft drink concentrate for markets across Africa.\nIt's one of its biggest exports.", ""),
 ("Exports are 53% of Eswatini's economy.\nMost of its trade is with South Africa.", W),
 ("Eswatini is a member of SACU, SADC and COMESA.\nIts businesses can sell across Southern and Eastern Africa.", ""),
 ("Eswatini's lilangeni is pegged 1 to 1 to the South African rand.\nThat makes trade with South Africa simple.", ""),
 ("Only 26% of people in Eswatini live in cities.\nRural markets for farm inputs and services are big.", W)]),
"GMB": ("The Gambia", ["The Gambia is small but has a busy port and a strong tourism season.", "Processing its farm exports is the opportunity."], [
 ("The Gambia is Africa's smallest mainland country.\nSenegal surrounds it on every side except the coast.", ""),
 ("91% of The Gambia's goods exports are food: groundnuts, cashew and fish.\nProcessing them adds value.", W),
 ("The Gambia's beaches attract tourists from Europe every winter.\nTourism is a key part of the economy.", ""),
 ("Gambians abroad sent home $0.5 billion in 2024.\nThat's about a fifth of the economy.", W),
 ("Banjul port is a gateway to Senegal, Mali and Guinea-Bissau.\nRe-export trade is big business.", ""),
 ("The Gambia River runs through the whole country.\nRiver transport and tourism are opportunities.", "")]),
"GNB": ("Guinea-Bissau", ["Guinea-Bissau's economy is cashew.", "Processing it at home could change the country."], [
 ("Guinea-Bissau is one of the world's biggest cashew exporters.\nCashew is almost all of its exports.", ""),
 ("Most of Guinea-Bissau's cashew is shipped raw to India and Vietnam.\nProcessing it at home could create thousands of jobs.", ""),
 ("Guinea-Bissau has the Bijagós islands, a UNESCO biosphere reserve.\nEco-tourism is a big opportunity.", ""),
 ("Guinea-Bissau uses the CFA franc and is in WAEMU.\nIt trades easily with Senegal and Côte d'Ivoire.", ""),
 ("Guinea-Bissau's waters are rich in fish.\nFishing and processing are opportunities.", ""),
 ("Only 30% of people in Guinea-Bissau use the internet.\nDigital services are just starting.", W)]),
"SLE": ("Sierra Leone", ["Sierra Leone has minerals, a great harbour and beautiful beaches.", "SMEs there badly need trade finance."], [
 ("Sierra Leone has iron ore, diamonds and rutile.\nMining is its biggest export.", ""),
 ("Freetown has one of the biggest natural harbours in the world.\nIt's a real advantage for shipping.", ""),
 ("Banks in Sierra Leone lend the equivalent of only 4% of GDP.\nTrade finance for SMEs is a huge gap.", W),
 ("Sierra Leone's beaches are some of the most beautiful in West Africa.\nTourism is still small, but growing.", ""),
 ("46% of Sierra Leone's goods exports are food, including cocoa and coffee.\nProcessing adds value.", W),
 ("Sierra Leone is a member of ECOWAS.\nIts businesses can sell across West Africa.", "")]),
"LBR": ("Liberia", ["Liberia has rubber, iron ore and rich forests.", "Its diaspora and its dollar economy make trade easier."], [
 ("Liberia has one of the biggest ship registries in the world.\nThousands of ships fly the Liberian flag.", ""),
 ("Liberia is a big producer of rubber and iron ore.\nLiberian rubber goes into tyres all over the world.", ""),
 ("Liberians abroad sent home $1.0 billion in 2024.\nThat's about a fifth of the economy.", W),
 ("Liberia has rich forests and lots of rain.\nCocoa, palm oil and timber are growing opportunities.", ""),
 ("Liberia uses both the Liberian dollar and the US dollar.\nThat makes trading in dollars easier.", ""),
 ("Liberia is a member of ECOWAS.\nIt's a gateway to Sierra Leone, Guinea and Côte d'Ivoire.", "")]),
"MRT": ("Mauritania", ["Mauritania links North and West Africa and has fish, iron ore and gas.", "New energy projects are its next opportunity."], [
 ("Mauritania has some of the richest fishing waters in the world.\nFish processing and export are big opportunities.", ""),
 ("Mauritania carries iron ore by train from the desert to the coast.\nIt's one of the longest trains in the world.", ""),
 ("Mauritania started producing gas with Senegal in 2025.\nNew projects need local suppliers.", ""),
 ("Mauritania has huge sun and wind resources.\nIt plans big green hydrogen projects.", ""),
 ("Mauritania links North Africa and West Africa.\nIt's a natural trade bridge between the Maghreb and ECOWAS.", ""),
 ("Mauritania grew 6% in 2024.\nMining, fishing and gas are driving the economy.", W)]),
}
B = {
"EAC": ("EAC", "The East African Community is one of Africa's most integrated regional blocs.", [
 ("EAC: 8 countries, 344 million people.\nA customs union and common market across East Africa.", W),
 ("Kenya is 33% of the EAC economy.\nTanzania, Uganda and DR Congo are big markets right beside it.", W),
 ("The EAC now stretches from the Indian Ocean to the Atlantic, through DR Congo.\nOne of Africa's fastest-growing regions.", "")]),
"WAEMU": ("WAEMU", "The West African Economic and Monetary Union shares one currency and one central bank.", [
 ("WAEMU: 8 countries, 151 million people, one currency.\nThe CFA franc makes trade between them simpler.", W),
 ("Côte d'Ivoire is 37% of the WAEMU economy, and Senegal, Mali and Burkina Faso are growing fast.\nThe whole zone is one market.", W),
 ("In WAEMU, the CFA franc is pegged to the euro.\nThat keeps prices more stable for importers and exporters.", ""),
 ("WAEMU countries share one central bank, the BCEAO.\nA single banking market makes regional payments simpler.", "")]),
"AMU": ("AMU", "The Arab Maghreb Union links the five countries of North Africa.", [
 ("AMU: 5 countries, 110 million people.\nNorth Africa's countries still trade very little with each other.", W),
 ("Algeria is 50% of the AMU economy.\nMorocco is the next biggest.", W),
 ("North Africa is a short trip from Europe by sea.\nThat makes it a base for factories selling to Europe.", ""),
 ("If the Maghreb countries traded more with each other, all of them would grow.\nThe opportunity is huge.", "")]),
"CEMAC": ("CEMAC", "The Central African Economic and Monetary Community shares one currency and one central bank.", [
 ("CEMAC: 6 countries, 66 million people, one currency.\nThe Central African CFA franc makes trade between them simpler.", W),
 ("Cameroon is 41% of the CEMAC economy.\nGabon, Congo and Chad are markets right next door.", W),
 ("CEMAC countries share one central bank, the BEAC.\nPayments between them are simpler.", ""),
 ("Most CEMAC countries depend on oil.\nFarming, forestry and services are the next opportunities.", "")]),
"SADC": ("SADC", "The Southern African Development Community is one of Africa's biggest regional markets.", [
 ("SADC: 16 countries, 417 million people.\nOne of Africa's biggest regional markets.", W),
 ("South Africa is 49% of the SADC economy.\nFor smaller countries, it's the biggest market and the biggest supplier.", W),
 ("SADC has a free trade area.\nMost goods made in the region trade with no tariffs.", ""),
 ("SADC countries are linked by road and rail corridors to the sea.\nLogistics is one of the region's biggest opportunities.", ""),
 ("SADC holds lithium, cobalt, copper and graphite.\nBattery supply chains are the region's next big opportunity.", ""),
 ("In SADC, Mauritius and Seychelles have the highest incomes per person.\nSmall markets can be very rich markets.", W)]),
"COMESA": ("COMESA", "The Common Market for Eastern and Southern Africa is Africa's biggest bloc by number of members.", [
 ("COMESA: 21 countries, 681 million people.\nFrom Tunisia to Eswatini.", W),
 ("COMESA has a free trade area where many members trade with no tariffs.\nCertificates of origin are the key to using it.", ""),
 ("Egypt is 36% of the COMESA economy.\nIt's the biggest market in the bloc.", W),
 ("COMESA has a regional payment system to settle trade in local currencies.\nIt reduces the need for dollars.", "")]),
"AES": ("AES", "The Alliance of Sahel States groups Burkina Faso, Mali and Niger.", [
 ("AES: Burkina Faso, Mali and Niger, 75 million people.\nA big Sahel market for food, energy and building materials.", W),
 ("The AES countries depend on ports in Togo, Benin, Côte d'Ivoire and Ghana.\nTrade corridors to the coast are vital.", ""),
 ("Mali, Burkina Faso and Niger are major producers of gold, cotton and livestock.\nProcessing them is the region's biggest opportunity.", "")]),
"SACU": ("SACU", "The Southern African Customs Union is the oldest customs union in the world.", [
 ("SACU: 5 countries, 73 million people.\nThe oldest customs union in the world, created in 1910.", W),
 ("In SACU, goods move between members with no customs duties.\nSouth Africa is 91% of its economy.", W),
 ("SACU members share customs revenue from a common pool.\nFor the smaller members, it's a major source of income.", ""),
 ("SACU has trade deals with Europe and other partners.\nA factory in any member country can use them.", "")]),
"IGAD": ("IGAD", "IGAD groups the countries of the Horn of Africa and East Africa.", [
 ("IGAD: 8 countries, 325 million people in the Horn of Africa.\nIt sits on the Red Sea, one of the world's busiest trade routes.", W),
 ("Ethiopia is 38% of the IGAD economy.\nKenya and Sudan are the next biggest markets.", W),
 ("Many IGAD countries depend on livestock.\nMeat exports to the Gulf are a big opportunity for the region.", "")]),
"ECCAS": ("ECCAS", "The Economic Community of Central African States is Central Africa's widest bloc.", [
 ("ECCAS: 11 countries, 241 million people in Central Africa.\nForests, oil and minerals, but few roads between neighbours.", W),
 ("Angola is 31% of the ECCAS economy.\nDR Congo and Cameroon are the next biggest.", W),
 ("ECCAS countries hold most of the Congo Basin rainforest.\nCarbon credits and sustainable timber are growing markets.", "")]),
"AfCFTA": ("AfCFTA", "The African Continental Free Trade Area connects the whole continent.", [
 ("The AfCFTA has a protocol on digital trade.\nOnline businesses will be able to sell across Africa more easily.", ""),
 ("PAPSS lets African businesses pay each other in their own currencies.\nNo need to go through dollars.", ""),
 ("The AfCFTA covers 1.5 billion people.\nIn 2027, start selling to at least one new African country.", "")]),
}
PLAN = [  # month, countries, blocs [(bloc, count)]
 (2, "ETH MAR SEN TZA", [("EAC", 2), ("WAEMU", 2)]),
 (3, "AGO RWA DZA TUN UGA", [("AMU", 1)]),
 (4, "CMR ZMB MOZ COD", [("CEMAC", 2), ("SADC", 2), ("COMESA", 2)]),
 (5, "BWA NAM ZWE MLI BFA", [("AES", 1)]),
 (6, "BEN TGO GIN NER", [("WAEMU", 2), ("AES", 2), ("SACU", 2)]),
 (7, "MDG MWI SDN LBY TCD", [("IGAD", 1)]),
 (8, "GAB COG GNQ MUS SYC", [("ECCAS", 1)]),
 (9, "CPV STP COM DJI", [("IGAD", 2), ("COMESA", 2), ("ECCAS", 2)]),
 (10, "SOM ERI SSD BDI CAF", [("EAC", 1)]),
 (11, "LSO SWZ GMB GNB", [("SACU", 2), ("SADC", 2), ("CEMAC", 2)]),
 (12, "SLE LBR MRT", [("AMU", 3), ("AfCFTA", 3), ("SADC", 2)]),
]
QS = ["Would you do business in {c}?", "What would you sell in {c}?", "Did you know this about {c}?", "Which part of this opportunity interests you most?", "Have you ever traded with {c}?", "Tag someone who should see this."]
def month(mnum):
    used = {}
    for m, cs, bl in PLAN:
        for b, n in bl:
            if m < mnum: used[b] = used.get(b, 0) + n
    m, cs, bl = [p for p in PLAN if p[0] == mnum][0]
    cs = cs.split(); out = []
    queues = {c: list(C[c][2]) for c in cs}
    rows = []
    for r in range(6):
        for c in cs:
            name, more, posts = C[c]; hook, src = posts[r]
            rows.append((name, c, hook, more[r % 2], QS[(r + cs.index(c)) % len(QS)].format(c=name), src))
    bposts = []
    for b, n in bl:
        name, more, posts = B[b]; s = used.get(b, 0)
        for k in range(n):
            hook, src = posts[s + k]; bposts.append((name, b, hook, more, "Have you ever used a regional trade agreement for your business?", src))
    step = len(rows) // (len(bposts) + 1) if bposts else 0
    for k, bp in enumerate(bposts): rows.insert((k + 1) * step + k, bp)
    return rows
