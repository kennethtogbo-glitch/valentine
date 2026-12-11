// The Daily Pulse, Days 72 to 80. Markup: *text* = amber highlight.
module.exports = [
{
  day: 72, slug: 'day-72-informal-economy', framework: 'The invisible engine',
  slides: [
    { t: 'cover', title: '*85%* of African workers are invisible to the system', hook: 'Africa’s informal economy: the engine no one counts.' },
    { t: 'stat', value: '85%', label: 'of jobs in Africa are informal', body: 'Traders, drivers, artisans, farmers. No contract, no pension, no credit history.', viz: { type: 'ring', pct: 85 }, src: 'ILO' },
    { t: 'icons', title: 'Who they are', items: [['cart', 'Market traders', 'Lagos, Accra, Nairobi, Dakar'], ['road', 'Moto-taxi drivers', 'Moving cities every day'], ['wheat', 'Smallholder farmers', 'Feeding the continent'], ['tool', 'Artisans', 'Tailors, mechanics, builders']] },
    { t: 'versus', title: 'What informality costs', left: { label: 'Formal worker', items: ['Bank loan', 'Pension', 'Insurance', 'Legal protection'] }, right: { label: 'Informal worker', items: ['Family and friends', 'Savings group', 'Nothing', 'Nothing'] } },
    { t: 'stat', value: '$900B+', label: 'moved through mobile money in a year', body: 'Mobile money is already building the bridge: every payment leaves a record a lender can use.', viz: { type: 'icon', icon: 'phone' }, src: 'GSMA, 2023' },
    { t: 'statement', text: 'Informality isn’t failure. It’s *resilience* in a system that was never built to include people.' },
    { t: 'cta', q: 'Should governments formalise the informal sector, or leave it alone?', keyword: 'INFORMAL' },
  ],
  caption: `85% of African workers are invisible to the system. \u{1F6B6}\u{1F3FE}‍♂️\u{1F6D2}

Market traders. Moto-taxi drivers. Smallholder farmers. Artisans.
No contract. No pension. No credit history.

But informality isn’t failure. It’s resilience.

The bridge is already being built: mobile money moved $900B+ in a year in sub-Saharan Africa, and every payment leaves a record a lender can use.

\u{1F4AC} Formalise it or leave it alone? Comment your view.
\u{1F516} Save and share with a policymaker.`,
  tags: '#AfricasTalk #TheDailyPulse #InformalEconomy #FinancialInclusion #MobileMoney #AfricaJobs',
},
{
  day: 73, slug: 'day-73-infrastructure-gap', framework: 'The bill: needed vs spent',
  slides: [
    { t: 'cover', title: 'You can’t build a free trade area *on dirt roads*', hook: 'Africa’s infrastructure gap in 6 numbers.' },
    { t: 'bars', title: 'The yearly bill', items: [['Needed every year', 170, 'up to $170B'], ['Financing gap', 108, 'up to $108B']], note: 'Roads, rail, ports, power, water and digital.', src: 'African Development Bank' },
    { t: 'stat', value: '1 in 3', label: 'rural Africans live near an all-season road', body: 'Getting a harvest to market can cost more than growing it.', viz: { type: 'people', k: 1, n: 3 }, src: 'World Bank, Rural Access Index' },
    { t: 'stat', value: '2 pts', label: 'of growth lost every year', body: 'Poor infrastructure is estimated to cut Africa’s growth by about 2 percentage points a year.', viz: { type: 'icon', icon: 'chart' }, src: 'World Bank' },
    { t: 'icons', title: 'Who is financing it', items: [['bank', 'African DFIs', 'AfDB, Afreximbank, Africa50'], ['flag', 'China', 'Roads, rail and ports'], ['globe', 'EU & US', 'Global Gateway, PGII'], ['coin', 'Gulf states', 'Ports and logistics']] },
    { t: 'statement', text: 'The AfCFTA creates the market. *Infrastructure* decides whether goods can reach it.' },
    { t: 'cta', q: 'Road, rail or port: what should Africa build first?', keyword: 'BUILD' },
  ],
  caption: `You can’t build a free trade area on dirt roads. \u{1F6E3}️

→ Africa needs up to $170B a year in infrastructure
→ The financing gap is up to $108B a year
→ Only about 1 in 3 rural Africans lives near an all-season road
→ The gap is estimated to cost about 2 points of growth a year

China, the EU, the US, the Gulf and African development banks are all competing to finance it. Who builds it, and on what terms, matters.

\u{1F4AC} Road, rail or port: what should Africa build first?
\u{1F516} Save this for your next AfCFTA discussion.`,
  tags: '#AfricasTalk #TheDailyPulse #Infrastructure #AfCFTA #BuildingAfrica #Logistics',
},
{
  day: 74, slug: 'day-74-food-security', framework: 'The paradox',
  slides: [
    { t: 'cover', title: 'Africa has *60%* of the world’s spare farmland. So why does it import food?', hook: 'The food paradox in 6 slides.' },
    { t: 'stat', value: '60%', label: 'of the world’s uncultivated arable land is in Africa', body: 'The land, the water and the young workforce are already here.', viz: { type: 'ring', pct: 60 }, src: 'African Development Bank' },
    { t: 'stat', value: '$110B', label: 'yearly food import bill projected for 2025', body: 'Wheat, rice, cooking oil and fertiliser, much of it from outside Africa.', viz: { type: 'icon', icon: 'ship' }, src: 'African Development Bank' },
    { t: 'stat', value: '1 in 5', label: 'Africans faces hunger', body: 'The highest share of any region in the world.', viz: { type: 'people', k: 1, n: 5 }, src: 'FAO, State of Food Security 2024' },
    { t: 'list', title: 'Where the food is lost', items: [['Storage', 'Harvests rot without silos and cold chains.'], ['Roads', 'Farms can’t reach the markets that need them.'], ['Trade barriers', 'Food moves more easily to Europe than to the next country.']] },
    { t: 'statement', text: 'Food dependency is *financial dependency* in another form.' },
    { t: 'cta', q: 'Which crop could make Africa food-secure?', keyword: 'FOOD' },
  ],
  caption: `Africa has 60% of the world’s uncultivated farmland. So why does it import food? \u{1F33E}

→ Food import bill: projected at $110B a year
→ 1 in 5 Africans faces hunger
→ Harvests are lost to poor storage, bad roads and trade barriers

The Russia–Ukraine war showed how exposed Africa is to imported wheat and fertiliser.

Food dependency is financial dependency in another form.

\u{1F4AC} Which crop could make Africa food-secure? Comment below.
➡️ Share with someone in agribusiness.`,
  tags: '#AfricasTalk #TheDailyPulse #FoodSecurity #Agriculture #AgriAfrica #AfCFTA',
},
{
  day: 75, slug: 'day-75-cfa-franc', framework: 'Debate: for vs against, you decide',
  slides: [
    { t: 'cover', title: 'The CFA franc: *colonial relic* or regional anchor?', hook: 'Both sides of Africa’s most controversial currency. You decide.' },
    { t: 'stat', value: '14', label: 'African countries use the CFA franc', body: '8 in West Africa, 6 in Central Africa. Pegged to the euro, with convertibility guaranteed by the French Treasury.', viz: { type: 'grid', n: 14 } },
    { t: 'timeline', title: 'A short history', items: [['1945', 'Created by France'], ['1999', 'Pegged to the euro'], ['2019', 'West Africa announces the Eco'], ['Today', 'The Eco still isn’t in circulation']] },
    { t: 'versus', title: 'The debate', left: { label: 'For the CFA', items: ['Low inflation', 'Stable exchange rate', 'Easy trade with Europe'] }, right: { label: 'Against the CFA', items: ['No independent monetary policy', 'Tied to Europe’s cycle', 'A symbol of French control'] } },
    { t: 'statement', text: 'The real question isn’t the CFA. It’s *what monetary independence means* in practice.' },
    { t: 'poll', q: 'Keep the CFA, reform it, or replace it with the Eco?', options: ['Keep', 'Reform', 'Replace'] },
    { t: 'cta', q: 'Cast your vote in the comments.', keyword: 'CFA' },
  ],
  caption: `The CFA franc: colonial relic or regional anchor? \u{1F4B6}

14 African countries still use it. Created in 1945, pegged to the euro, guaranteed by the French Treasury.

FOR: low inflation, a stable exchange rate, easy trade with Europe
AGAINST: no independent monetary policy, tied to Europe’s economy, a symbol of French control

In 2019, West Africa announced the Eco. It still isn’t in circulation.

\u{1F5F3}️ Vote in the comments: KEEP, REFORM or REPLACE?
➡️ Share with someone from a CFA country.`,
  tags: '#AfricasTalk #TheDailyPulse #CFAFranc #Eco #MonetaryPolicy #AfricaSovereignty',
},
{
  day: 76, slug: 'day-76-illicit-financial-flows', framework: 'Follow the money',
  slides: [
    { t: 'cover', title: 'Africa loses *more money* than it receives in aid', hook: 'Follow the money that quietly leaves the continent.' },
    { t: 'bars', title: 'Money in vs money out, every year', items: [['Leaves illegally', 88.6, '$88.6B'], ['Arrives as aid', 48, '$48B']], note: 'For every $1 of aid, about $1.80 leaves.', src: 'UNCTAD, Economic Development in Africa Report 2020' },
    { t: 'stat', value: '3.7%', label: 'of Africa’s GDP leaves every year', body: 'Money that could build roads, schools and hospitals.', viz: { type: 'icon', icon: 'coin' }, src: 'UNCTAD' },
    { t: 'icons', title: 'How it leaves', items: [['doc', 'Trade misinvoicing', 'Fake prices on export papers'], ['scale', 'Profit shifting', 'Profits booked in tax havens'], ['lock', 'Corruption', 'Stolen public money hidden abroad'], ['shield', 'Crime', 'Smuggling and trafficking']] },
    { t: 'list', title: 'Where it goes', items: [['Secrecy jurisdictions', 'Shell companies hide who owns what.'], ['Global financial centres', 'London, Geneva, Dubai and beyond.']] },
    { t: 'statement', text: 'Africa isn’t poor. It’s *bleeding*. Stop the outflow before asking for more aid.' },
    { t: 'cta', q: 'What would stop illicit outflows fastest?', keyword: 'STOP' },
  ],
  caption: `Africa loses more money than it receives in aid. \u{1F4B8}

→ $88.6B leaves illegally every year
→ $48B arrives as aid
→ That’s 3.7% of Africa’s GDP walking out the door

How it leaves: trade misinvoicing, profit shifting to tax havens, corruption and crime.
Where it goes: shell companies and secrecy jurisdictions around the world.

Africa isn’t poor. It’s bleeding.

\u{1F4AC} What would stop it fastest: transparency, tax reform or prosecutions?
➡️ Share this. Most people have never heard these numbers.`,
  tags: '#AfricasTalk #TheDailyPulse #IllicitFinancialFlows #TaxJustice #Transparency #AfricaEconomy',
},
{
  day: 77, slug: 'day-77-sovereign-wealth-funds', framework: 'The playbook',
  slides: [
    { t: 'cover', title: 'How to turn oil and minerals into *wealth that lasts*', hook: 'What Norway and Botswana got right, and the playbook for Africa.' },
    { t: 'bars', title: 'Same idea, different scale', items: [['Norway’s fund', 1700, '$1.7T+'], ['All African funds, roughly', 100, '~$100B']], note: 'Norway built its fund from oil money it chose not to spend.', src: 'NBIM; fund reports' },
    { t: 'timeline', title: 'Africa’s funds', items: [['1994', 'Botswana: Pula Fund, from diamonds'], ['2011', 'Nigeria: NSIA · Ghana: petroleum funds'], ['2012', 'Angola and Senegal launch funds'], ['2018', 'Egypt: The Sovereign Fund of Egypt']] },
    { t: 'list', title: 'The playbook', items: [['Save the windfall', 'Put part of every boom away by law.'], ['Diversify', 'Invest beyond the commodity that made the money.'], ['Set spending rules', 'Withdraw only a fixed share each year.'], ['Publish everything', 'Transparency keeps politicians honest.']] },
    { t: 'stat', value: '70%', label: 'of the world’s cobalt is mined in DR Congo', body: 'Battery minerals are Africa’s next windfall. This time, it must be saved.', viz: { type: 'ring', pct: 70 }, src: 'USGS' },
    { t: 'statement', text: 'The resource curse isn’t fate. It’s a *governance choice*.' },
    { t: 'cta', q: 'Which African country should start a fund next?', keyword: 'FUND' },
  ],
  caption: `How do you turn oil and minerals into wealth that lasts? \u{1F48E}

Norway saved its oil money. Its fund is now worth over $1.7 trillion.
Botswana did it with diamonds: the Pula Fund, since 1994.

The playbook:
1. Save part of every boom, by law
2. Invest beyond the commodity
3. Withdraw only a fixed share each year
4. Publish everything

Battery minerals are Africa’s next windfall. This time, it must be saved.

\u{1F4AC} Which country should start a fund next? Comment below.
\u{1F516} Save the playbook.`,
  tags: '#AfricasTalk #TheDailyPulse #SovereignWealthFund #CriticalMinerals #Investment #ResourceWealth',
},
{
  day: 78, slug: 'day-78-tech-and-startups', framework: 'Boom, bust and what’s next',
  slides: [
    { t: 'cover', title: 'African startups raised *$6.5B* in 2022. Then the money dried up.', hook: 'Where Africa’s tech scene really stands.' },
    { t: 'bars', title: 'Startup funding in Africa', items: [['2022', 6.5, '$6.5B'], ['2023', 3.5, '$3.5B'], ['2024', 3.2, '$3.2B']], note: 'Equity and debt combined.', src: 'Partech Africa' },
    { t: 'icons', title: 'Africa’s unicorns', items: [['coin', 'Flutterwave', 'Payments, Nigeria'], ['phone', 'Wave', 'Mobile money, Senegal'], ['card', 'Interswitch', 'Payments, Nigeria'], ['bank', 'MNT-Halan', 'Fintech, Egypt']] },
    { t: 'stat', value: 'Big 4', label: 'Nigeria, Kenya, Egypt, South Africa', body: 'They attract most of the funding. 50 other countries share the rest.', viz: { type: 'grid', n: 54, k: 4 }, src: 'Partech Africa' },
    { t: 'list', title: 'What’s holding it back', items: [['Foreign money', 'Most funding comes from outside Africa.'], ['54 rulebooks', 'Scaling across borders is slow and costly.'], ['Currency risk', 'Revenue in naira, investors in dollars.']] },
    { t: 'statement', text: 'The risk isn’t that Africa can’t innovate. It’s that the *value* gets captured abroad.' },
    { t: 'cta', q: 'Which African startup do you use every week?', keyword: 'TECH' },
  ],
  caption: `African startups raised $6.5B in 2022. Then the money dried up. \u{1F4C9}

2022: $6.5B
2023: $3.5B
2024: $3.2B

Most of it goes to 4 countries: Nigeria, Kenya, Egypt and South Africa.

But the builders are still here. Flutterwave, Wave, Interswitch and MNT-Halan didn’t copy Silicon Valley. They solved African problems at continental scale.

The risk isn’t that Africa can’t innovate. It’s that the value gets captured abroad.

\u{1F4AC} Which African startup do you use every week?
➡️ Share with a founder.`,
  tags: '#AfricasTalk #TheDailyPulse #AfricaTech #Startups #Fintech #VentureCapital',
},
{
  day: 79, slug: 'day-79-climate-finance', framework: 'The climate bill',
  slides: [
    { t: 'cover', title: 'Africa caused *less than 4%* of the problem. It’s paying the highest price.', hook: 'Climate finance and loss and damage, in numbers.' },
    { t: 'stat', value: '<4%', label: 'of all historical emissions came from Africa', body: 'Yet it’s the continent most exposed to droughts, floods and heat.', viz: { type: 'ring', pct: 4 }, src: 'Global Carbon Project' },
    { t: 'bars', title: 'Climate finance: needed vs received', items: [['Needed every year', 277, '$277B'], ['Received', 30, '~$30B']], note: 'About 11 cents for every dollar needed.', src: 'Climate Policy Initiative, 2022' },
    { t: 'receipt', title: 'The climate bill', items: [['Loss & damage fund pledges (COP28)', '$700M'], ['What Africa needs each year', '$277B'], ['Africa’s share of emissions', '<4%']], total: ['Balance owed to Africa', 'Unpaid'] },
    { t: 'list', title: 'What a fair deal looks like', items: [['Grants, not loans', 'Climate debt shouldn’t become national debt.'], ['Money that arrives', 'Pledges must be paid out.'], ['Invest in green industry', 'Make Africa a clean energy exporter.']] },
    { t: 'statement', text: 'For Africa, *climate justice* and *economic justice* are the same fight.' },
    { t: 'cta', q: 'Should climate finance for Africa be grants or loans?', keyword: 'CLIMATE' },
  ],
  caption: `Africa caused less than 4% of the problem. It’s paying the highest price. \u{1F30D}\u{1F525}

→ Africa needs about $277B a year for climate action
→ It receives about $30B
→ COP28 pledged around $700M to the loss and damage fund

That’s 11 cents for every dollar needed. The rest is borrowed, deepening Africa’s debt.

A fair deal means grants, not loans, and money that actually arrives.

\u{1F4AC} Grants or loans: what should climate finance for Africa be?
➡️ Share before the next COP.`,
  tags: '#AfricasTalk #TheDailyPulse #ClimateFinance #LossAndDamage #ClimateJustice #COP',
},
{
  day: 80, slug: 'day-80-agenda-2063', framework: 'Report card',
  slides: [
    { t: 'cover', title: 'Africa’s 50-year plan: *the report card*', hook: 'Agenda 2063 is 13 years in. Here’s how its flagship projects are doing.' },
    { t: 'stat', value: '2013', label: 'Agenda 2063 adopted', body: 'On the African Union’s 50th anniversary. 15 flagship projects to build the Africa we want.', viz: { type: 'icon', icon: 'flag' } },
    { t: 'roadmap', title: 'Flagship report card', items: [['', 'African Continental Free Trade Area', 'partial'], ['', 'African Space Agency (opened 2023)', 'done'], ['', 'Single African Air Transport Market', 'partial'], ['', 'African passport and free movement', 'not'], ['', 'Integrated high-speed rail network', 'not'], ['', 'Grand Inga Dam', 'not']], note: 'Status: my read. Payments system PAPSS has been live since 2022.' },
    { t: 'list', title: 'It ties the whole series together', items: [['Trade', 'AfCFTA and the Digital Trade Protocol.'], ['Money', 'PAPSS and African financial institutions.'], ['People', 'Free movement, skills and youth.']] },
    { t: 'stat', value: '2063', label: 'is 37 years away', body: 'The vision is right. The question is whether financing and political will can keep up.', viz: { type: 'icon', icon: 'clock' } },
    { t: 'statement', text: 'Agenda 2063 is Africa’s own plan, *written by Africans, for Africans*. The work now is delivery.' },
    { t: 'cta', q: 'Which flagship project should Africa finish first?', keyword: '2063' },
  ],
  caption: `Africa’s 50-year plan: the report card. \u{1F4CB}

Agenda 2063 was adopted in 2013 with 15 flagship projects. My read on six of them:

\u{1F7E2} African Space Agency: opened 2023
\u{1F7E1} AfCFTA: trading, but slowly
\u{1F7E1} Single African air market: partly in place
\u{1F534} African passport and free movement
\u{1F534} High-speed rail network
\u{1F534} Grand Inga Dam

The vision is right. The question is whether financing and political will can keep up.

This closes The Daily Pulse, Days 63–80. Thank you for following.

\u{1F4AC} Which project should Africa finish first?
➕ Follow for the next series.`,
  tags: '#AfricasTalk #TheDailyPulse #Agenda2063 #AfricanUnion #PanAfrica #AfricaRising',
},
];
