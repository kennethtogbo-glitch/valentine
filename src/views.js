'use strict';
/** Server-rendered public pages. All dynamic values pass through `e()` (HTML escape) or `markdown()`. */
const config = require('./config');
const { escapeHtml: e, markdown, formatDate } = require('./util');

const NAV = [
  ['/', 'Home'],
  ['/services', 'Services'],
  ['/team', 'People'],
  ['/insights', 'Insights'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

function initials(name) {
  return String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

function multiline(s) {
  return e(s).replace(/\n/g, '<br>');
}

function layout(s, { title, description, path = '/', body, ogType = 'website' }) {
  const pageTitle = title ? `${title} · ${s.firm_name}` : `${s.firm_name} — ${s.tagline}`;
  const desc = description || s.intro;
  const year = new Date().getUTCFullYear();
  const social = [
    s.linkedin_url && `<a href="${e(s.linkedin_url)}" rel="noopener" target="_blank">LinkedIn</a>`,
    s.twitter_url && `<a href="${e(s.twitter_url)}" rel="noopener" target="_blank">X / Twitter</a>`,
  ].filter(Boolean).join(' · ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(pageTitle)}</title>
<meta name="description" content="${e(String(desc).slice(0, 300))}">
<link rel="canonical" href="${e(config.siteUrl + path)}">
<meta property="og:title" content="${e(pageTitle)}">
<meta property="og:description" content="${e(String(desc).slice(0, 300))}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${e(config.siteUrl + path)}">
<meta name="theme-color" content="#0f2e2a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/css/site.css">
<script src="/js/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="${e(s.firm_name)} home">
      <span class="brand-mark" aria-hidden="true">A</span>
      <span class="brand-name">${e(s.firm_name)}</span>
    </a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav"><span class="sr-only">Menu</span><span aria-hidden="true"></span></button>
    <nav id="site-nav" class="site-nav" aria-label="Main">
      <ul>
        ${NAV.map(([href, label]) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return `<li><a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a></li>`;
        }).join('')}
      </ul>
      <a class="btn btn-small" href="/book">Book a consultation</a>
    </nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <p class="footer-brand">${e(s.firm_name)}</p>
      <p>${e(s.tagline)}</p>
      ${social ? `<p>${social}</p>` : ''}
    </div>
    <div>
      <h2>Visit</h2>
      <address>${multiline(s.address)}</address>
      <p>${e(s.office_hours)}</p>
    </div>
    <div>
      <h2>Contact</h2>
      <p><a href="mailto:${e(s.email)}">${e(s.email)}</a><br><a href="tel:${e(s.phone.replace(/[^\d+]/g, ''))}">${e(s.phone)}</a></p>
      <p><a href="/contact">Send an inquiry →</a></p>
    </div>
    <div>
      <h2>Insights by email</h2>
      <form class="subscribe-form" data-endpoint="/api/subscribe" novalidate>
        <label for="sub-email" class="sr-only">Email address</label>
        <div class="inline-field">
          <input id="sub-email" name="email" type="email" placeholder="you@company.com" required autocomplete="email">
          <button class="btn btn-small" type="submit">Subscribe</button>
        </div>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© ${year} ${e(s.firm_name)}. All rights reserved.</p>
    <p><a href="/privacy">Privacy</a> · <a href="/admin/">Staff sign-in</a></p>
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

function pageHero(eyebrow, title, lede) {
  return `<section class="page-hero"><div class="wrap">
    ${eyebrow ? `<p class="eyebrow">${e(eyebrow)}</p>` : ''}
    <h1>${e(title)}</h1>
    ${lede ? `<p class="lede">${e(lede)}</p>` : ''}
  </div></section>`;
}

function serviceCards(services) {
  return `<ul class="card-grid">${services.map((sv, i) => `
    <li class="card service-card">
      <span class="card-index" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <h3><a href="/services/${e(sv.slug)}">${e(sv.title)}</a></h3>
      <p>${e(sv.summary)}</p>
      <span class="card-link" aria-hidden="true">Learn more →</span>
    </li>`).join('')}</ul>`;
}

function personCard(p) {
  return `<li class="person">
    ${p.photo_url
      ? `<img class="avatar" src="${e(p.photo_url)}" alt="" loading="lazy" width="96" height="96">`
      : `<span class="avatar avatar-initials" aria-hidden="true">${e(initials(p.name))}</span>`}
    <div>
      <h3><a href="/team/${e(p.slug)}">${e(p.name)}</a></h3>
      <p class="muted">${e(p.position)}</p>
    </div>
  </li>`;
}

function postCards(posts) {
  if (!posts.length) return '<p class="muted">New insights are on the way.</p>';
  return `<ul class="post-list">${posts.map((p) => `
    <li class="post-item">
      <p class="post-meta"><time datetime="${e(p.published_at)}">${e(formatDate(p.published_at))}</time>${p.author_name ? ` · ${e(p.author_name)}` : ''}</p>
      <h3><a href="/insights/${e(p.slug)}">${e(p.title)}</a></h3>
      <p>${e(p.excerpt)}</p>
    </li>`).join('')}</ul>`;
}

function ctaBand() {
  return `<section class="cta-band"><div class="wrap cta-inner">
    <div><h2>Let's talk about what's next.</h2><p>A 45-minute initial consultation, with a partner, at no obligation.</p></div>
    <div class="cta-actions"><a class="btn btn-light" href="/book">Book a consultation</a><a class="btn btn-ghost-light" href="/contact">Send an inquiry</a></div>
  </div></section>`;
}

function serviceOptions(services, selected) {
  return `<option value="">Not sure yet</option>` + services.map((sv) =>
    `<option value="${sv.id}"${String(selected) === String(sv.id) ? ' selected' : ''}>${e(sv.title)}</option>`).join('');
}

/* ---------------------------------------------------------------- pages */

function home(s, { services, team, posts }) {
  return layout(s, {
    path: '/',
    body: `
<section class="hero"><div class="wrap hero-inner">
  <div class="hero-copy">
    <p class="eyebrow">Legal &amp; advisory · East Africa and beyond</p>
    <h1>${e(s.tagline)}</h1>
    <p class="lede">${e(s.intro)}</p>
    <div class="hero-actions"><a class="btn" href="/book">Book a consultation</a><a class="btn btn-ghost" href="/services">Explore our services</a></div>
  </div>
  ${heroStats(s.hero_stats)}
</div></section>

<section class="section"><div class="wrap">
  <div class="section-head"><p class="eyebrow">What we do</p><h2>Practical expertise, from first question to final outcome.</h2></div>
  ${serviceCards(services)}
</div></section>

<section class="section section-tint"><div class="wrap split">
  <div>
    <p class="eyebrow">How we work</p>
    <h2>Partner-led. Plain-spoken. Accountable.</h2>
  </div>
  <ol class="steps">
    <li><h3>Listen</h3><p>We start with your objectives, constraints and appetite for risk — not with a template.</p></li>
    <li><h3>Advise</h3><p>Clear options, clear trade-offs and a recommendation you can act on, priced up front.</p></li>
    <li><h3>Deliver</h3><p>A named partner owns your matter end-to-end, with regular, jargon-free updates.</p></li>
  </ol>
</div></section>

${team.length ? `<section class="section"><div class="wrap">
  <div class="section-head row"><div><p class="eyebrow">Our people</p><h2>Meet the partners</h2></div><a href="/team">All people →</a></div>
  <ul class="people-grid">${team.slice(0, 4).map(personCard).join('')}</ul>
</div></section>` : ''}

<section class="section section-tint"><div class="wrap">
  <div class="section-head row"><div><p class="eyebrow">Insights</p><h2>Latest thinking</h2></div><a href="/insights">All insights →</a></div>
  ${postCards(posts)}
</div></section>
${ctaBand()}`,
  });
}

function servicesIndex(s, services) {
  return layout(s, {
    title: 'Services', path: '/services', description: `The practice areas of ${s.firm_name}.`,
    body: `${pageHero('Services', 'How we can help', 'Each practice is led by a partner with deep sector experience and supported by a multidisciplinary team.')}
<section class="section"><div class="wrap">${serviceCards(services)}</div></section>${ctaBand()}`,
  });
}

function serviceDetail(s, sv, others) {
  return layout(s, {
    title: sv.title, path: `/services/${sv.slug}`, description: sv.summary,
    body: `${pageHero('Services', sv.title, sv.summary)}
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(sv.body)}</article>
  <aside class="aside">
    <div class="aside-card"><h2>Discuss your matter</h2><p>Speak to a partner in our ${e(sv.title)} practice.</p>
      <a class="btn btn-block" href="/book?service=${sv.id}">Book a consultation</a>
      <a class="btn btn-ghost btn-block" href="/contact?service=${sv.id}">Send an inquiry</a></div>
    ${others.length ? `<div class="aside-card"><h2>Other services</h2><ul class="link-list">${others.map((o) => `<li><a href="/services/${e(o.slug)}">${e(o.title)}</a></li>`).join('')}</ul></div>` : ''}
  </aside>
</div></section>`,
  });
}

function teamIndex(s, team) {
  return layout(s, {
    title: 'People', path: '/team', description: `The partners and advisers of ${s.firm_name}.`,
    body: `${pageHero('People', 'The team behind the advice', 'Experienced, approachable and invested in your success.')}
<section class="section"><div class="wrap"><ul class="people-grid">${team.map(personCard).join('')}</ul></div></section>${ctaBand()}`,
  });
}

function teamDetail(s, p, posts) {
  return layout(s, {
    title: p.name, path: `/team/${p.slug}`, description: `${p.name}, ${p.position} at ${s.firm_name}.`,
    body: `<section class="page-hero"><div class="wrap profile-head">
      ${p.photo_url ? `<img class="avatar avatar-lg" src="${e(p.photo_url)}" alt="" width="160" height="160">` : `<span class="avatar avatar-lg avatar-initials" aria-hidden="true">${e(initials(p.name))}</span>`}
      <div><p class="eyebrow">People</p><h1>${e(p.name)}</h1><p class="lede">${e(p.position)}</p>
      ${p.email ? `<p><a href="mailto:${e(p.email)}">${e(p.email)}</a></p>` : ''}</div>
    </div></section>
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(p.bio)}</article>
  <aside class="aside">${posts.length ? `<div class="aside-card"><h2>Recent insights</h2><ul class="link-list">${posts.map((x) => `<li><a href="/insights/${e(x.slug)}">${e(x.title)}</a></li>`).join('')}</ul></div>` : ''}
    <div class="aside-card"><h2>Work with ${e(p.name.split(' ')[0])}</h2><a class="btn btn-block" href="/book">Book a consultation</a></div></aside>
</div></section>`,
  });
}

function insightsIndex(s, posts, { page, pages }) {
  const pager = pages > 1 ? `<nav class="pager" aria-label="Pagination">
    ${page > 1 ? `<a href="/insights?page=${page - 1}">← Newer</a>` : '<span></span>'}
    <span>Page ${page} of ${pages}</span>
    ${page < pages ? `<a href="/insights?page=${page + 1}">Older →</a>` : '<span></span>'}</nav>` : '';
  return layout(s, {
    title: 'Insights', path: '/insights', description: `Briefings and commentary from ${s.firm_name}.`,
    body: `${pageHero('Insights', 'Briefings & commentary', 'Short, practical analysis of the legal, regulatory and market developments that matter to our clients.')}
<section class="section"><div class="wrap narrow">${postCards(posts)}${pager}</div></section>`,
  });
}

function insightDetail(s, p) {
  return layout(s, {
    title: p.title, path: `/insights/${p.slug}`, description: p.excerpt, ogType: 'article',
    body: `<article>
<section class="page-hero"><div class="wrap narrow">
  <p class="eyebrow"><a href="/insights">Insights</a></p>
  <h1>${e(p.title)}</h1>
  <p class="post-meta"><time datetime="${e(p.published_at)}">${e(formatDate(p.published_at))}</time>${p.author_name ? ` · <a href="/team/${e(p.author_slug)}">${e(p.author_name)}</a>` : ''}</p>
</div></section>
<section class="section"><div class="wrap narrow prose">
  ${p.excerpt ? `<p class="lede">${e(p.excerpt)}</p>` : ''}
  ${markdown(p.body)}
  <hr>
  <p class="muted">This article is for general information only and is not legal advice. For advice on your situation, <a href="/contact">contact us</a>.</p>
</div></section></article>`,
  });
}

function about(s, team) {
  return layout(s, {
    title: 'About', path: '/about',
    body: `${pageHero('About us', `About ${s.firm_name}`, s.intro)}
<section class="section"><div class="wrap split-wide">
  <article class="prose">${markdown(s.about)}
    <h2>Our values</h2>
    <ul>
      <li><strong>Integrity</strong> — candid advice, even when it isn't what you hoped to hear.</li>
      <li><strong>Excellence</strong> — rigorous, well-reasoned work, delivered on time.</li>
      <li><strong>Partnership</strong> — we measure success by our clients' outcomes.</li>
      <li><strong>Community</strong> — a standing pro bono commitment to access to justice.</li>
    </ul>
  </article>
  <aside class="aside"><div class="aside-card"><h2>At a glance</h2>
    <dl class="facts"><dt>Partners</dt><dd>${team.length || '—'}</dd><dt>Head office</dt><dd>${e(String(s.address).split('\n').pop())}</dd><dt>Hours</dt><dd>${e(s.office_hours)}</dd></dl>
  </div></aside>
</div></section>${ctaBand()}`,
  });
}

function contact(s, services, selected) {
  return layout(s, {
    title: 'Contact', path: '/contact',
    body: `${pageHero('Contact', 'Tell us how we can help', 'We reply to every inquiry within one business day. Everything you share is treated in confidence.')}
<section class="section"><div class="wrap split-wide">
  <form class="form card" data-endpoint="/api/inquiries" novalidate>
    <div class="grid-2">
      <div class="field"><label for="c-name">Full name *</label><input id="c-name" name="name" required maxlength="120" autocomplete="name"></div>
      <div class="field"><label for="c-email">Email *</label><input id="c-email" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
      <div class="field"><label for="c-company">Organisation</label><input id="c-company" name="company" maxlength="160" autocomplete="organization"></div>
    </div>
    <div class="field"><label for="c-service">Area of interest</label><select id="c-service" name="service_id">${serviceOptions(services, selected)}</select></div>
    <div class="field"><label for="c-message">How can we help? *</label><textarea id="c-message" name="message" rows="6" required maxlength="5000"></textarea>
      <p class="hint">Please don't include highly sensitive details until we've confirmed there is no conflict of interest.</p></div>
    <div class="field checkbox"><input id="c-consent" name="consent" type="checkbox" required><label for="c-consent">I agree to ${e(s.firm_name)} processing my details to respond to this inquiry, as described in the <a href="/privacy">privacy notice</a>. *</label></div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit">Send inquiry</button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>
  <aside class="aside">
    <div class="aside-card"><h2>Office</h2><address>${multiline(s.address)}</address><p>${e(s.office_hours)}</p></div>
    <div class="aside-card"><h2>Direct</h2><p><a href="mailto:${e(s.email)}">${e(s.email)}</a><br><a href="tel:${e(s.phone.replace(/[^\d+]/g, ''))}">${e(s.phone)}</a></p></div>
  </aside>
</div></section>`,
  });
}

function book(s, services, selected) {
  return layout(s, {
    title: 'Book a consultation', path: '/book',
    body: `${pageHero('Consultations', 'Book an initial consultation', 'Choose a time that suits you. We will confirm by email within one business day.')}
<section class="section"><div class="wrap split-wide">
  <form class="form card" data-endpoint="/api/appointments" data-kind="booking" novalidate>
    <div class="grid-2">
      <div class="field"><label for="b-name">Full name *</label><input id="b-name" name="name" required maxlength="120" autocomplete="name"></div>
      <div class="field"><label for="b-email">Email *</label><input id="b-email" name="email" type="email" required autocomplete="email"></div>
      <div class="field"><label for="b-phone">Phone</label><input id="b-phone" name="phone" type="tel" autocomplete="tel"></div>
      <div class="field"><label for="b-service">Topic</label><select id="b-service" name="service_id">${serviceOptions(services, selected)}</select></div>
      <div class="field"><label for="b-date">Preferred date *</label><input id="b-date" name="date" type="date" required></div>
      <div class="field"><label for="b-time">Preferred time *</label><select id="b-time" name="time" required>
        ${['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'].map((t) => `<option>${t}</option>`).join('')}
      </select><p class="hint">Times are in your local time zone.</p></div>
    </div>
    <fieldset class="field"><legend>Format</legend>
      <div class="radio-row">
        <label><input type="radio" name="mode" value="video" checked> Video call</label>
        <label><input type="radio" name="mode" value="phone"> Phone</label>
        <label><input type="radio" name="mode" value="in_person"> In person</label>
      </div></fieldset>
    <div class="field"><label for="b-notes">Anything we should know beforehand?</label><textarea id="b-notes" name="notes" rows="4" maxlength="3000"></textarea></div>
    <div class="field checkbox"><input id="b-consent" name="consent" type="checkbox" required><label for="b-consent">I agree to the <a href="/privacy">privacy notice</a>. *</label></div>
    <input type="hidden" name="scheduled_at">
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn" type="submit">Request consultation</button>
    <p class="form-status" role="status" aria-live="polite"></p>
  </form>
  <aside class="aside"><div class="aside-card"><h2>What to expect</h2>
    <ol class="steps steps-compact"><li><p>We run a quick conflict check and confirm your slot.</p></li>
    <li><p>You meet a partner for up to 45 minutes.</p></li>
    <li><p>You receive a written summary and, if helpful, a fixed-fee proposal.</p></li></ol>
  </div></aside>
</div></section>`,
  });
}

function privacy(s) {
  return layout(s, {
    title: 'Privacy notice', path: '/privacy',
    body: `${pageHero('Legal', 'Privacy notice', null)}
<section class="section"><div class="wrap narrow prose">
<p>${e(s.firm_name)} ("we") is committed to protecting your personal data. This notice explains what we collect through this website and why.</p>
<h2>What we collect</h2>
<ul><li>Details you submit in our inquiry and consultation forms (name, contact details, organisation and your message).</li>
<li>Your email address if you subscribe to our insights.</li>
<li>Basic technical logs (IP address, browser) needed to operate and secure the site.</li></ul>
<h2>How we use it</h2>
<p>To respond to your inquiry, schedule consultations, run conflict checks, send insights you have asked for, and meet our legal and regulatory obligations. We do not sell your data.</p>
<h2>Retention</h2>
<p>Inquiries that do not become engagements are deleted after 24 months. Client records are kept for the period required by professional regulations.</p>
<h2>Your rights</h2>
<p>You can ask to access, correct or delete your data, or object to its processing, by emailing <a href="mailto:${e(s.email)}">${e(s.email)}</a>. Every insights email contains an unsubscribe link.</p>
<h2>Cookies</h2>
<p>The public site uses no tracking or advertising cookies. A strictly necessary session cookie is used only when staff sign in.</p>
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
  home, servicesIndex, serviceDetail, teamIndex, teamDetail, insightsIndex, insightDetail,
  about, contact, book, privacy, message,
};
