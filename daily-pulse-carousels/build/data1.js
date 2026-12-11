// The Daily Pulse, Days 63 to 71. Markup: *text* = amber highlight.
module.exports = [
{
  day: 63, slug: 'day-63-afcfta-digital-trade-protocol', framework: 'Explainer: what it is, what it does, what’s next',
  slides: [
    { t: 'cover', title: 'One digital rulebook for *54 countries*', hook: 'The AfCFTA Digital Trade Protocol, explained in 7 slides.' },
    { t: 'bars', title: 'Africa’s digital economy is about to *4x*', items: [['2025', 180, '$180B'], ['2050', 712, '$712B']], note: 'From 5.2% to 8.5% of GDP.', src: 'Google & IFC, e-Conomy Africa' },
    { t: 'versus', title: 'The problem it solves', left: { label: 'Today', items: ['54 different digital rulebooks', 'Paper trade documents', 'Data stuck at borders'] }, right: { label: 'With the protocol', items: ['One set of rules', 'E-invoices and e-signatures', 'Clear rules for data flows'] } },
    { t: 'icons', title: 'What it covers', items: [['doc', 'Paperless trade', 'E-contracts, e-invoicing, digital IDs'], ['lock', 'Data', 'Cross-border transfers and privacy'], ['shield', 'Trust', 'Cybersecurity and consumer protection'], ['people', 'Inclusion', 'MSMEs, youth and digital skills']] },
    { t: 'timeline', title: 'Where we are', items: [['2018', 'AfCFTA signed in Kigali'], ['2021', 'Trading under the AfCFTA begins'], ['2024', 'Digital Trade Protocol adopted'], ['Next', 'Ratification, then *5 years* to align national laws']] },
    { t: 'statement', text: 'When the world writes digital rules, Africa must be *at the table*, not adjusting to rules written without it.' },
    { t: 'cta', q: 'Is your business ready to sell digitally across Africa?', keyword: 'DIGITAL' },
  ],
  caption: `One digital rulebook for 54 countries. \u{1F310}

Africa’s digital economy could grow from $180B to $712B by 2050. But today, a startup selling across Africa faces 54 different sets of digital rules.

The AfCFTA Digital Trade Protocol changes that:
✅ Paperless trade: e-contracts, e-invoices, digital IDs
✅ Clear rules for cross-border data
✅ Cybersecurity and consumer trust
✅ Support for MSMEs and young builders

Adopted in 2024. Next step: ratification, then 5 years for countries to align their laws.

\u{1F4AC} Comment DIGITAL if your business sells online across borders.
\u{1F516} Save this explainer and share it with a founder.`,
  tags: '#AfricasTalk #TheDailyPulse #AfCFTA #DigitalTrade #AfricaTech #DigitalEconomy',
},
{
  day: 64, slug: 'day-64-abuja-treaty', framework: 'Roadmap progress check',
  slides: [
    { t: 'cover', title: 'In 1991, Africa set a *34-year* deadline', hook: 'The Abuja Treaty planned one African economy by 2028. How far have we got?' },
    { t: 'stat', value: '1991', label: 'Abuja Treaty signed', body: 'It created the African Economic Community, to be built step by step over 34 years.', viz: { type: 'icon', icon: 'doc' } },
    { t: 'roadmap', title: 'The 6-stage plan', items: [['1', 'Strengthen regional blocs', 'done'], ['2', 'Freeze and align tariffs', 'done'], ['3', 'Free trade areas in each bloc', 'partial'], ['4', 'Continental customs union', 'not'], ['5', 'African common market', 'not'], ['6', 'Monetary union and one parliament', 'not']], note: 'Status: my read of where things stand.' },
    { t: 'stat', value: '8', label: 'regional blocs are the building blocks', body: 'ECOWAS, EAC, SADC, COMESA, ECCAS, IGAD, CEN-SAD and AMU.', viz: { type: 'grid', n: 8 } },
    { t: 'list', title: 'Why the deadline slipped', items: [['Overlapping blocs', 'Many countries belong to 2 or 3 blocs with different rules.'], ['Weak follow-through', 'Treaties signed, rarely put fully into national law.'], ['Infrastructure', 'You can’t integrate markets you can’t physically reach.']] },
    { t: 'statement', text: 'The AfCFTA isn’t a new idea. It’s the Abuja Treaty’s *unfinished business*.' },
    { t: 'cta', q: 'Will Africa have a common market by 2028?', keyword: 'ABUJA' },
  ],
  caption: `In 1991, Africa set itself a 34-year deadline. It ends in 2028. ⏳

The Abuja Treaty laid out 6 stages to one African economy:
1. Strengthen regional blocs ✅
2. Align tariffs ✅
3. Free trade areas in each bloc \u{1F7E1}
4. Continental customs union ❌
5. African common market ❌
6. Monetary union and one parliament ❌

The AfCFTA is the Abuja Treaty’s unfinished business.

\u{1F4AC} Yes or no: will Africa have a common market by 2028? Comment below.
\u{1F516} Save this for your next debate on African integration.`,
  tags: '#AfricasTalk #TheDailyPulse #AbujaTreaty #AfricanUnion #AfCFTA #RegionalIntegration',
},
{
  day: 65, slug: 'day-65-african-central-banks', framework: 'Central banking 101 with data',
  slides: [
    { t: 'cover', title: '54 countries. *42 currencies.* One big headache.', hook: 'How African central banks fight inflation, and why it’s so hard.' },
    { t: 'icons', title: 'A central bank has 3 jobs', items: [['chart', 'Keep prices stable', 'Fight inflation'], ['bank', 'Keep banks safe', 'Supervise the financial system'], ['coin', 'Manage the currency', 'Exchange rate and reserves'], ['', '', '']] , three: true },
    { t: 'bars', title: 'When inflation runs away', items: [['Ghana, Dec 2022', 54, '54%'], ['Egypt, Sep 2023', 38, '38%'], ['Nigeria, mid-2024', 34, '34%'], ['Target in most countries', 8, '3–8%']], note: 'Annual inflation at its recent peak.', src: 'National statistics offices' },
    { t: 'list', title: 'Their main tools', items: [['The policy rate', 'Raise it to cool prices, cut it to boost growth.'], ['Reserve requirements', 'How much cash banks must keep aside.'], ['FX intervention', 'Selling dollars to support the local currency.']] },
    { t: 'list', title: 'Why it’s harder in Africa', items: [['Imported inflation', 'Fuel and food are priced in dollars.'], ['Government borrowing', 'Pressure to finance budget deficits.'], ['Dollar shortages', 'Exports earn too few dollars for imports.']] },
    { t: 'statement', text: 'A strong currency isn’t printed. It’s *earned*, through exports.' },
    { t: 'cta', q: 'Which central bank in Africa do you trust most?', keyword: 'BANK' },
  ],
  caption: `54 countries. 42 currencies. One big headache. \u{1F4B1}

Every central bank has 3 jobs: keep prices stable, keep banks safe, manage the currency.

In Africa, it’s harder than anywhere:
→ Fuel and food are priced in dollars
→ Governments lean on central banks to fund deficits
→ Exports don’t earn enough dollars

Ghana hit 54% inflation. Egypt 38%. Nigeria 34%.

A strong currency isn’t printed. It’s earned, through exports.

\u{1F4AC} Which African central bank do you trust most? Comment below.
\u{1F516} Save and share with someone studying economics.`,
  tags: '#AfricasTalk #TheDailyPulse #CentralBanks #Inflation #MonetaryPolicy #AfricaEconomy',
},
{
  day: 66, slug: 'day-66-africa-energy-transition', framework: 'Paradox: rich in sun, short of power',
  slides: [
    { t: 'cover', title: 'The sunniest continent is *still in the dark*', hook: 'Africa’s energy paradox in 6 numbers.' },
    { t: 'stat', value: '600M', label: 'Africans live without electricity', body: 'That’s about 4 in 10 people on the continent.', viz: { type: 'people', k: 4, n: 10 }, src: 'IEA' },
    { t: 'bars', title: 'Best sun, least solar', items: [['Share of the world’s best solar resources', 60, '60%'], ['Share of the world’s solar panels', 1, '~1%']], src: 'IEA, Africa Energy Outlook 2022' },
    { t: 'stat', value: '70%', label: 'of the world’s cobalt comes from the DR Congo', body: 'The minerals for the world’s batteries are here. The factories mostly aren’t.', viz: { type: 'ring', pct: 70 }, src: 'USGS' },
    { t: 'stat', value: '300M', label: 'people to connect by 2030', body: 'Mission 300, led by the World Bank and the African Development Bank.', viz: { type: 'icon', icon: 'bolt' } },
    { t: 'statement', text: 'Africa shouldn’t just *power* the energy transition. It should *own* it.' },
    { t: 'cta', q: 'Solar, gas or hydro: what should power Africa?', keyword: 'ENERGY' },
  ],
  caption: `The sunniest continent is still in the dark. ☀️\u{1F50C}

→ 600 million Africans have no electricity
→ Africa has 60% of the world’s best solar resources, but ~1% of its solar panels
→ 70% of the world’s cobalt comes from the DR Congo
→ Mission 300 aims to connect 300 million people by 2030

Africa shouldn’t just power the energy transition. It should own it.

\u{1F4AC} Solar, gas or hydro: what should power Africa? Comment your pick.
➡️ Share with someone in energy.`,
  tags: '#AfricasTalk #TheDailyPulse #EnergyTransition #Solar #AfricaEnergy #CriticalMinerals',
},
{
  day: 67, slug: 'day-67-africa-debt-crisis', framework: 'How the trap works, step by step',
  slides: [
    { t: 'cover', title: 'Why Africa pays *more* to borrow than anyone else', hook: 'The debt trap, explained in 7 slides.' },
    { t: 'stat', value: '$1.8T', label: 'Africa’s public debt', body: 'It has grown much faster than the economies paying it back.', viz: { type: 'icon', icon: 'coin' }, src: 'UNCTAD, A World of Debt' },
    { t: 'bars', title: 'Same loan, different price', items: [['Germany', 1, '1x'], ['United States', 2, '2x'], ['African countries (avg.)', 8, 'up to 8x']], note: 'Average borrowing costs compared with Germany.', src: 'UNCTAD' },
    { t: 'roadmap', title: 'The debt spiral', items: [['1', 'A shock hits: Covid, oil, war', ''], ['2', 'The currency falls', ''], ['3', 'Dollar debts become bigger', ''], ['4', 'Interest eats the budget', ''], ['5', 'Health and schools get cut', '']], plain: true },
    { t: 'timeline', title: 'Recent defaults', items: [['2020', 'Zambia'], ['2022', 'Ghana'], ['2023', 'Ethiopia'], ['Lesson', 'Restructuring under the G20 *Common Framework* takes years']] },
    { t: 'statement', text: 'Debt isn’t the problem. *Expensive* debt spent on *non-productive* things is.' },
    { t: 'cta', q: 'Should Africa’s debt be cancelled or restructured?', keyword: 'DEBT' },
  ],
  caption: `Why does Africa pay more to borrow than anyone else? \u{1F4B8}

Africa’s public debt has reached $1.8 trillion, and African countries can pay up to 8x what Germany pays to borrow.

The spiral:
1. A shock hits
2. The currency falls
3. Dollar debts get bigger
4. Interest eats the budget
5. Health and schools get cut

Zambia (2020), Ghana (2022), Ethiopia (2023) all defaulted.

Debt isn’t the problem. Expensive debt spent on non-productive things is.

\u{1F4AC} Cancel or restructure? Comment your answer.
\u{1F516} Save this for your next policy debate.`,
  tags: '#AfricasTalk #TheDailyPulse #AfricaDebt #SovereignDebt #DevelopmentFinance #IMF',
},
{
  day: 68, slug: 'day-68-cbdcs-stablecoins-crypto', framework: 'Comparison table: 3 kinds of digital money',
  slides: [
    { t: 'cover', title: 'eNaira, USDT or Bitcoin: *which money wins Africa?*', hook: '3 kinds of digital money, compared simply.' },
    { t: 'table', title: '3 kinds of digital money', cols: ['CBDC', 'Stablecoin', 'Crypto'], rows: [['Issued by', 'Central bank', 'A company', 'No one'], ['Value', 'Local currency', 'Pegged to $', 'Market price'], ['Example', 'eNaira', 'USDT', 'Bitcoin'], ['Main risk', 'Low uptake', 'Issuer trust', 'Volatility']] },
    { t: 'stat', value: '2021', label: 'Nigeria launched the eNaira', body: 'It was Africa’s first central bank digital currency. Uptake stayed very low.', viz: { type: 'icon', icon: 'phone' } },
    { t: 'stat', value: '43%', label: 'of crypto volume in sub-Saharan Africa is stablecoins', body: 'People use them to hold dollars and pay across borders, not to speculate.', viz: { type: 'ring', pct: 43 }, src: 'Chainalysis, 2024' },
    { t: 'stat', value: '$900B+', label: 'moved through mobile money in sub-Saharan Africa in one year', body: 'Africa already leads the world in digital money. Crypto is building on that.', viz: { type: 'icon', icon: 'phone' }, src: 'GSMA, 2023' },
    { t: 'statement', text: 'Africans don’t want crypto for the hype. They want *a currency that holds its value*.' },
    { t: 'cta', q: 'CBDC, stablecoin or crypto: which would you hold?', keyword: 'MONEY' },
  ],
  caption: `eNaira, USDT or Bitcoin: which money wins Africa? \u{1F4F1}\u{1F4B0}

CBDC: issued by the central bank, in local currency (eNaira)
Stablecoin: issued by a company, pegged to the dollar (USDT)
Crypto: issued by no one, priced by the market (Bitcoin)

43% of crypto volume in sub-Saharan Africa is stablecoins. People want dollars that hold their value, and cheap cross-border payments.

\u{1F4AC} Which would you hold: CBDC, stablecoin or crypto?
\u{1F516} Save this simple comparison.

Not financial advice.`,
  tags: '#AfricasTalk #TheDailyPulse #CBDC #Stablecoins #Crypto #Fintech #AfricaFinance',
},
{
  day: 69, slug: 'day-69-cotonou-to-samoa', framework: 'History timeline: 60 years of EU–Africa deals',
  slides: [
    { t: 'cover', title: '60 years of Africa–Europe deals, *in one timeline*', hook: 'From Yaoundé to Cotonou to Samoa. What changed, and who gained.' },
    { t: 'timeline', title: 'The agreements', items: [['1963', 'Yaoundé Convention'], ['1975', 'Lomé Convention: one-way trade preferences'], ['2000', 'Cotonou Agreement: trade, aid and politics'], ['2023', 'Samoa Agreement replaces Cotonou']] },
    { t: 'stat', value: '79', label: 'countries in the African, Caribbean and Pacific group', body: '48 of them are in Africa.', viz: { type: 'grid', n: 79, k: 48 } },
    { t: 'versus', title: 'The big shift', left: { label: 'Lomé', items: ['Africa sells into Europe duty-free', 'Europe doesn’t ask the same back', 'Aid-led relationship'] }, right: { label: 'Cotonou & after', items: ['Reciprocal trade deals (EPAs)', 'Africa opens its markets too', 'Governance conditions'] } },
    { t: 'list', title: 'Why it matters now', items: [['EPAs vs AfCFTA', 'Deals with Europe must not undercut trade between Africans.'], ['Leverage', 'Africa negotiates better as a bloc than country by country.']] },
    { t: 'statement', text: 'Africa’s next deal with Europe should be a *partnership*, not a *preference*.' },
    { t: 'cta', q: 'Has the EU partnership helped Africa trade more?', keyword: 'EUROPE' },
  ],
  caption: `60 years of Africa–Europe deals in one timeline. \u{1F30D}\u{1F1EA}\u{1F1FA}

1963 Yaoundé → 1975 Lomé → 2000 Cotonou → 2023 Samoa

The big shift: Lomé gave Africa one-way access to Europe. Cotonou moved to reciprocal trade deals, so Africa had to open up too.

79 countries signed on. 48 are African.

The question now: do these deals help or hurt trade between Africans under the AfCFTA?

\u{1F4AC} Has the EU partnership helped Africa? Yes or no, and why.
\u{1F516} Save this timeline.`,
  tags: '#AfricasTalk #TheDailyPulse #CotonouAgreement #EUAfrica #Trade #AfCFTA',
},
{
  day: 70, slug: 'day-70-bretton-woods-and-africa', framework: 'Who was in the room',
  slides: [
    { t: 'cover', title: '44 countries built the world’s financial system. *4 were African.*', hook: 'Bretton Woods, 1944, and why it still matters for Africa.' },
    { t: 'stat', value: '4', label: 'African countries at Bretton Woods', body: 'Egypt, Ethiopia, Liberia and South Africa. Most of Africa was still colonised.', viz: { type: 'grid', n: 44, k: 4 } },
    { t: 'bars', title: 'Votes vs people at the IMF', items: [['Africa: share of world population', 18, '~18%'], ['Africa: share of IMF votes', 6.5, '~6.5%'], ['US: share of IMF votes', 16.5, '~16.5%']], note: 'Big decisions need 85%, so the US alone can block them.', src: 'IMF' },
    { t: 'icons', title: 'What Bretton Woods created', items: [['bank', 'The IMF', 'Lends to countries in crisis'], ['globe', 'The World Bank', 'Finances development'], ['coin', 'The dollar system', 'The US dollar at the centre'], ['', '', '']], three: true },
    { t: 'stat', value: '3rd', label: 'IMF board seat for sub-Saharan Africa', body: 'Added in 2024. A step, not a seat at the head of the table.', viz: { type: 'icon', icon: 'people' } },
    { t: 'statement', text: 'Africa follows rules it *didn’t write*. The next system must be written *with* it.' },
    { t: 'cta', q: 'Should Africa get more votes at the IMF?', keyword: 'VOTE' },
  ],
  caption: `In 1944, 44 countries built the world’s financial system. Only 4 were African. \u{1F3DB}️

Egypt, Ethiopia, Liberia and South Africa. The rest of Africa was still colonised.

80 years later:
→ Africa has ~18% of the world’s people
→ but ~6.5% of the votes at the IMF
→ the US alone (~16.5%) can block big decisions

Africa follows rules it didn’t write. The next system must be written with it.

\u{1F4AC} Should Africa get more votes at the IMF? Comment YES or NO.
➡️ Share with someone who follows global finance.`,
  tags: '#AfricasTalk #TheDailyPulse #BrettonWoods #IMF #WorldBank #GlobalFinance',
},
{
  day: 71, slug: 'day-71-demographic-dividend', framework: 'Countdown to 2050',
  slides: [
    { t: 'cover', title: 'By 2050, *1 in 4 people* on Earth will be African', hook: 'The biggest economic opportunity of the century, and the clock is running.' },
    { t: 'stat', value: '1 in 4', label: 'people on Earth will be African by 2050', body: 'The young Africans who will drive 2050’s economy are already born.', viz: { type: 'people', k: 1, n: 4 }, src: 'UN World Population Prospects' },
    { t: 'bars', title: 'Africa’s population', items: [['Today', 1.5, '1.5B'], ['2050', 2.5, '2.5B']], src: 'UN World Population Prospects 2024' },
    { t: 'stat', value: '19', label: 'is the median age in Africa', body: 'In Europe it’s about 44. Africa is the youngest continent on Earth.', viz: { type: 'icon', icon: 'people' } },
    { t: 'bars', title: 'The jobs gap', items: [['Young people entering work each year', 12, '10–12M'], ['Formal jobs created each year', 3, '~3M']], src: 'African Development Bank' },
    { t: 'list', title: 'What unlocks the dividend', items: [['Skills', 'Education that matches the jobs that exist.'], ['Jobs', 'Manufacturing and agro-processing at scale.'], ['Health', 'A healthy workforce is a productive one.']] },
    { t: 'cta', q: 'What should Africa invest in first for its youth?', keyword: 'YOUTH' },
  ],
  caption: `By 2050, 1 in 4 people on Earth will be African. \u{1F30D}

Median age: 19. Europe: 44.
Population: 1.5 billion today, 2.5 billion by 2050.

It’s the same engine that powered East Asia’s rise. But the jobs gap is real: 10–12 million young people enter work each year, and only about 3 million formal jobs are created.

Skills. Jobs. Health. The window is open now.

\u{1F4AC} What should Africa invest in first: skills, jobs or health?
\u{1F516} Save and share with a young African building something.`,
  tags: '#AfricasTalk #TheDailyPulse #DemographicDividend #AfricaYouth #Jobs #Agenda2063',
},
];
