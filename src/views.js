'use strict';
/** Server-rendered public pages. All dynamic values pass through `e()` (HTML escape) or `markdown()`. */
const config = require('./config');
const { escapeHtml: e, markdown, formatDate } = require('./util');

/* The A&P monogram: "A" and "P" in the text colour, the ampersand in brass, inside a thin frame. */
function mark(cls = 'mark', label) {
  return `<svg class="${cls}" viewBox="0 0 120 64" ${label ? `role="img" aria-label="${e(label)}"` : 'aria-hidden="true"'}>
    <rect class="f" x="2" y="2" width="116" height="60"/><text class="o" x="60" y="45" text-anchor="middle">A<tspan class="i">&amp;</tspan>P</text></svg>`;
}

function initials(name) {
  return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

function multiline(s) {
  return e(s).replace(/\n/g, '<br>');
}

function telHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return digits.length >= 8 ? `tel:${digits}` : null;
}

function navItems(s) {
  return [
    ['/services', 'Services'],
    ['/pricing', showPrices(s) ? 'Pricing' : 'Packages'],
    ['/how-we-work', 'How we work'],
    s._hasPosts && ['/insights', 'Insights'],
    s._hasTeam && ['/team', 'Team'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
  ].filter(Boolean);
}

function layout(s, { title, description, path = '/', body, ogType = 'website' }) {
  const pageTitle = title ? `${title} | ${s.firm_name}` : `${s.firm_name} | AI agents and workflow automation`;
  const desc = String(description || s.intro).slice(0, 300);
  const year = new Date().getUTCFullYear();
  const tel = telHref(s.phone);
  const social = [
    s.linkedin_url && ['LinkedIn', s.linkedin_url],
    s.instagram_url && ['Instagram', s.instagram_url],
    s.facebook_url && ['Facebook', s.facebook_url],
    s.tiktok_url && ['TikTok', s.tiktok_url],
  ].filter(Boolean).map(([n, u]) => `<a href="${e(u)}" rel="noopener" target="_blank">${n}</a>`).join(' · ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(pageTitle)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${e(config.siteUrl + path)}">
<meta property="og:title" content="${e(pageTitle)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${e(config.siteUrl + path)}">
<meta property="og:site_name" content="${e(s.firm_name)}">
<meta name="theme-color" content="#141C33">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/lato-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/lato-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
<script src="/js/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="${e(s.firm_name)}, home">
      ${mark('brand-mark')}
      <span class="word"><b>Akouete</b><span>&amp; Partners</span></span>
    </a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav"><span class="sr-only">Menu</span><span aria-hidden="true"></span></button>
    <nav id="site-nav" class="site-nav" aria-label="Main">
      <ul>
        ${navItems(s).map(([href, label]) => `<li><a href="${href}"${path.startsWith(href) ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}
      </ul>
      <a class="btn btn-small" href="/book">Book a discovery call</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-brand">${mark('footer-mark')} ${e(s.firm_name)}</p>
      <p class="footer-tag">${e(s.tagline)}</p>
      ${social ? `<p>${social}</p>` : ''}
    </div>
    <div>
      <h2>Office</h2>
      <address>${multiline(s.address)}</address>
      <p>${e(s.office_hours)}</p>
    </div>
    <div>
      <h2>Contact</h2>
      <p><a href="mailto:${e(s.email)}">${e(s.email)}</a><br>${tel ? `<a href="${e(tel)}">${e(s.phone)}</a>` : e(s.phone)}</p>
      <p><a href="/contact">Send a message →</a></p>
    </div>
    <div>
      <h2>The Monday Prompt</h2>
      <p class="footer-small">Practical AI for businesses, every Monday. One idea, one real example, one tool.</p>
      <form class="subscribe-form" data-endpoint="/api/subscribe" novalidate>
        <div class="sub-names">
          <label for="sub-first" class="sr-only">First name</label><input id="sub-first" name="first_name" placeholder="First name" required maxlength="60" autocomplete="given-name">
          <label for="sub-last" class="sr-only">Last name</label><input id="sub-last" name="last_name" placeholder="Last name" required maxlength="60" autocomplete="family-name">
        </div>
        <label for="sub-email" class="sr-only">Email address</label>
        <div class="inline-field">
          <input id="sub-email" name="email" type="email" placeholder="you@company.com" required autocomplete="email">
          <button class="btn btn-small btn-light" type="submit">Subscribe</button>
        </div>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© ${year} ${e(s.firm_name)}, ${e(String(s.address).split('\n').pop())}</p>
    <p><a href="/privacy">Privacy</a> · <a href="/admin/">Team sign-in</a></p>
  </div>
</footer>
</body>
</html>`;
}

function heroStats(raw) {
  const stats = String(raw || '').split('\n').map((l) => l.split('|')).filter((p) => p.length === 2 && p[0].trim());
  if (!stats.length) return '';
  return `<dl class="hero-stats">${stats.slice(0, 4).map(([v, l]) => `<div><dt>${e(l.trim())}</dt><dd>${e(v.trim())}</dd></div>`).join('')}</dl>`;
}

/* Abstract light-trail artwork for dark hero bands (no photos needed). Deterministic, so pages cache well. */
let artSeq = 0;
function heroArt() {
  const gid = `glow${++artSeq % 1000}`;
  const colours = ['#C4A052', '#6F8FE0', '#9FB0E6', '#E8D49A', '#3E5BB8'];
  let paths = '';
  for (let i = 0; i < 34; i++) {
    const y0 = 980 - i * 9, y1 = 160 + i * 17, c1 = 520 - i * 30, c2 = 260 + i * 22;
    const w = (i % 5 === 0 ? 2.2 : 1.1).toFixed(1), o = (0.18 + (i % 7) * 0.08).toFixed(2);
    paths += `<path d="M-120 ${y0} C 420 ${c1}, 860 ${c2 + 420}, 1560 ${y1}" stroke="${colours[i % colours.length]}" stroke-width="${w}" stroke-opacity="${o}"/>`;
  }
  return `<svg class="hero-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs><radialGradient id="${gid}" cx="72%" cy="38%" r="65%"><stop offset="0" stop-color="#2B3F86"/><stop offset=".55" stop-color="#18234A"/><stop offset="1" stop-color="#0B1022"/></radialGradient><linearGradient id="${gid}f" x1="0" x2="1" y1="0" y2="0"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#fff"/></linearGradient><mask id="${gid}m"><rect width="1440" height="900" fill="url(#${gid}f)"/></mask></defs>
    <rect width="1440" height="900" fill="url(#${gid})"/>
    <g fill="none" stroke-linecap="round" mask="url(#${gid}m)"><g transform="translate(430 -40)">${paths}</g></g>
    <g fill="none" stroke-width="22" opacity=".14"><path d="M930 820 L1170 300 L1410 820" stroke="#EDEEF2"/><path d="M1060 820 L1170 590 L1280 820" stroke="#C4A052"/></g>
  </svg>`;
}

function tag(text) {
  return text ? `<p class="tag">${e(text)}</p>` : '';
}

function pageHero(eyebrow, title, lede) {
  return `<section class="page-hero dark-band">${heroArt()}<div class="wrap">
    ${tag(eyebrow)}
    <h1>${e(title)}</h1>
    ${lede ? `<p class="lede ruled">${e(lede)}</p>` : ''}
  </div></section>`;
}

function tabTitle(text) {
  return `<h2 class="tab-title">${e(text)}</h2>`;
}

const TILE_STYLES = ['tile-white', 'tile-indigo', 'tile-slate', 'tile-gradient', 'tile-blue', 'tile-white'];
function serviceCards(services) {
  return `<ul class="mosaic">${services.map((sv, i) => `
    <li class="tile ${TILE_STYLES[i % TILE_STYLES.length]}">
      <p class="tile-label">Service ${String(i + 1).padStart(2, '0')}</p>
      <h3><a href="/services/${e(sv.slug)}">${e(sv.title)}</a></h3>
      <p class="ruled">${e(sv.summary)}</p>
      <span class="tile-arrow" aria-hidden="true"></span>
    </li>`).join('')}</ul>`;
}

/** Whether prices appear on the public site (Site settings → "Show prices on the website"). */
function showPrices(s) {
  return String(s.show_prices || 'yes').toLowerCase() !== 'no';
}

/* Prices per currency. Each package stores round list prices per currency (not live
   conversions); with more than one currency below, visitors get a switch. */
// Display order of the currency switch; the first one is shown by default.
const CURRENCIES = [
  ['USD', 'USD', (n) => `USD\u00a0${n.toLocaleString('en-US')}`],
  ['EUR', 'Euro', (n) => `€${n.toLocaleString('en-US')}`],
  ['XOF', 'FCFA', (n) => `${n.toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g, '\u202f')}\u00a0FCFA`],
  ['NGN', 'Naira', (n) => `₦${n.toLocaleString('en-US')}`],
  ['GHS', 'Cedi', (n) => `GH₵${n.toLocaleString('en-US')}`],
];

function packagePrices(p) {
  const amounts = { XOF: p.price_xof, NGN: p.price_ngn, GHS: p.price_ghs, EUR: p.price_eur,
    USD: p.currency === 'USD' && p.price_cents ? Math.round(p.price_cents / 100) : null };
  return CURRENCIES.filter(([code]) => amounts[code]).map(([code, , fmt]) =>
    [code, `${p.price_from ? '<small>From</small> ' : ''}<span class="n">${e(fmt(amounts[code]))}</span>${p.price_period === 'month' ? ' <small>/ month</small>' : ''}`]);
}

function displayCurrency(s, available) {
  const want = String(s.price_currency || 'USD').toUpperCase();
  return available.includes(want) ? want : available[0];
}

function currencySwitch(s, packages) {
  if (!showPrices(s)) return '';
  const used = CURRENCIES.filter(([code]) => packages.some((p) => !p.price_label && packagePrices(p).some(([c]) => c === code)));
  if (used.length < 2) return '';
  const current = displayCurrency(s, used.map(([c]) => c));
  return `<div class="cur-switch" role="group" aria-label="Show prices in">
    <span>Show prices in</span>${used.map(([code, label]) => `<button type="button" data-cur="${code}" aria-pressed="${code === current}">${label}</button>`).join('')}
  </div>`;
}

function priceHtml(p, s) {
  if (!showPrices(s)) return 'Fixed price, quoted after a call';
  if (p.price_label) return e(p.price_label);
  const list = packagePrices(p);
  if (!list.length) return 'Price on request';
  const current = displayCurrency(s, list.map(([c]) => c));
  return list.map(([code, html]) => `<span class="amt" data-cur="${code}"${code === current ? '' : ' hidden'}>${html}</span>`).join('');
}

function packageCards(packages, s) {
  if (!packages.length) return '';
  return `<ul class="price-grid">${packages.map((p) => `
    <li class="price-card${p.highlighted ? ' featured' : ''}">
      ${p.highlighted ? '<p class="tag">Start here</p>' : ''}
      <h3>${e(p.name)}</h3>
      <p class="price">${priceHtml(p, s)}</p>
      ${p.duration_label ? `<p class="duration">${e(p.duration_label)}</p>` : ''}
      <p class="muted">${e(p.tagline)}</p>
      <ul class="ticks">${String(p.features || '').split('\n').map((f) => f.trim()).filter(Boolean).map((f) => `<li>${e(f)}</li>`).join('')}</ul>
      <a class="btn${p.highlighted ? '' : ' btn-outline'} btn-block" href="/book?package=${p.id}">${p.billing_type === 'pilot' ? 'Start with a pilot' : `Talk to us about ${e(p.name)}`}</a>
    </li>`).join('')}</ul>`;
}

const PILOT_STEPS = [
  ['Days 1–2', 'Discover', 'We map one workflow with the people who run it today, agree the success measure and get access to the tools and data involved.'],
  ['Days 3–9', 'Build', 'We build the agent or automation on proven tools, connected to your email, WhatsApp, spreadsheets, CRM or accounting software.'],
  ['Days 10–12', 'Test', 'Your team uses it on real work. We measure time saved and error rates against the baseline and fix what gets in the way.'],
  ['Days 13–14', 'Decide', 'You get the working workflow, documentation and results. Keep it as is, scale it to more teams, or stop: your choice.'],
];

function pilotSteps(compact) {
  return `<ol class="steps${compact ? '' : ' steps-wide timeline'}">${PILOT_STEPS.map(([when, what, text]) => `
    <li><p class="when">${when}</p><h3>${what}</h3><p>${text}</p></li>`).join('')}</ol>`;
}

const USE_CASES = [
  ['Customer service', 'A WhatsApp and web assistant that answers common questions in French and English, books appointments and hands over to a person when needed.'],
  ['Sales follow-up', 'Leads from forms, calls and social media captured in your CRM, qualified, and followed up automatically the same day.'],
  ['Finance operations', 'Invoices and receipts read, coded and entered into your accounting system; payment reminders sent on schedule.'],
  ['Documents and compliance', 'Contracts, KYC files and reports drafted, checked against a checklist, and filed, with a person signing off.'],
  ['Reporting', 'Weekly management reports built from your spreadsheets and systems and delivered to your inbox, with the numbers explained.'],
  ['Internal knowledge', 'An assistant that answers staff questions from your own policies, price lists and procedures.'],
];

function useCases() {
  return `<ul class="usecases">${USE_CASES.map(([t, d], i) => `<li><p class="tile-label">Use case ${String(i + 1).padStart(2, '0')}</p><strong>${e(t)}</strong><span class="ruled">${e(d)}</span></li>`).join('')}</ul>`;
}

function personCard(p) {
  return `<li class="person">
    ${p.photo_url
      ? `<img class="avatar" src="${e(p.photo_url)}" alt="" loading="lazy" width="72" height="72">`
      : `<span class="avatar avatar-initials" aria-hidden="true">${e(initials(p.name))}</span>`}
    <div><h3><a href="/team/${e(p.slug)}">${e(p.name)}</a></h3><p class="muted">${e(p.position)}</p></div>
  </li>`;
}

function postCards(posts) {
  if (!posts.length) return '<p class="muted">New articles are on the way.</p>';
  return `<ul class="post-list">${posts.map((p) => `
    <li class="post-item">
      <p class="post-meta"><time datetime="${e(p.published_at)}">${e(formatDate(p.published_at))}</time>${p.author_name ? ` · ${e(p.author_name)}` : ''}</p>
      <h3><a href="/insights/${e(p.slug)}">${e(p.title)}</a></h3>
      <p>${e(p.excerpt)}</p>
    </li>`).join('')}</ul>`;
}

function ctaBand() {
  return `<section class="cta-band dark-band">${heroArt()}<div class="wrap cta-inner">
    <div><h2>Which process costs you the most time?</h2><p>Tell us in a 30-minute discovery call. You leave with a clear view of what AI can and can't do for it, and a fixed price for a pilot.</p></div>
    <div class="cta-actions"><a class="btn btn-arrow" href="/book">Book a discovery call</a><a class="btn btn-ghost-light" href="/contact">Send a message</a></div>
  </div></section>`;
}

/* ---------------------------------------------------------------- pages */

function home(s, { services, packages, posts }) {
  return layout(s, {
    path: '/',
    body: `
<section class="hero dark-band">${heroArt()}<div class="wrap hero-inner">
  <div class="hero-copy">
    <h1>${e(s.headline)}</h1>
    <p class="lede ruled">${e(s.intro)}</p>
    <div class="hero-actions"><a class="btn btn-arrow" href="/book">Book a discovery call</a><a class="btn btn-ghost-light" href="/pricing">See pricing</a></div>
  </div>
</div>
<div class="wrap">${heroStats(s.hero_stats)}</div>
<a class="scroll-cue" href="#what-we-do" aria-label="Scroll to what we do"><span></span><span></span><span></span></a>
</section>

<section class="section section-grey" id="what-we-do"><div class="wrap">
  ${tabTitle('What we do')}
  <p class="lede section-lede">We put AI to work on the jobs that slow your team down.</p>
  ${serviceCards(services)}
</div></section>

<section class="section dark-band timeline-band">${heroArt()}<div class="wrap">
  ${tag('The two-week pilot')}
  <h2>Proof before commitment</h2>
  <p class="lede ruled">Every client starts with one workflow and a fixed price. In two weeks you see real results on real work, then decide.</p>
  ${pilotSteps(false)}
</div></section>

<section class="section section-grey"><div class="wrap">
  ${tabTitle('Where it pays back')}
  <p class="lede section-lede">Typical first workflows. We'll recommend the best place to start in your discovery call.</p>
  ${useCases()}
</div></section>

${packages.length ? `<section class="section"><div class="wrap">
  <div class="section-head row">${tabTitle('Clear packages, agreed up front')}<a class="more" href="/pricing">Full pricing</a></div>
  ${currencySwitch(s, packages)}
  ${packageCards(packages, s)}
</div></section>` : ''}

${posts.length ? `<section class="section section-grey"><div class="wrap">
  <div class="section-head row">${tabTitle('Insights')}<a class="more" href="/insights">All insights</a></div>
  ${postCards(posts)}
</div></section>` : ''}
${ctaBand()}`,
  });
}

function servicesIndex(s, services) {
  return layout(s, {
    title: 'Services', path: '/services', description: 'AI agents, workflow automation, business operations, AI and systems project management, and AI consulting and training for African businesses.',
    body: `${pageHero('Services', 'What we build', 'Practical AI that runs inside the tools your team already uses: WhatsApp, email, spreadsheets, your CRM and your accounting system.')}
<section class="section"><div class="wrap">${serviceCards(services)}</div></section>
<section class="section section-tint"><div class="wrap split">
  <div><p class="eyebrow">Examples</p><h2>Typical first workflows</h2></div>${useCases()}
</div></section>${ctaBand()}`,
  });
}

function serviceDetail(s, sv, others) {
  return layout(s, {
    title: sv.title, path: `/services/${sv.slug}`, description: sv.summary,
    body: `${pageHero('Services', sv.title, sv.summary)}
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(sv.body)}</article>
  <aside class="aside">
    <div class="aside-card"><h2>Start with a pilot</h2><p>Two weeks, one workflow, a fixed price agreed before we start.</p>
      <a class="btn btn-block" href="/book?service=${sv.id}">Book a discovery call</a>
      <a class="btn btn-ghost btn-block" href="/contact?service=${sv.id}">Send a message</a></div>
    ${others.length ? `<div class="aside-card"><h2>Other services</h2><ul class="link-list">${others.map((o) => `<li><a href="/services/${e(o.slug)}">${e(o.title)}</a></li>`).join('')}</ul></div>` : ''}
  </aside>
</div></section>`,
  });
}

const FAQ = [
  ['What do we need to have in place?', 'A process someone does by hand every week, the person who does it, and access to the tools involved. No data science team is needed.'],
  ['Which AI tools do you use?', 'We choose per job: models from Anthropic (Claude), OpenAI or Google, connected with automation platforms such as Make or n8n. You own the accounts and the workflows we build.'],
  ['What about our data?', 'We sign an NDA and a data processing agreement before we start, use the minimum data needed, and follow the data protection laws of Togo, Ghana and Nigeria.'],
  ['Do you work in French?', 'Yes. We work in French and English, and the assistants we build can answer customers in both.'],
  ['How do we pay?', 'In US dollars, euros, FCFA, naira or cedis: by mobile money (such as Flooz, Mixx by Yas, MTN MoMo, Orange Money or Wave), bank transfer, or card. Starter and pilots are invoiced 50% at kickoff and 50% on hand-over.'],
];

function pricing(s, packages) {
  return layout(s, {
    title: 'Pricing', path: '/pricing', description: 'Fixed-price AI pilots, builds and monthly support.',
    body: `${showPrices(s)
    ? pageHero('Pricing', 'Simple, fixed prices', 'Start with the all-in Starter, or test a bigger workflow with a two-week pilot. Prices in US dollars, euros, FCFA, naira or cedis.')
    : pageHero('Packages', 'Start small, scale what works', 'Every package has a fixed price, agreed in writing after a 30-minute discovery call. No hourly surprises.')}
<section class="section"><div class="wrap">${currencySwitch(s, packages)}${packageCards(packages, s) || '<p class="muted">Pricing is being updated. Book a call for a quote.</p>'}
<p class="muted small center">Prices exclude VAT where it applies. You are invoiced in the currency you choose, and can pay by bank transfer, card or mobile money.</p></div></section>
<section class="section section-tint"><div class="wrap split">
  <div><p class="eyebrow">Questions</p><h2>Before you ask</h2></div>
  <dl class="faq">${FAQ.map(([q, a]) => `<div><dt>${e(q)}</dt><dd>${e(a)}</dd></div>`).join('')}</dl>
</div></section>${ctaBand()}`,
  });
}

function howWeWork(s) {
  return layout(s, {
    title: 'How we work', path: '/how-we-work', description: 'How a two-week AI pilot works, from discovery to hand-over.',
    body: `${pageHero('How we work', 'From one workflow to a working pilot in two weeks', 'A short, structured engagement with a clear measure of success, agreed before we start.')}
<section class="section"><div class="wrap">${pilotSteps(false)}</div></section>
<section class="section section-tint"><div class="wrap split">
  <div><p class="eyebrow">Principles</p><h2>What you can expect from us</h2></div>
  <ul class="usecases">
    <li><strong>A fixed price</strong><span>Agreed in writing before work starts. No hourly surprises.</span></li>
    <li><strong>A measured result</strong><span>We agree the baseline and the target on day one and report against them on day fourteen.</span></li>
    <li><strong>You stay in control</strong><span>A person approves anything that matters. You own the accounts, the data and the workflows.</span></li>
    <li><strong>Built to be run by your team</strong><span>Documentation and training are part of every hand-over, in French or English.</span></li>
  </ul>
</div></section>${ctaBand()}`,
  });
}

function teamIndex(s, team) {
  return layout(s, {
    title: 'Team', path: '/team', description: `The team at ${s.firm_name}.`,
    body: `${pageHero('Team', 'The people you will work with', null)}
<section class="section"><div class="wrap"><ul class="people-grid">${team.map(personCard).join('')}</ul></div></section>${ctaBand()}`,
  });
}

function teamDetail(s, p, posts) {
  return layout(s, {
    title: p.name, path: `/team/${p.slug}`, description: `${p.name}, ${p.position} at ${s.firm_name}.`,
    body: `<section class="page-hero dark-band">${heroArt()}<div class="wrap profile-head">
      ${p.photo_url ? `<img class="avatar avatar-lg" src="${e(p.photo_url)}" alt="" width="140" height="140">` : `<span class="avatar avatar-lg avatar-initials" aria-hidden="true">${e(initials(p.name))}</span>`}
      <div><p class="eyebrow">Team</p><h1>${e(p.name)}</h1><p class="lede">${e(p.position)}</p>
      ${p.email ? `<p><a href="mailto:${e(p.email)}">${e(p.email)}</a></p>` : ''}</div>
    </div></section>
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(p.bio)}</article>
  <aside class="aside">${posts.length ? `<div class="aside-card"><h2>Recent insights</h2><ul class="link-list">${posts.map((x) => `<li><a href="/insights/${e(x.slug)}">${e(x.title)}</a></li>`).join('')}</ul></div>` : ''}
    <div class="aside-card"><h2>Work with ${e(p.name.split(' ')[0])}</h2><a class="btn btn-block" href="/book">Book a discovery call</a></div></aside>
</div></section>`,
  });
}

function insightsIndex(s, posts, { page, pages }) {
  const pager = pages > 1 ? `<nav class="pager" aria-label="Pagination">
    ${page > 1 ? `<a href="/insights?page=${page - 1}">← Newer</a>` : '<span></span>'}
    <span>Page ${page} of ${pages}</span>
    ${page < pages ? `<a href="/insights?page=${page + 1}">Older →</a>` : '<span></span>'}</nav>` : '';
  return layout(s, {
    title: 'Insights', path: '/insights', description: `Notes on practical AI from ${s.firm_name}.`,
    body: `${pageHero('Insights', 'Practical AI, explained', 'Short notes on what works when African businesses put AI to work.')}
<section class="section"><div class="wrap narrow">${postCards(posts)}${pager}</div></section>`,
  });
}

function insightDetail(s, p) {
  return layout(s, {
    title: p.title, path: `/insights/${p.slug}`, description: p.excerpt, ogType: 'article',
    body: `<article>
<section class="page-hero dark-band">${heroArt()}<div class="wrap narrow">
  <p class="tag"><a href="/insights">Insights</a></p>
  <h1>${e(p.title)}</h1>
  <p class="post-meta"><time datetime="${e(p.published_at)}">${e(formatDate(p.published_at))}</time>${p.author_name ? ` · ${p.author_slug ? `<a href="/team/${e(p.author_slug)}">${e(p.author_name)}</a>` : e(p.author_name)}` : ''}</p>
</div></section>
<section class="section"><div class="wrap narrow prose">
  ${p.excerpt ? `<p class="lede">${e(p.excerpt)}</p>` : ''}
  ${markdown(p.body)}
  <hr>
  <p class="muted">Want to try this in your business? <a href="/book">Book a discovery call</a>.</p>
</div></section></article>`,
  });
}

function about(s) {
  return layout(s, {
    title: 'About', path: '/about',
    body: `${pageHero('About', `About ${s.firm_name}`, s.tagline)}
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(s.about)}</article>
  <aside class="aside"><div class="aside-card"><h2>At a glance</h2>
    <dl class="facts"><dt>Offices</dt><dd>Lome, Nairobi, Cairo and Abuja</dd><dt>Markets</dt><dd>Togo, Ghana, Nigeria and across Africa</dd><dt>Languages</dt><dd>French, English</dd><dt>Hours</dt><dd>${e(s.office_hours)}</dd></dl>
  </div></aside>
</div></section>${ctaBand()}`,
  });
}

function nameFields(prefix) {
  return `<div class="field"><label for="${prefix}-first">First name *</label><input id="${prefix}-first" name="first_name" required maxlength="60" autocomplete="given-name"></div>
      <div class="field"><label for="${prefix}-last">Last name *</label><input id="${prefix}-last" name="last_name" required maxlength="60" autocomplete="family-name"></div>`;
}

/* A required dropdown: the visitor must pick a value; "Not sure yet" is a valid answer. */
function choiceOptions(list, selected, labelKey) {
  const sel = Number(selected) || 0;
  return `<option value="" disabled${sel ? '' : ' selected'}>Choose one</option><option value="unsure">Not sure yet</option>`
    + list.map((x) => `<option value="${x.id}"${x.id === sel ? ' selected' : ''}>${e(x[labelKey])}</option>`).join('');
}

function contact(s, services, packages, q) {
  return layout(s, {
    title: 'Contact', path: '/contact',
    body: `${pageHero('Contact', 'Tell us about the work you want to automate', 'We reply within two working days. Prefer to talk? Book a 30-minute discovery call instead.')}
<section class="section"><div class="wrap split-wide">
  <form class="form card" data-endpoint="/api/inquiries" novalidate>
    <div class="grid-2">
      ${nameFields('c')}
      <div class="field"><label for="c-email">Work email *</label><input id="c-email" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label for="c-company">Company *</label><input id="c-company" name="company" required maxlength="160" autocomplete="organization"></div>
      <div class="field"><label for="c-phone">Phone / WhatsApp *</label><input id="c-phone" name="phone" type="tel" required maxlength="30" autocomplete="tel"></div>
      <div class="field"><label for="c-service">What you're interested in *</label><select id="c-service" name="service_id" required>${choiceOptions(services, q.service, 'title')}</select></div>
      <div class="field"><label for="c-package">Package *</label><select id="c-package" name="package_id" required>${choiceOptions(packages, q.package, 'name')}</select></div>
    </div>
    <div class="field"><label for="c-message">Which process would you like to improve? *</label><textarea id="c-message" name="message" rows="6" required maxlength="5000" placeholder="For example: we answer 200 WhatsApp messages a day by hand, mostly about prices and delivery times."></textarea></div>
    <div class="field checkbox"><input id="c-consent" name="consent" type="checkbox" required><label for="c-consent">I agree to ${e(s.firm_name)} using my details to reply to this message, as described in the <a href="/privacy">privacy notice</a>. *</label></div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit">Send message</button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>
  <aside class="aside">
    <div class="aside-card"><h2>Book directly</h2><p>A 30-minute call with a partner, straight into our calendar.</p><a class="btn btn-block" href="/book">Book a discovery call</a></div>
    <div class="aside-card"><h2>Reach us</h2><p><a href="mailto:${e(s.email)}">${e(s.email)}</a><br>${telHref(s.phone) ? `<a href="${e(telHref(s.phone))}">${e(s.phone)}</a>` : e(s.phone)}</p>
      <address>${multiline(s.address)}</address></div>
  </aside>
</div></section>`,
  });
}

function bookingForm(s, services, packages, q) {
  return `<form class="form card" data-endpoint="/api/appointments" data-kind="booking" novalidate>
    <div class="grid-2">
      ${nameFields('b')}
      <div class="field"><label for="b-email">Work email *</label><input id="b-email" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label for="b-company">Company *</label><input id="b-company" name="company" required maxlength="160" autocomplete="organization"></div>
      <div class="field"><label for="b-phone">Phone / WhatsApp *</label><input id="b-phone" name="phone" type="tel" required maxlength="30" autocomplete="tel"></div>
      <div class="field"><label for="b-service">Topic *</label><select id="b-service" name="service_id" required>${choiceOptions(services, q.service, 'title')}</select></div>
      <div class="field"><label for="b-package">Package *</label><select id="b-package" name="package_id" required>${choiceOptions(packages, q.package, 'name')}</select></div>
      <div class="field"><label for="b-date">Preferred date *</label><input id="b-date" name="date" type="date" required></div>
      <div class="field"><label for="b-time">Preferred time *</label><select id="b-time" name="time" required>
        ${['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'].map((t) => `<option>${t}</option>`).join('')}
      </select><p class="hint">In your local time zone.</p></div>
    </div>
    <fieldset class="field"><legend>Format *</legend>
      <div class="radio-row">
        <label><input type="radio" name="mode" value="video" checked required> Video call</label>
        <label><input type="radio" name="mode" value="phone"> Phone / WhatsApp</label>
        <label><input type="radio" name="mode" value="in_person"> In person</label>
      </div></fieldset>
    <div class="field"><label for="b-notes">Which process would you like to discuss? *</label><textarea id="b-notes" name="notes" rows="4" required maxlength="3000"></textarea></div>
    <div class="field checkbox"><input id="b-consent" name="consent" type="checkbox" required><label for="b-consent">I agree to the <a href="/privacy">privacy notice</a>. *</label></div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit">Request a call</button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>`;
}

function book(s, services, packages, q) {
  const embed = /^https:\/\/(cal\.com|app\.cal\.com|calendly\.com)\//.test(s.booking_url || '');
  // Cal.com shows a clean, frameable calendar with embed=true.
  const frameUrl = embed && /^https:\/\/(app\.)?cal\.com\//.test(s.booking_url)
    ? `${s.booking_url}${s.booking_url.includes('?') ? '&' : '?'}embed=true&theme=light` : s.booking_url;
  return layout(s, {
    title: 'Book a discovery call', path: '/book',
    body: `${pageHero('Discovery call', 'Book a 30-minute discovery call', 'Tell us about one process you would like to improve. You leave with a clear recommendation and, if it fits, a fixed price for a pilot.')}
<section class="section"><div class="wrap split-wide">
  <div>
    ${embed ? `<div class="cal"><iframe src="${e(frameUrl)}" title="Book a discovery call with ${e(s.firm_name)}" loading="lazy"></iframe></div>
    <details class="alt-form"><summary>Can't see a time that suits you? Request one instead.</summary>${bookingForm(s, services, packages, q)}</details>` : bookingForm(s, services, packages, q)}
  </div>
  <aside class="aside"><div class="aside-card"><h2>In the call</h2>
    <ol class="steps steps-compact"><li><p>You describe the process and what it costs you today.</p></li>
    <li><p>We tell you honestly whether AI is the right fix, and what it would take.</p></li>
    <li><p>If it fits, we send a fixed-price pilot proposal within two working days.</p></li></ol>
  </div></aside>
</div></section>`,
  });
}

function privacy(s) {
  return layout(s, {
    title: 'Privacy notice', path: '/privacy',
    body: `${pageHero('Legal', 'Privacy notice', null)}
<section class="section"><div class="wrap narrow prose">
<p>${e(s.firm_name)} ("we") protects your personal data in line with Togo's personal data protection law and, where they apply, the data protection laws of Ghana and Nigeria. This notice explains what we collect through this website and why.</p>
<h2>What we collect</h2>
<ul><li>The details you send in our contact and booking forms: name, contact details, company and your message.</li>
<li>Your email address if you subscribe to our newsletter.</li>
<li>Basic technical logs (IP address, browser) needed to run and secure the site.</li></ul>
<h2>How we use it</h2>
<p>To reply to you, arrange calls, prepare proposals, send the newsletter you asked for, and meet our legal obligations. We do not sell your data.</p>
<h2>Business contacts</h2>
<p>We may contact business decision-makers whose work contact details are publicly available, about services relevant to their role. Every such email says how to opt out, and we stop immediately when asked.</p>
<h2>How long we keep it</h2>
<p>Enquiries that don't lead to work are deleted after 24 months. Client records are kept as long as accounting and tax rules require.</p>
<h2>Your rights</h2>
<p>You can ask to see, correct or delete your data, or object to how we use it, by emailing <a href="mailto:${e(s.email)}">${e(s.email)}</a>. Every newsletter has an unsubscribe link.</p>
<h2>Cookies</h2>
<p>The public site uses no tracking or advertising cookies. A strictly necessary session cookie is used only when our team signs in.</p>
</div></section>`,
  });
}

function message(s, { title, text, status = 200 }) {
  return {
    status,
    html: layout(s, {
      title, path: '/',
      body: `${pageHero(status === 404 ? 'Error 404' : status >= 500 ? 'Error' : '', title, text)}
<section class="section"><div class="wrap"><a class="btn" href="/">Back to home</a></div></section>`,
    }),
  };
}

module.exports = {
  home, servicesIndex, serviceDetail, pricing, howWeWork, teamIndex, teamDetail, insightsIndex, insightDetail,
  about, contact, book, privacy, message,
};
