// Akouete & Partners — back office single-page app (vanilla JS, schema-driven from /api/admin/meta)
(function () {
  'use strict';

  var S = { meta: null, lookups: {}, user: null, currency: 'USD', counts: {} };
  var GROUPS = ['Pipeline', 'Delivery', 'Billing', 'Website', 'System'];
  var LOOKUP_RESOURCES = ['clients', 'engagements', 'services', 'packages', 'team_members', 'invoices'];
  var GOAL_PAYING_CLIENTS = 3;
  var CURRENCY_CHOICES = [['XOF', 'FCFA (XOF)'], ['USD', 'US dollars (USD)'], ['NGN', 'Naira (NGN)'], ['GHS', 'Cedis (GHS)'], ['EUR', 'Euros (EUR)']];
  function currencySelect() {
    var sel = h('select', { name: 'currency' }, CURRENCY_CHOICES.map(function (c) { return h('option', { value: c[0] }, c[1]); }));
    sel.value = S.priceCurrency || 'XOF';
    return sel;
  }
  function packageSelect(selected) {
    var sel = h('select', { name: 'package_id' }, h('option', { value: '' }, '— None —'), (S.lookups.packages || []).map(function (p) { return h('option', { value: String(p.id) }, p.label); }));
    if (selected) sel.value = String(selected);
    return sel;
  } // launch plan: first 3 paying clients by day 30
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  /* ----------------------------------------------------------- DOM helper */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === undefined || v === null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'value') el.value = v;
        else if (k === 'checked') el.checked = !!v;
        else if (k === 'text') el.textContent = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el) {
    for (var i = 1; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); continue; }
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  /* ---------------------------------------------------------------- API */
  function api(method, url, body) {
    var opts = { method: method, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
    if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch('/api/admin' + url, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.status === 401 && url !== '/auth/login' && url !== '/auth/me') { showLogin(); }
        if (!res.ok) {
          var err = new Error(data.error || 'Request failed');
          err.status = res.status; err.fields = data.fields || {};
          throw err;
        }
        return data;
      });
    });
  }

  /* ------------------------------------------------------------ formatting */
  function parseUtc(s) {
    if (!s) return null;
    var str = String(s);
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return new Date(str + 'T00:00:00');
    if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(str)) str = str.replace(' ', 'T') + 'Z';
    var d = new Date(str);
    return isNaN(d) ? null : d;
  }
  function fmtDateTime(s) { var d = parseUtc(s); return d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : ''; }
  function fmtDate(s) { var d = parseUtc(s); return d ? d.toLocaleDateString(undefined, { dateStyle: 'medium' }) : ''; }
  function fmtMoney(cents, cur) {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur || S.currency }).format((cents || 0) / 100); }
    catch (e) { return (cur || '') + ' ' + ((cents || 0) / 100).toFixed(2); }
  }
  function fmtHours(min) { return ((min || 0) / 60).toFixed(min % 60 ? 2 : 0).replace(/\.?0+$/, '') + ' h'; }
  function toLocalInput(s) {
    var d = parseUtc(s); if (!d) return '';
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function humanize(k) {
    return String(k).replace(/_(name|title|reference|number)$/, '').replace(/_cents$/, '').replace(/_id$/, '').replace(/_/g, ' ')
      .replace(/^./, function (c) { return c.toUpperCase(); });
  }
  function label(res, key) {
    var f = S.meta.resources[res] && S.meta.resources[res].fields[key];
    if (f && f.label) return f.label.replace(/ \(.*\)$/, '');
    var map = { service_title: 'Service', assigned_name: 'Assigned', client_name: 'Client', owner_name: 'Owner', lead_name: 'Lead', package_name: 'Package', price_cents: 'Price', next_step_on: 'Next step', target_end_on: 'Target end',
      engagement_reference: 'Engagement', user_name: 'User', invoice_number: 'Invoice', author_name: 'Author', total_cents: 'Total',
      amount_cents: 'Amount', unbilled_minutes: 'Unbilled', open_engagements: 'Open engagements', created_at: 'Received', entity_type: 'Entity', entity_id: 'ID' };
    return map[key] || humanize(key);
  }
  var BADGE_KEYS = ['status', 'stage', 'tier', 'priority', 'mode', 'kind', 'billing_type', 'source', 'role'];
  var PROPER = { linkedin: 'LinkedIn', tiktok: 'TikTok', whatsapp: 'WhatsApp', youtube: 'YouTube', x: 'X' };
  function badge(v) { return h('span', { class: 'badge ' + v + (PROPER[v] ? ' proper' : '') }, PROPER[v] || String(v).replace(/_/g, ' ')); }
  function cell(key, row) {
    var v = row[key];
    if (key === 'status' && row.is_overdue) return badge('overdue');
    if (BADGE_KEYS.indexOf(key) >= 0 && v) return badge(v);
    if (/_cents$/.test(key)) return v === null || v === undefined ? '' : fmtMoney(v, row.currency);
    if (/minutes$/.test(key)) return fmtHours(v);
    if (/_at$/.test(key)) return fmtDateTime(v);
    if (/_on$/.test(key)) return fmtDate(v);
    if (['published', 'billable', 'active'].indexOf(key) >= 0) return v ? 'Yes' : 'No';
    return v === null || v === undefined ? '' : String(v);
  }
  function isNumCol(key) { return /_cents$|minutes$|^quantity$|^open_engagements$/.test(key); }

  /* ------------------------------------------------------------- UI bits */
  var toastTimer;
  function toast(msg, isErr) {
    var t = $('#toast');
    t.textContent = msg; t.className = 'toast' + (isErr ? ' err' : ''); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3500);
  }
  function fail(err) { toast(err.message || 'Something went wrong', true); }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function crumbs(parts) {
    var c = clear($('#crumbs'));
    parts.forEach(function (p, i) {
      if (i) append(c, ' / ');
      append(c, p[1] ? h('a', { href: p[1] }, p[0]) : p[0]);
    });
    document.title = parts[parts.length - 1][0] + ' · Back office';
  }
  function view() { var v = clear($('#view')); v.focus({ preventScroll: true }); window.scrollTo(0, 0); return v; }

  function confirmDialog(title, text, okLabel) {
    return new Promise(function (resolve) {
      var d = clear($('#dialog'));
      append(d, h('h2', null, title), h('p', null, text), h('div', { class: 'form-actions' },
        h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); resolve(false); } }, 'Cancel'),
        h('button', { class: 'btn primary', type: 'button', onclick: function () { d.close(); resolve(true); } }, okLabel || 'Confirm')));
      d.showModal();
    });
  }

  function formDialog(title, fields, submitLabel, onSubmit) {
    var d = clear($('#dialog'));
    var form = h('form', { method: 'dialog' });
    var inputs = {};
    fields.forEach(function (f) {
      var input = f.input || h('input', { type: f.type || 'text', name: f.name, value: f.value, required: f.required, step: f.step, min: f.min });
      inputs[f.name] = input;
      append(form, f.type === 'checkbox'
        ? h('div', { class: 'f check' }, input, h('label', null, f.label))
        : h('div', { class: 'f' }, h('label', null, f.label), input, h('span', { class: 'err', 'data-for': f.name })));
    });
    var errEl = h('p', { class: 'error' });
    append(form, errEl, h('div', { class: 'form-actions' },
      h('button', { class: 'btn', type: 'button', onclick: function () { d.close(); } }, 'Cancel'),
      h('button', { class: 'btn primary', type: 'submit' }, submitLabel)));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      errEl.textContent = '';
      Promise.resolve(onSubmit(inputs)).then(function () { d.close(); }).catch(function (err) {
        errEl.textContent = err.message;
        Object.keys(err.fields || {}).forEach(function (k) { var s = form.querySelector('[data-for="' + k + '"]'); if (s) s.textContent = err.fields[k]; });
      });
    });
    append(d, h('h2', null, title), form);
    d.showModal();
  }

  /* ----------------------------------------------------------------- auth */
  function showLogin() {
    $('#boot').hidden = true; $('#app').hidden = true; $('#login').hidden = false;
    setTimeout(function () { $('#login-email').focus(); }, 0);
  }
  $('#login-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var btn = ev.target.querySelector('button'); btn.disabled = true;
    $('#login-error').textContent = '';
    api('POST', '/auth/login', { email: $('#login-email').value, password: $('#login-password').value })
      .then(function () { $('#login-password').value = ''; return start(); })
      .catch(function (err) { $('#login-error').textContent = err.message; })
      .finally(function () { btn.disabled = false; });
  });
  $('#logout-btn').addEventListener('click', function () {
    api('POST', '/auth/logout', {}).finally(function () { S.user = null; showLogin(); });
  });
  $('#menu-btn').addEventListener('click', function () {
    var open = $('#sidebar').classList.toggle('open');
    $('#menu-btn').setAttribute('aria-expanded', String(open));
  });

  function loadLookups() { return api('GET', '/lookups').then(function (l) { S.lookups = l; }); }

  function start() {
    return Promise.all([api('GET', '/meta'), loadLookups()]).then(function (r) {
      S.meta = r[0]; S.user = r[0].user; S.currency = r[0].currency || 'USD'; S.priceCurrency = r[0].priceCurrency || 'XOF';
      $('#login').hidden = true; $('#boot').hidden = true; $('#app').hidden = false;
      $('#user-name').textContent = S.user.name;
      renderNav(); refreshCounts(); route();
    });
  }

  function refreshCounts() {
    return api('GET', '/dashboard').then(function (d) { S.counts = d.counts; renderNav(); }).catch(function () {});
  }
  setInterval(function () { if (S.user) refreshCounts(); }, 60000);

  function renderNav() {
    var nav = clear($('#nav'));
    var current = location.hash.split('?')[0].split('/')[1] || 'dashboard';
    var link = function (key, text, count) {
      return h('a', { href: '#/' + key, class: current === key ? 'active' : null, 'aria-current': current === key ? 'page' : null },
        text, count ? h('span', { class: 'nav-count' }, String(count)) : null);
    };
    append(nav, link('dashboard', 'Dashboard'));
    var counts = { inquiries: S.counts.new_inquiries, appointments: S.counts.consultations_to_confirm, prospects: S.counts.followups_due };
    GROUPS.forEach(function (g) {
      var items = Object.keys(S.meta.resources).filter(function (k) { var r = S.meta.resources[k]; return r.group === g && !r.hidden; });
      if (!items.length) return;
      append(nav, h('div', { class: 'nav-group' }, g));
      items.forEach(function (k) { append(nav, link(k, S.meta.resources[k].label, counts[k])); });
    });
    append(nav, h('div', { class: 'nav-group' }, 'Firm'), link('users', 'Users'), link('settings', 'Site settings'), link('account', 'My account'));
  }

  /* --------------------------------------------------------------- router */
  function parseHash() {
    var raw = location.hash.replace(/^#\/?/, '');
    var qi = raw.indexOf('?');
    var path = (qi >= 0 ? raw.slice(0, qi) : raw).split('/').filter(Boolean);
    var query = {};
    new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '').forEach(function (v, k) { query[k] = v; });
    return { path: path, query: query };
  }

  function route() {
    if (!S.user) return;
    $('#sidebar').classList.remove('open');
    renderNav();
    var p = parseHash(), a = p.path[0] || 'dashboard', b = p.path[1];
    try {
      if (a === 'dashboard') return dashboardView();
      if (a === 'users') return usersView();
      if (a === 'settings') return settingsView();
      if (a === 'account') return accountView();
      if (!S.meta.resources[a]) return notFound();
      if (!b) return listView(a, p.query);
      return editView(a, b === 'new' ? null : Number(b), p.query);
    } catch (err) { fail(err); }
  }
  window.addEventListener('hashchange', route);

  function notFound() { crumbs([['Not found']]); append(view(), h('div', { class: 'card empty' }, 'That page does not exist.')); }

  /* ------------------------------------------------------------ dashboard */
  function dashboardView() {
    crumbs([['Dashboard']]);
    var v = view();
    append(v, h('div', { class: 'page-head' }, h('h1', null, 'Good ' + (new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening') + ', ' + S.user.name.split(' ')[0])));
    var loading = h('p', { class: 'muted' }, 'Loading…'); append(v, loading);
    api('GET', '/dashboard').then(function (d) {
      loading.remove();
      S.counts = d.counts; renderNav();
      var c = d.counts;
      var kpi = function (lbl, val, href, sub, alert) {
        return h('a', { class: 'card kpi' + (alert ? ' alert' : ''), href: href }, h('div', { class: 'label' }, lbl), h('div', { class: 'value' }, String(val)), sub ? h('div', { class: 'sub' }, sub) : null);
      };
      var outstanding = d.invoiceTotals.filter(function (x) { return x.status === 'sent'; });
      // Launch goal: first paying clients
      var goalPct = Math.min(100, Math.round((c.paying_clients / GOAL_PAYING_CLIENTS) * 100));
      var goalFill = h('div', { class: 'goal-fill' }); goalFill.style.width = goalPct + '%';
      append(v, h('section', { class: 'card goal' }, h('div', null, h('div', { class: 'label' }, 'Launch goal: first ' + GOAL_PAYING_CLIENTS + ' paying clients'),
        h('div', { class: 'value' }, c.paying_clients + ' of ' + GOAL_PAYING_CLIENTS)), h('div', { class: 'goal-track' }, goalFill)));

      append(v, h('div', { class: 'grid kpis' },
        kpi('Prospects contacted', c.contacted_7d, '#/prospects?stage=contacted', 'last 7 days · ' + c.prospects_total + ' on the list'),
        kpi('Follow-ups due', c.followups_due, '#/prospects?to=' + new Date(Date.now() + 864e5).toISOString().slice(0, 10), 'next step today or overdue', c.followups_due > 0),
        kpi('New inquiries', c.new_inquiries, '#/inquiries?status=new', c.inquiries_30d + ' in the last 30 days', c.new_inquiries > 0),
        kpi('Discovery calls', c.upcoming_consultations, '#/appointments?status=requested,confirmed', c.consultations_to_confirm + ' awaiting confirmation'),
        kpi('Engagements', c.active_engagements + ' active', '#/engagements?status=active', c.proposals + ' proposals out'),
        kpi('My open tasks', c.my_open_tasks, '#/tasks?assigned_to=' + S.user.id + '&status=todo,in_progress', c.overdue_tasks + ' overdue firm-wide', c.overdue_tasks > 0),
        kpi('Outstanding', outstanding.length ? outstanding.map(function (x) { return fmtMoney(x.total_cents, x.currency); }).join(' · ') : fmtMoney(0),
          '#/invoices?status=sent', outstanding.reduce(function (n, x) { return n + x.overdue; }, 0) + ' overdue', outstanding.some(function (x) { return x.overdue > 0; }))
      ));

      // Outreach funnel
      var oStages = ['new', 'queued', 'contacted', 'replied', 'call_booked', 'proposal', 'won'];
      var byStage = {}; d.outreach.forEach(function (p) { byStage[p.stage] = p.count; });
      var maxO = Math.max.apply(null, oStages.map(function (s) { return byStage[s] || 0; }).concat([1]));
      var outreach = h('div', { class: 'funnel' }, oStages.map(function (s) {
        var fill = h('div', { class: 'funnel-fill' }); fill.style.width = ((byStage[s] || 0) / maxO * 100) + '%';
        return h('a', { class: 'funnel-row', href: '#/prospects?stage=' + s }, badge(s), h('div', { class: 'funnel-track' }, fill), h('strong', null, String(byStage[s] || 0)));
      }));

      // Pipeline funnel
      var stages = ['new', 'contacted', 'qualified', 'converted', 'closed'];
      var byStatus = {}; d.pipeline.forEach(function (p) { byStatus[p.status] = p.count; });
      var maxP = Math.max.apply(null, stages.map(function (s) { return byStatus[s] || 0; }).concat([1]));
      var funnel = h('div', { class: 'funnel' }, stages.map(function (s) {
        var fill = h('div', { class: 'funnel-fill' }); fill.style.width = ((byStatus[s] || 0) / maxP * 100) + '%';
        return h('a', { class: 'funnel-row', href: '#/inquiries?status=' + s }, badge(s), h('div', { class: 'funnel-track' }, fill), h('strong', null, String(byStatus[s] || 0)));
      }));

      // Inquiries per month
      var months = []; var now = new Date();
      for (var i = 11; i >= 0; i--) { var m = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push(m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0')); }
      var maxSrc = Math.max.apply(null, d.leadSources.map(function (r) { return r.count; }).concat([1]));
      var sources = d.leadSources.length ? h('div', { class: 'funnel' }, d.leadSources.map(function (r) {
        var fill = h('div', { class: 'funnel-fill' }); fill.style.width = (r.count / maxSrc * 100) + '%';
        return h('a', { class: 'funnel-row', href: '#/inquiries?source=' + r.source, title: r.converted + ' converted' }, badge(r.source), h('div', { class: 'funnel-track' }, fill), h('strong', null, String(r.count)));
      })) : h('p', { class: 'muted small' }, 'No leads in the last 30 days yet.');
      var byMonth = {}; d.inquiriesByMonth.forEach(function (r) { byMonth[r.month] = r.count; });
      var maxM = Math.max.apply(null, months.map(function (m) { return byMonth[m] || 0; }).concat([1]));
      var bars = h('div', { class: 'bars', role: 'img', 'aria-label': 'Inquiries per month for the last 12 months' }, months.map(function (m) {
        var fill = h('div', { class: 'fill' }); fill.style.height = ((byMonth[m] || 0) / maxM * 100) + '%';
        return h('div', { class: 'bar' }, h('span', { class: 'val' }, byMonth[m] ? String(byMonth[m]) : ''), fill,
          h('span', { class: 'lbl' }, new Date(m + '-01T00:00:00').toLocaleDateString(undefined, { month: 'short' })));
      }));

      var list = function (rows, empty, render) {
        return rows.length ? h('ul', { class: 'list-plain' }, rows.map(render)) : h('p', { class: 'muted' }, empty);
      };

      append(v, h('div', { class: 'grid two' },
        h('section', { class: 'card' }, h('h2', null, 'Outreach'), outreach,
          h('p', { class: 'small' }, h('a', { href: '#/prospects' }, 'Open the outreach list →'))),
        h('section', { class: 'card' }, h('h2', null, 'Upcoming discovery calls'),
          list(d.upcoming, 'Nothing scheduled.', function (a) {
            return h('li', null, h('div', null, h('a', { href: '#/appointments/' + a.id }, a.name), h('div', { class: 'small muted' }, fmtDateTime(a.scheduled_at) + (a.service_title ? ' · ' + a.service_title : ''))), badge(a.status));
          })),
        h('section', { class: 'card' }, h('h2', null, 'Recent inquiries'),
          list(d.recentInquiries, 'No inquiries yet.', function (q) {
            return h('li', null, h('div', null, h('a', { href: '#/inquiries/' + q.id }, q.name + (q.company ? ' — ' + q.company : '')), h('div', { class: 'small muted' }, fmtDateTime(q.created_at) + ' · ' + (PROPER[q.source] || q.source) + (q.service_title ? ' · ' + q.service_title : ''))), badge(q.status));
          })),
        h('section', { class: 'card' }, h('h2', null, 'My tasks'),
          list(d.myTasks, 'You are all caught up.', function (t) {
            var overdue = t.due_on && t.due_on < new Date().toISOString().slice(0, 10);
            return h('li', null, h('div', null, h('a', { href: '#/tasks/' + t.id }, t.title), h('div', { class: 'small muted' }, (t.engagement_reference || 'No engagement') + (t.due_on ? ' · due ' + fmtDate(t.due_on) : ''))), badge(overdue ? 'overdue' : t.priority));
          })),
        h('section', { class: 'card' }, h('h2', null, 'Leads by source (30 days)'), sources),
        h('section', { class: 'card' }, h('h2', null, 'Inquiry pipeline'), funnel),
        h('section', { class: 'card' }, h('h2', null, 'Inquiries per month'), bars)
      ));
    }).catch(fail);
  }

  /* ----------------------------------------------------------- list view */
  function listView(res, query) {
    var meta = S.meta.resources[res];
    crumbs([[meta.label]]);
    var v = view();
    var qs = new URLSearchParams(query);
    var page = Number(query.page) || 1;

    var setQuery = function (k, val) {
      var q = Object.assign({}, query); if (val === '' || val === null) delete q[k]; else q[k] = val; delete q.page;
      if (k === 'page') q.page = val;
      var s = new URLSearchParams(q).toString();
      go('#/' + res + (s ? '?' + s : ''));
    };

    var exportQs = new URLSearchParams(query); exportQs.delete('page');
    append(v, h('div', { class: 'page-head' }, h('h1', null, meta.label), h('div', { class: 'actions' },
      res === 'prospects' && meta.canWrite ? h('button', { class: 'btn', type: 'button', onclick: importProspects }, 'Import CSV') : null,
      h('a', { class: 'btn', href: '/api/admin/' + res + '/export.csv?' + exportQs.toString() }, 'Export CSV'),
      meta.canWrite && res !== 'audit_log' ? h('a', { class: 'btn primary', href: '#/' + res + '/new' }, 'New ' + meta.singular.toLowerCase()) : null)));

    // Toolbar
    var search = h('input', { type: 'search', placeholder: 'Search…', value: query.q || '', 'aria-label': 'Search' });
    var t; search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { setQuery('q', search.value.trim()); }, 400); });
    var toolbar = h('div', { class: 'toolbar' }, h('label', null, 'Search', search));
    meta.filters.forEach(function (f) {
      var spec = meta.fields[f] || {};
      var opts = [];
      if (spec.type === 'enum') opts = spec.values.map(function (x) { return [x, x.replace(/_/g, ' ')]; });
      else if (spec.type === 'ref') opts = (S.lookups[spec.ref] || []).map(function (x) { return [String(x.id), x.label]; });
      else if (spec.type === 'bool') opts = [['1', 'Yes'], ['0', 'No']];
      else {
        var txt = h('input', { value: query[f] || '', placeholder: 'Any', size: 10 });
        txt.addEventListener('change', function () { setQuery(f, txt.value.trim()); });
        append(toolbar, h('label', null, label(res, f), txt));
        return;
      }
      if (spec.type === 'ref' && f === 'assigned_to') opts.unshift(['none', 'Unassigned']);
      var sel = h('select', { onchange: function () { setQuery(f, sel.value); } }, h('option', { value: '' }, 'All'),
        opts.map(function (o) { return h('option', { value: o[0] }, o[1]); }));
      if (query[f] && !opts.some(function (o) { return o[0] === query[f]; })) append(sel, h('option', { value: query[f] }, query[f].replace(/,/g, ', ').replace(/_/g, ' ')));
      sel.value = query[f] || '';
      append(toolbar, h('label', null, label(res, f), sel));
    });
    if (meta.dateField) {
      ['from', 'to'].forEach(function (k) {
        var inp = h('input', { type: 'date', value: query[k] || '', onchange: function () { setQuery(k, inp.value); } });
        append(toolbar, h('label', null, k === 'from' ? 'From' : 'To', inp));
      });
    }
    if (Object.keys(query).length) append(toolbar, h('a', { class: 'btn ghost', href: '#/' + res }, 'Clear'));
    append(v, toolbar);

    var tableWrap = h('div', { class: 'table-wrap' }, h('div', { class: 'empty' }, 'Loading…'));
    var pager = h('div', { class: 'pager' });
    append(v, tableWrap, pager);

    qs.set('page', page); qs.set('limit', 50);
    api('GET', '/' + res + '?' + qs.toString()).then(function (data) {
      clear(tableWrap);
      if (!data.rows.length) { append(tableWrap, h('div', { class: 'empty' }, 'No ' + meta.label.toLowerCase() + ' found.')); return; }
      var selected = res === 'prospects' && meta.canWrite ? new Set() : null;
      if (selected) append(v.querySelector('.toolbar'), bulkBar(selected, data.rows));
      append(tableWrap, dataTable(res, meta.columns, data.rows, function (row) { go('#/' + res + '/' + row.id); }, selected));
      append(pager, h('span', null, data.total + ' record' + (data.total === 1 ? '' : 's')), h('span', { class: 'actions' },
        h('button', { class: 'btn small', disabled: page <= 1, onclick: function () { setQuery('page', page - 1); } }, '← Prev'),
        h('span', null, ' Page ' + data.page + ' of ' + data.pages + ' '),
        h('button', { class: 'btn small', disabled: page >= data.pages, onclick: function () { setQuery('page', page + 1); } }, 'Next →')));
    }).catch(function (err) { clear(tableWrap); append(tableWrap, h('div', { class: 'empty' }, err.message)); });
  }

  function dataTable(res, columns, rows, onClick, selected) {
    var boxes = [];
    var all = selected ? h('input', { type: 'checkbox', 'aria-label': 'Select all on this page', onchange: function () {
      boxes.forEach(function (b) { b.checked = all.checked; b.dispatchEvent(new Event('change')); });
    } }) : null;
    return h('table', { class: 'data' },
      h('thead', null, h('tr', null, selected ? h('th', { class: 'sel' }, all) : null, columns.map(function (c) { return h('th', { class: isNumCol(c) ? 'num' : null, scope: 'col' }, label(res, c)); }))),
      h('tbody', null, rows.map(function (row) {
        var box = null;
        if (selected) {
          box = h('input', { type: 'checkbox', 'aria-label': 'Select ' + (row.company || row.id) });
          box.addEventListener('change', function () { if (box.checked) selected.add(row.id); else selected.delete(row.id); selected.onchange && selected.onchange(); });
          boxes.push(box);
        }
        var tr = h('tr', { class: onClick ? 'clickable' : null }, selected ? h('td', { class: 'sel' }, box) : null, columns.map(function (c, i) {
          var content = cell(c, row);
          if (i === 0 && onClick) content = h('a', { href: '#/' + res + '/' + row.id }, content || '(untitled)');
          return h('td', { class: isNumCol(c) ? 'num' : (c === 'description' || c === 'message' || c === 'subject' ? 'truncate' : /_(on|at)$/.test(c) ? 'nowrap' : null) }, content);
        }));
        if (onClick) tr.addEventListener('click', function (ev) { if (['A', 'BUTTON', 'INPUT'].indexOf(ev.target.tagName) < 0 && !ev.target.classList.contains('sel')) onClick(row); });
        return tr;
      })));
  }

  /* ------------------------------------------------------ outreach tools */
  function bulkBar(selected) {
    var count = h('span', { class: 'small muted' }, '0 selected');
    var stage = h('select', { 'aria-label': 'Move to stage' }, h('option', { value: '' }, 'Move to stage…'),
      S.meta.resources.prospects.fields.stage.values.map(function (x) { return h('option', { value: x }, x.replace(/_/g, ' ')); }));
    var campaign = h('input', { placeholder: 'Set campaign…', size: 14, 'aria-label': 'Set campaign' });
    var apply = h('button', { class: 'btn small primary', type: 'button', disabled: true, onclick: function () {
      var set = {};
      if (stage.value) set.stage = stage.value;
      if (campaign.value.trim()) set.campaign = campaign.value.trim();
      if (!Object.keys(set).length) return toast('Choose a stage or campaign first', true);
      api('POST', '/prospects/bulk', { ids: Array.from(selected), set: set }).then(function (r) { toast(r.updated + ' prospects updated'); refreshCounts(); route(); }).catch(fail);
    } }, 'Apply');
    selected.onchange = function () { count.textContent = selected.size + ' selected'; apply.disabled = selected.size === 0; };
    return h('div', { class: 'bulk' }, count, stage, campaign, apply);
  }

  // Minimal RFC 4180 CSV parser (quotes, escaped quotes, commas/semicolons, CRLF).
  function parseCsv(text) {
    text = text.replace(/^\uFEFF/, '');
    var firstLine = text.split(/\r?\n/)[0] || '';
    var delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';' : ',';
    var rows = [], row = [], field = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
        else field += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) { row.push(field); field = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(field); field = ''; if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row); row = [];
      } else field += ch;
    }
    row.push(field); if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
    return rows;
  }

  // Header names we recognise for each prospect field (English and French).
  var HEADER_ALIASES = {
    company: ['company', 'company name', 'organisation', 'organization', 'entreprise', 'société', 'societe', 'raison sociale', 'name'],
    website: ['website', 'site', 'site web', 'url', 'domain', 'domaine', 'web'],
    sector: ['sector', 'industry', 'secteur', "secteur d'activité", 'activité'],
    country: ['country', 'pays'],
    city: ['city', 'ville', 'town'],
    employees: ['employees', 'size', 'company size', 'effectif', 'employés'],
    contact_name: ['contact', 'contact name', 'full name', 'nom', 'nom complet', 'person'],
    contact_title: ['title', 'job title', 'position', 'role', 'poste', 'fonction'],
    email: ['email', 'e-mail', 'mail', 'email address', 'courriel'],
    phone: ['phone', 'telephone', 'téléphone', 'tel', 'mobile', 'whatsapp'],
    linkedin_url: ['linkedin', 'linkedin url', 'linkedin profile'],
    tier: ['tier', 'priority', 'priorité', 'segment'],
  };

  function importProspects() {
    var file = h('input', { type: 'file', accept: '.csv,text/csv' });
    var campaign = h('input', { placeholder: 'e.g. Launch — Lomé retail' });
    var preview = h('div', { class: 'small muted' }, 'Choose a CSV file. The first row must contain column names.');
    var parsed = null;
    file.addEventListener('change', function () {
      var f = file.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var rows = parseCsv(String(reader.result));
        if (rows.length < 2) { preview.textContent = 'No data rows found.'; parsed = null; return; }
        var headers = rows[0].map(function (x) { return x.trim().toLowerCase(); });
        var map = {};
        Object.keys(HEADER_ALIASES).forEach(function (k) {
          var idx = headers.findIndex(function (hd) { return HEADER_ALIASES[k].indexOf(hd) >= 0 || hd === k; });
          if (idx >= 0) map[k] = idx;
        });
        if (map.company === undefined) { preview.textContent = 'Could not find a "company" column. Found: ' + rows[0].join(', '); parsed = null; return; }
        parsed = rows.slice(1).map(function (r, i) {
          var o = { __row: i + 2 };
          Object.keys(map).forEach(function (k) { o[k] = (r[map[k]] || '').trim(); });
          return o;
        });
        preview.textContent = parsed.length + ' rows ready. Matched columns: ' + Object.keys(map).join(', ') + '.';
      };
      reader.readAsText(f);
    });
    formDialog('Import outreach list', [
      { name: 'file', label: 'CSV file', input: file },
      { name: 'campaign', label: 'Campaign (optional)', input: campaign },
      { name: 'preview', label: ' ', input: preview },
    ], 'Import', function () {
      if (!parsed) return Promise.reject(new Error('Choose a valid CSV file first'));
      var total = { created: 0, duplicates: 0, invalid: [] };
      var batches = []; for (var i = 0; i < parsed.length; i += 500) batches.push(parsed.slice(i, i + 500));
      return batches.reduce(function (p, batch, n) {
        return p.then(function () {
          preview.textContent = 'Importing batch ' + (n + 1) + ' of ' + batches.length + '…';
          return api('POST', '/prospects/import', { rows: batch, campaign: campaign.value }).then(function (r) {
            total.created += r.created; total.duplicates += r.duplicates; total.invalid = total.invalid.concat(r.invalid);
          });
        });
      }, Promise.resolve()).then(function () {
        toast(total.created + ' imported, ' + total.duplicates + ' duplicates skipped' + (total.invalid.length ? ', ' + total.invalid.length + ' invalid (first: row ' + total.invalid[0].row + ', ' + total.invalid[0].error + ')' : ''), total.invalid.length > 0);
        refreshCounts(); route();
      });
    });
  }

  function convertProspect(rec) {
    formDialog('Convert to client', [
      { name: 'open_engagement', label: 'Open an engagement now', type: 'checkbox', input: h('input', { type: 'checkbox', checked: true }) },
      { name: 'package_id', label: 'Package', input: packageSelect() },
      { name: 'currency', label: 'Client pays in (sets the package price in that currency)', input: currencySelect() },
      { name: 'engagement_title', label: 'Engagement title', value: rec.company + ' — AI pilot' },
    ], 'Convert', function (i) {
      return api('POST', '/prospects/' + rec.id + '/convert', { open_engagement: i.open_engagement.checked, package_id: i.package_id.value ? Number(i.package_id.value) : null, currency: i.currency.value, engagement_title: i.engagement_title.value })
        .then(function (r) { toast('Converted'); return loadLookups().then(function () { refreshCounts(); go(r.engagement_id ? '#/engagements/' + r.engagement_id : '#/clients/' + r.client_id); }); });
    });
  }

  function invoicePrice(e) {
    var pct = h('select', { name: 'percent' }, h('option', { value: '50' }, '50% (kickoff / hand-over)'), h('option', { value: '100' }, '100%'));
    if (e.billing_type !== 'pilot') pct.value = '100';
    formDialog('Invoice ' + e.reference, [
      { name: 'percent', label: 'Amount', input: pct },
    ], 'Create draft invoice', function (i) {
      return api('POST', '/engagements/' + e.id + '/invoice-price', { percent: Number(i.percent.value), label: Number(i.percent.value) === 50 ? 'instalment' : undefined })
        .then(function (r) { toast('Draft ' + r.number + ' created'); loadLookups(); go('#/invoices/' + r.invoice_id); });
    });
  }

  /* --------------------------------------------------------- edit / detail */
  function inputFor(name, spec, value) {
    var common = { name: name, id: 'f-' + name, required: spec.required };
    var t = spec.type;
    if (t === 'text') return h('textarea', Object.assign(common, { rows: name === 'body' || name === 'bio' ? 14 : 4, maxlength: spec.max, value: value || '' }));
    if (t === 'enum') return h('select', common, spec.values.map(function (x) { return h('option', { value: x }, x.replace(/_/g, ' ')); }));
    if (t === 'ref') {
      var opts = S.lookups[spec.ref] || [];
      var sel = h('select', common, h('option', { value: '' }, spec.required ? 'Select…' : '— None —'), opts.map(function (o) { return h('option', { value: String(o.id) }, o.label); }));
      return sel;
    }
    if (t === 'bool') return h('input', Object.assign(common, { type: 'checkbox', checked: !!value }));
    if (t === 'date') return h('input', Object.assign(common, { type: 'date', value: value || '' }));
    if (t === 'datetime') return h('input', Object.assign(common, { type: 'datetime-local', value: toLocalInput(value) }));
    if (t === 'money') return h('input', Object.assign(common, { type: 'number', step: '0.01', min: '0', value: value === null || value === undefined ? '' : (value / 100).toFixed(2) }));
    if (t === 'int' || t === 'number' || t === 'ref') return h('input', Object.assign(common, { type: 'number', step: t === 'number' ? 'any' : '1', min: spec.min, max: spec.max, value: value === null || value === undefined ? '' : value }));
    var type = t === 'email' ? 'email' : t === 'phone' ? 'tel' : t === 'url' ? 'url' : 'text';
    return h('input', Object.assign(common, { type: type, maxlength: spec.max || (t === 'string' ? 200 : null), value: value || '' }));
  }

  function readInput(spec, el) {
    if (spec.type === 'bool') return el.checked;
    var v = el.value;
    if (v === '') return null;
    if (spec.type === 'money') return Math.round(Number(v) * 100);
    if (spec.type === 'datetime') return new Date(v).toISOString();
    if (spec.type === 'int' || spec.type === 'ref') return Number(v);
    if (spec.type === 'number') return Number(v);
    return v;
  }

  function buildForm(res, record, prefill, onSaved) {
    var meta = S.meta.resources[res];
    var data = record || {};
    var inputs = {};
    var grid = h('div', { class: 'form-grid' });
    Object.keys(meta.fields).forEach(function (name) {
      var spec = meta.fields[name];
      var value = record ? data[name] : (prefill[name] !== undefined ? prefill[name] : spec.default);
      if (!record && spec.type === 'ref' && prefill[name]) value = Number(prefill[name]);
      var input = inputFor(name, spec, value);
      if (input.tagName === 'SELECT') input.value = value === null || value === undefined ? '' : String(value);
      if (!meta.canWrite) input.disabled = true;
      inputs[name] = input;
      var wide = spec.type === 'text';
      append(grid, spec.type === 'bool'
        ? h('div', { class: 'f check' }, input, h('label', { for: input.id }, spec.label || name))
        : h('div', { class: 'f' + (wide ? ' wide' : '') }, h('label', { for: input.id }, (spec.label || name) + (spec.required ? ' *' : '')), input, h('span', { class: 'err', 'data-for': name })));
    });
    var form = h('form', { class: 'card', novalidate: true }, grid);
    var saveBtn = h('button', { class: 'btn primary', type: 'submit' }, record ? 'Save changes' : 'Create ' + meta.singular.toLowerCase());
    var left = h('div', { class: 'actions' }, meta.canWrite ? saveBtn : h('span', { class: 'muted small' }, 'Read only'));
    var right = h('div', { class: 'actions' });
    if (record && meta.canDelete) {
      append(right, h('button', { class: 'btn danger', type: 'button', onclick: function () {
        confirmDialog('Delete ' + meta.singular.toLowerCase() + '?', 'This cannot be undone.', 'Delete').then(function (ok) {
          if (!ok) return;
          api('DELETE', '/' + res + '/' + record.id).then(function () {
            toast(meta.singular + ' deleted');
            if (LOOKUP_RESOURCES.indexOf(res) >= 0) loadLookups();
            go('#/' + res);
          }).catch(fail);
        });
      } }, 'Delete'));
    }
    append(form, h('div', { class: 'form-actions' }, left, right));

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      form.querySelectorAll('.err').forEach(function (e) { e.textContent = ''; });
      var body = {};
      Object.keys(inputs).forEach(function (k) { body[k] = readInput(meta.fields[k], inputs[k]); });
      saveBtn.disabled = true;
      api(record ? 'PATCH' : 'POST', '/' + res + (record ? '/' + record.id : ''), body).then(function (saved) {
        toast(record ? 'Saved' : meta.singular + ' created');
        var refresh = LOOKUP_RESOURCES.indexOf(res) >= 0 ? loadLookups() : Promise.resolve();
        refresh.then(function () { refreshCounts(); onSaved(saved); });
      }).catch(function (err) {
        fail(err);
        Object.keys(err.fields || {}).forEach(function (k) { var s = form.querySelector('[data-for="' + k + '"]'); if (s) s.textContent = err.fields[k]; });
      }).finally(function () { saveBtn.disabled = false; });
    });
    return form;
  }

  function editView(res, id, query) {
    var meta = S.meta.resources[res];
    var v = view();
    if (!id) {
      crumbs([[meta.label, '#/' + res], ['New']]);
      append(v, h('div', { class: 'page-head' }, h('h1', null, 'New ' + meta.singular.toLowerCase())));
      append(v, buildForm(res, null, query, function (saved) { go('#/' + res + '/' + saved.id); }));
      return;
    }
    append(v, h('p', { class: 'muted' }, 'Loading…'));
    api('GET', '/' + res + '/' + id).then(function (rec) {
      clear(v);
      var title = rec[meta.display] || (meta.singular + ' #' + rec.id);
      if (res === 'engagements') title = rec.reference + ' — ' + rec.title;
      crumbs([[meta.label, '#/' + res], [String(title)]]);
      var head = h('div', { class: 'page-head' }, h('h1', null, String(title), ' ', rec.status ? badge(rec.is_overdue ? 'overdue' : rec.status) : null), h('div', { class: 'actions' }, extraActions(res, rec)));
      var main = h('div', { class: 'side-stack' }, buildForm(res, rec, {}, function () { editView(res, id, query); }));
      var side = h('div', { class: 'side-stack' });
      append(v, head, h('div', { class: 'detail' }, main, side));
      extraPanels(res, rec, main, side);
      if (res !== 'audit_log' && res !== 'invoice_items') append(side, notesPanel(res, rec.id));
      append(side, h('section', { class: 'card' }, h('dl', { class: 'kv small' },
        rec.created_at ? [h('dt', null, 'Created'), h('dd', null, fmtDateTime(rec.created_at))] : null,
        rec.updated_at ? [h('dt', null, 'Updated'), h('dd', null, fmtDateTime(rec.updated_at))] : null,
        res === 'audit_log' && rec.details ? [h('dt', null, 'Details'), h('dd', null, h('code', null, rec.details))] : null)));
    }).catch(function (err) { clear(v); append(v, h('div', { class: 'card empty' }, err.message)); });
  }

  function setStage(rec, stage) {
    var body = { stage: stage };
    if (stage === 'contacted') { var d = new Date(Date.now() + 3 * 864e5); body.next_step_on = d.toISOString().slice(0, 10); }
    return api('PATCH', '/prospects/' + rec.id, body).then(function () { toast('Moved to ' + stage.replace('_', ' ')); refreshCounts(); route(); }).catch(fail);
  }

  function setStatus(res, rec, status, msg) {
    return api('PATCH', '/' + res + '/' + rec.id, { status: status }).then(function () { toast(msg || 'Updated'); refreshCounts(); route(); }).catch(fail);
  }

  function extraActions(res, rec) {
    var out = [];
    if (rec.email && ['inquiries', 'appointments', 'clients'].indexOf(res) >= 0) out.push(h('a', { class: 'btn', href: 'mailto:' + rec.email }, 'Email'));
    if (res === 'inquiries') {
      if (rec.client_id) out.push(h('a', { class: 'btn', href: '#/clients/' + rec.client_id }, 'Open client'));
      else out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { convertInquiry(rec); } }, 'Convert to client'));
      out.push(h('a', { class: 'btn', href: '#/appointments/new?' + new URLSearchParams({ name: rec.name, email: rec.email, phone: rec.phone || '', service_id: rec.service_id || '' }).toString() }, 'Schedule consultation'));
    }
    if (res === 'appointments') {
      if (rec.status === 'requested') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'confirmed', 'Consultation confirmed'); } }, 'Confirm'));
      if (rec.status === 'confirmed') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'completed', 'Marked as completed'); } }, 'Mark completed'));
      if (['requested', 'confirmed'].indexOf(rec.status) >= 0) out.push(h('button', { class: 'btn', type: 'button', onclick: function () { setStatus(res, rec, 'cancelled', 'Cancelled'); } }, 'Cancel'));
    }
    if (res === 'prospects') {
      if (rec.email) out.push(h('a', { class: 'btn', href: 'mailto:' + rec.email }, 'Email'));
      if (rec.linkedin_url && /^https?:/.test(rec.linkedin_url)) out.push(h('a', { class: 'btn', href: rec.linkedin_url, target: '_blank', rel: 'noopener' }, 'LinkedIn ↗'));
      ['contacted', 'replied', 'call_booked'].forEach(function (st) {
        if (rec.stage !== st && !rec.client_id) out.push(h('button', { class: 'btn', type: 'button', onclick: function () { setStage(rec, st); } }, 'Mark ' + st.replace('_', ' ')));
      });
      if (rec.client_id) out.push(h('a', { class: 'btn', href: '#/clients/' + rec.client_id }, 'Open client'));
      else out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { convertProspect(rec); } }, 'Won: convert to client'));
    }
    if (res === 'clients') {
      out.push(h('a', { class: 'btn', href: '#/engagements/new?client_id=' + rec.id }, 'New engagement'));
      out.push(h('a', { class: 'btn', href: '#/invoices/new?client_id=' + rec.id }, 'New invoice'));
    }
    if (res === 'engagements') {
      out.push(h('button', { class: 'btn', type: 'button', onclick: function () { logTime(rec); } }, 'Log time'));
      out.push(h('a', { class: 'btn', href: '#/tasks/new?engagement_id=' + rec.id }, 'New task'));
      if (rec.status === 'proposal') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'active', 'Engagement started'); } }, 'Start'));
      if (rec.status === 'active') out.push(h('button', { class: 'btn', type: 'button', onclick: function () { setStatus(res, rec, 'completed', 'Engagement completed'); } }, 'Mark completed'));
      if (rec.price_cents) out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { invoicePrice(rec); } }, 'Invoice'));
      if (rec.unbilled_minutes > 0) out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { invoiceTime(rec); } }, 'Invoice unbilled time (' + fmtHours(rec.unbilled_minutes) + ')'));
    }
    if (res === 'invoices') {
      if (rec.payment_link && rec.status !== 'paid') out.push(h('button', { class: 'btn', type: 'button', onclick: function () {
        navigator.clipboard.writeText(rec.payment_link).then(function () { toast('Payment link copied'); }, function () { toast(rec.payment_link); });
      } }, 'Copy payment link'));
      out.push(h('a', { class: 'btn', href: '/api/admin/invoices/' + rec.id + '/print', target: '_blank', rel: 'noopener' }, 'Print / PDF'));
      if (rec.status === 'draft') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'sent', 'Marked as sent'); } }, 'Mark sent'));
      if (rec.status === 'sent') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'paid', 'Marked as paid'); } }, 'Mark paid'));
    }
    if (res === 'posts' && rec.status === 'published') out.push(h('a', { class: 'btn', href: '/insights/' + rec.slug, target: '_blank', rel: 'noopener' }, 'View on site ↗'));
    if (res === 'services' && rec.published) out.push(h('a', { class: 'btn', href: '/services/' + rec.slug, target: '_blank', rel: 'noopener' }, 'View on site ↗'));
    if (res === 'team_members' && rec.published) out.push(h('a', { class: 'btn', href: '/team/' + rec.slug, target: '_blank', rel: 'noopener' }, 'View on site ↗'));
    if (res === 'tasks' && rec.status !== 'done') out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { setStatus(res, rec, 'done', 'Task completed'); } }, 'Mark done'));
    return out;
  }

  function relatedPanel(title, res, filter, columns, newHref) {
    var box = h('section', { class: 'card' }, h('div', { class: 'page-head' }, h('h2', null, title), newHref ? h('a', { class: 'btn small', href: newHref }, '+ Add') : null));
    var body = h('div', null, h('p', { class: 'muted small' }, 'Loading…'));
    append(box, body);
    api('GET', '/' + res + '?limit=100&' + new URLSearchParams(filter).toString()).then(function (d) {
      clear(body);
      if (!d.rows.length) return append(body, h('p', { class: 'muted small' }, 'None yet.'));
      append(body, h('div', { class: 'table-wrap' }, dataTable(res, columns, d.rows, function (row) { go('#/' + res + '/' + row.id); })));
      if (d.total > d.rows.length) append(body, h('p', { class: 'small' }, h('a', { href: '#/' + res + '?' + new URLSearchParams(filter).toString() }, 'View all ' + d.total + ' →')));
    }).catch(function (err) { clear(body); append(body, h('p', { class: 'error' }, err.message)); });
    return box;
  }

  function extraPanels(res, rec, main, side) {
    if (res === 'clients') {
      append(main, relatedPanel('Engagements', 'engagements', { client_id: rec.id }, ['reference', 'title', 'price_cents', 'status'], '#/engagements/new?client_id=' + rec.id));
      append(main, relatedPanel('Invoices', 'invoices', { client_id: rec.id }, ['number', 'issued_on', 'total_cents', 'status'], '#/invoices/new?client_id=' + rec.id));
    }
    if (res === 'engagements') {
      append(side, h('section', { class: 'card' }, h('h2', null, 'Summary'), h('dl', { class: 'kv' },
        h('dt', null, 'Client'), h('dd', null, h('a', { href: '#/clients/' + rec.client_id }, rec.client_name)),
        rec.price_cents ? [h('dt', null, 'Agreed price'), h('dd', null, fmtMoney(rec.price_cents, rec.currency))] : null,
        h('dt', null, 'Invoiced'), h('dd', null, fmtMoney(rec.invoiced_cents, rec.currency)),
        rec.target_end_on ? [h('dt', null, 'Target end'), h('dd', null, fmtDate(rec.target_end_on))] : null,
        h('dt', null, 'Total time'), h('dd', null, fmtHours(rec.total_minutes)),
        h('dt', null, 'Unbilled'), h('dd', null, fmtHours(rec.unbilled_minutes)),
        rec.hourly_rate_cents ? [h('dt', null, 'Unbilled value'), h('dd', null, fmtMoney(Math.round(rec.unbilled_minutes / 60 * rec.hourly_rate_cents)))] : null)));
      append(main, relatedPanel('Tasks', 'tasks', { engagement_id: rec.id }, ['title', 'assigned_name', 'priority', 'due_on', 'status'], '#/tasks/new?engagement_id=' + rec.id));
      append(main, relatedPanel('Time entries', 'time_entries', { engagement_id: rec.id }, ['worked_on', 'user_name', 'minutes', 'description', 'invoice_number'], '#/time_entries/new?engagement_id=' + rec.id));
      append(main, relatedPanel('Invoices', 'invoices', { engagement_id: rec.id }, ['number', 'issued_on', 'total_cents', 'status'], null));
    }
    if (res === 'invoices') append(main, invoiceLines(rec));
    if (res === 'inquiries' && rec.email) {
      append(main, relatedPanel('Consultations with this contact', 'appointments', { q: rec.email }, ['scheduled_at', 'mode', 'status'], null));
    }
  }

  function invoiceLines(inv) {
    var editable = inv.status === 'draft' && S.meta.resources.invoice_items.canWrite;
    var box = h('section', { class: 'card' }, h('h2', null, 'Line items'));
    var body = h('div'); append(box, body);
    var load = function () {
      api('GET', '/invoice_items?limit=500&invoice_id=' + inv.id).then(function (d) {
        clear(body);
        var subtotal = d.rows.reduce(function (n, r) { return n + r.amount_cents; }, 0);
        var tax = Math.round(subtotal * inv.tax_rate_bp / 10000);
        var m = function (c) { return fmtMoney(c, inv.currency); };
        append(body, h('div', { class: 'table-wrap' }, h('table', { class: 'data' },
          h('thead', null, h('tr', null, h('th', null, 'Description'), h('th', { class: 'num' }, 'Qty'), h('th', { class: 'num' }, 'Unit price'), h('th', { class: 'num' }, 'Amount'), editable ? h('th') : null)),
          h('tbody', null, d.rows.length ? d.rows.map(function (r) {
            return h('tr', null, h('td', null, r.description), h('td', { class: 'num' }, String(r.quantity)), h('td', { class: 'num' }, m(r.unit_price_cents)), h('td', { class: 'num' }, m(r.amount_cents)),
              editable ? h('td', null, h('button', { class: 'link-btn', type: 'button', onclick: function () {
                api('DELETE', '/invoice_items/' + r.id).then(function () { route(); }).catch(fail);
              } }, 'Remove')) : null);
          }) : h('tr', null, h('td', { colspan: 5, class: 'muted' }, 'No line items yet.'))),
          h('tfoot', null,
            h('tr', null, h('td', { colspan: 3 }, 'Subtotal'), h('td', { class: 'num' }, m(subtotal)), editable ? h('td') : null),
            h('tr', null, h('td', { colspan: 3 }, 'Tax (' + (inv.tax_rate_bp / 100) + '%)'), h('td', { class: 'num' }, m(tax)), editable ? h('td') : null),
            h('tr', null, h('td', { colspan: 3 }, 'Total'), h('td', { class: 'num' }, m(subtotal + tax)), editable ? h('td') : null)))));
        if (editable) {
          var desc = h('input', { placeholder: 'Description', 'aria-label': 'Description' });
          var qty = h('input', { type: 'number', step: 'any', min: '0', value: '1', 'aria-label': 'Quantity' });
          var price = h('input', { type: 'number', step: '0.01', min: '0', placeholder: '0.00', 'aria-label': 'Unit price' });
          var add = h('form', { class: 'toolbar' }, h('label', null, 'Description', desc), h('label', null, 'Qty', qty), h('label', null, 'Unit price', price),
            h('button', { class: 'btn primary', type: 'submit' }, 'Add line'));
          add.addEventListener('submit', function (ev) {
            ev.preventDefault();
            api('POST', '/invoice_items', { invoice_id: inv.id, description: desc.value, quantity: Number(qty.value || 1), unit_price_cents: Math.round(Number(price.value || 0) * 100) })
              .then(function () { route(); }).catch(fail);
          });
          append(body, h('div', { class: 'small muted' }, ' '), add);
        } else {
          append(body, h('p', { class: 'muted small' }, 'Line items can be edited while the invoice is a draft.'));
        }
      }).catch(fail);
    };
    load();
    return box;
  }

  function notesPanel(res, id) {
    var list = h('ul', { class: 'notes-list' });
    var ta = h('textarea', { rows: 3, placeholder: 'Add an internal note…', 'aria-label': 'New note' });
    var form = h('form', null, ta, h('div', { class: 'form-actions' }, h('span'), h('button', { class: 'btn small primary', type: 'submit' }, 'Add note')));
    var load = function () {
      api('GET', '/notes?entity_type=' + res + '&entity_id=' + id).then(function (d) {
        clear(list);
        if (!d.rows.length) append(list, h('li', { class: 'muted small' }, 'No notes yet.'));
        d.rows.forEach(function (n) {
          append(list, h('li', null, h('div', { class: 'meta' }, h('span', null, (n.user_name || 'Unknown') + ' · ' + fmtDateTime(n.created_at)),
            (n.user_id === S.user.id || S.user.role === 'admin') ? h('button', { class: 'link-btn', type: 'button', onclick: function () {
              api('DELETE', '/notes/' + n.id).then(load).catch(fail);
            } }, 'Delete') : null), h('p', null, n.body)));
        });
      }).catch(fail);
    };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!ta.value.trim()) return;
      api('POST', '/notes', { entity_type: res, entity_id: id, body: ta.value }).then(function () { ta.value = ''; load(); }).catch(fail);
    });
    load();
    return h('section', { class: 'card' }, h('h2', null, 'Notes'), form, list);
  }

  function convertInquiry(rec) {
    var open = h('input', { type: 'checkbox', name: 'open_engagement', checked: true });
    var title = h('input', { name: 'engagement_title', value: (rec.company || rec.name) + (rec.package_name ? ' — ' + rec.package_name : ' — AI pilot') });
    var clientSel = h('select', { name: 'client_id' }, h('option', { value: '' }, 'Create a new client from this inquiry'),
      (S.lookups.clients || []).map(function (c) { return h('option', { value: String(c.id) }, 'Link to: ' + c.label); }));
    formDialog('Convert to client', [
      { name: 'client_id', label: 'Client', input: clientSel },
      { name: 'open_engagement', label: 'Open an engagement now', type: 'checkbox', input: open },
      { name: 'package_id', label: 'Package', input: packageSelect(rec.package_id) },
      { name: 'currency', label: 'Client pays in (sets the package price in that currency)', input: currencySelect() },
      { name: 'engagement_title', label: 'Engagement title', input: title },
    ], 'Convert', function (i) {
      return api('POST', '/inquiries/' + rec.id + '/convert', { client_id: i.client_id.value ? Number(i.client_id.value) : null, open_engagement: i.open_engagement.checked, package_id: i.package_id.value ? Number(i.package_id.value) : null, currency: i.currency.value, engagement_title: i.engagement_title.value })
        .then(function (r) { toast('Converted'); return loadLookups().then(function () { refreshCounts(); go(r.engagement_id ? '#/engagements/' + r.engagement_id : '#/clients/' + r.client_id); }); });
    });
  }

  function logTime(engagement) {
    formDialog('Log time — ' + engagement.reference, [
      { name: 'worked_on', label: 'Date', type: 'date', value: new Date().toISOString().slice(0, 10), required: true },
      { name: 'hours', label: 'Hours', type: 'number', step: '0.1', min: '0.1', value: '1', required: true },
      { name: 'description', label: 'Description', required: true },
      { name: 'billable', label: 'Billable', type: 'checkbox', input: h('input', { type: 'checkbox', checked: engagement.billing_type !== 'pro_bono' }) },
    ], 'Log time', function (i) {
      return api('POST', '/time_entries', { engagement_id: engagement.id, worked_on: i.worked_on.value, minutes: Math.round(Number(i.hours.value) * 60), description: i.description.value, billable: i.billable.checked })
        .then(function () { toast('Time logged'); route(); });
    });
  }

  function invoiceTime(engagement) {
    formDialog('Invoice unbilled time', [
      { name: 'rate', label: 'Hourly rate', type: 'number', step: '0.01', min: '0', value: engagement.hourly_rate_cents ? (engagement.hourly_rate_cents / 100).toFixed(2) : '', required: true },
      { name: 'currency', label: 'Currency', input: h('select', { name: 'currency' }, S.meta.resources.invoices.fields.currency.values.map(function (c) { return h('option', { value: c, selected: c === S.currency }, c); })) },
    ], 'Create draft invoice', function (i) {
      return api('POST', '/engagements/' + engagement.id + '/invoice-time', { hourly_rate_cents: Math.round(Number(i.rate.value) * 100), currency: i.currency.value })
        .then(function (r) { toast('Draft ' + r.number + ' created with ' + r.lines + ' lines'); loadLookups(); go('#/invoices/' + r.invoice_id); });
    });
  }

  /* ---------------------------------------------------------------- users */
  function usersView() {
    crumbs([['Users']]);
    var v = view();
    var isAdmin = S.user.role === 'admin';
    append(v, h('div', { class: 'page-head' }, h('h1', null, 'Users'), isAdmin ? h('button', { class: 'btn primary', type: 'button', onclick: function () { userDialog(null); } }, 'Add user') : null));
    var wrap = h('div', { class: 'table-wrap' }); append(v, wrap);
    api('GET', '/users').then(function (d) {
      append(wrap, h('table', { class: 'data' },
        h('thead', null, h('tr', null, ['Name', 'Email', 'Role', 'Active', 'Last sign-in', ''].map(function (x) { return h('th', null, x); }))),
        h('tbody', null, d.rows.map(function (u) {
          return h('tr', null, h('td', null, u.name), h('td', null, u.email), h('td', null, badge(u.role)), h('td', null, u.active ? 'Yes' : 'No'),
            h('td', null, fmtDateTime(u.last_login_at) || 'Never'),
            h('td', null, isAdmin ? h('button', { class: 'btn small', type: 'button', onclick: function () { userDialog(u); } }, 'Edit') : null));
        }))));
    }).catch(fail);
  }

  function userDialog(u) {
    var role = h('select', { name: 'role' }, h('option', { value: 'staff' }, 'Staff'), h('option', { value: 'admin' }, 'Admin'));
    role.value = u ? u.role : 'staff';
    formDialog(u ? 'Edit ' + u.name : 'Add user', [
      { name: 'name', label: 'Name', value: u ? u.name : '', required: true },
      { name: 'email', label: 'Email', type: 'email', value: u ? u.email : '', required: true },
      { name: 'role', label: 'Role', input: role },
      { name: 'password', label: u ? 'New password (leave blank to keep)' : 'Password (min. 10 characters)', type: 'password', required: !u },
      { name: 'active', label: 'Active', type: 'checkbox', input: h('input', { type: 'checkbox', checked: u ? !!u.active : true }) },
    ], u ? 'Save' : 'Create user', function (i) {
      var body = { name: i.name.value, email: i.email.value, role: i.role.value, active: i.active.checked };
      if (i.password.value) body.password = i.password.value;
      return api(u ? 'PATCH' : 'POST', '/users' + (u ? '/' + u.id : ''), body).then(function () { toast('Saved'); loadLookups(); usersView(); });
    });
  }

  /* ------------------------------------------------------------- settings */
  var SETTINGS_FIELDS = [
    ['firm_name', 'Firm name'], ['tagline', 'Tagline'], ['headline', 'Home page headline'], ['intro', 'Introduction (home page)', 'text'],
    ['about', 'About page (Markdown)', 'text'], ['hero_stats', 'Home page figures (one per line: value|label)', 'text'],
    ['show_prices', 'Show prices on the website', 'yesno'],
    ['price_currency', 'Currency shown first on the website', 'currency'],
    ['payment_instructions', 'Payment instructions printed on invoices (mobile money numbers, bank details)', 'text'],
    ['booking_url', 'Cal.com or Calendly booking link (embedded on /book)'], ['email', 'Public email'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number'],
    ['address', 'Address', 'text'], ['office_hours', 'Office hours'], ['default_currency', 'Default currency (USD, XOF, GHS, NGN, EUR)'],
    ['linkedin_url', 'LinkedIn URL'], ['instagram_url', 'Instagram URL'], ['facebook_url', 'Facebook URL'], ['tiktok_url', 'TikTok URL'],
  ];
  function settingsView() {
    crumbs([['Site settings']]);
    var v = view();
    var isAdmin = S.user.role === 'admin';
    append(v, h('div', { class: 'page-head' }, h('h1', null, 'Site settings')));
    api('GET', '/settings').then(function (s) {
      var inputs = {};
      var grid = h('div', { class: 'form-grid' }, SETTINGS_FIELDS.map(function (f) {
        var input = f[2] === 'text' ? h('textarea', { id: 's-' + f[0], rows: f[0] === 'about' ? 8 : 3, value: s[f[0]] || '' })
          : f[2] === 'currency' ? h('select', { id: 's-' + f[0] }, CURRENCY_CHOICES.map(function (c) { return h('option', { value: c[0] }, c[1]); }))
          : f[2] === 'yesno' ? h('select', { id: 's-' + f[0] }, h('option', { value: 'yes' }, 'Yes: show package prices'), h('option', { value: 'no' }, 'No: show "Fixed price, quoted after a call"'))
          : h('input', { id: 's-' + f[0], value: s[f[0]] || '' });
        if (f[2] === 'yesno') input.value = s[f[0]] === 'no' ? 'no' : 'yes';
        if (f[2] === 'currency') input.value = s[f[0]] || 'XOF';
        input.disabled = !isAdmin;
        inputs[f[0]] = input;
        return h('div', { class: 'f' + (f[2] === 'text' ? ' wide' : '') }, h('label', { for: input.id }, f[1]), input);
      }));
      var form = h('form', { class: 'card' }, grid, h('div', { class: 'form-actions' }, isAdmin ? h('button', { class: 'btn primary', type: 'submit' }, 'Save settings') : h('span', { class: 'muted small' }, 'Only admins can change settings.'), h('a', { class: 'btn', href: '/', target: '_blank', rel: 'noopener' }, 'Preview site ↗')));
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var body = {}; Object.keys(inputs).forEach(function (k) { body[k] = inputs[k].value; });
        api('PUT', '/settings', body).then(function (r) { S.currency = r.default_currency || S.currency; S.priceCurrency = r.price_currency || S.priceCurrency; toast('Settings saved'); }).catch(fail);
      });
      append(v, form);
      if (isAdmin) append(v, integrationsPanel());
    }).catch(fail);
  }

  function integrationsPanel() {
    var box = h('section', { class: 'card integrations' }, h('h2', null, 'Connections'), h('p', { class: 'muted small' }, 'Keys are set on the server (.env file), never here. This only shows whether each one is connected.'));
    api('GET', '/integrations').then(function (r) {
      var row = function (name, ok, detail) {
        return h('div', { class: 'int-row' }, h('span', { class: 'badge ' + (ok ? 'active' : 'overdue') }, ok ? 'Connected' : 'Not set'), h('strong', null, name), h('span', { class: 'muted small' }, detail));
      };
      var url = h('code', null, r.leads_webhook.url);
      var copy = h('button', { class: 'btn small', type: 'button', onclick: function () {
        navigator.clipboard.writeText(r.leads_webhook.url).then(function () { toast('Webhook address copied'); }, function () { toast(r.leads_webhook.url); });
      } }, 'Copy');
      append(box,
        row('Social media leads', r.leads_webhook.configured, r.leads_webhook.configured ? 'Your automation posts leads here:' : 'Set LEADS_API_KEY (24+ characters) to switch on the lead webhook.'),
        h('div', { class: 'int-url' }, url, copy),
        h('details', { class: 'small' }, h('summary', null, 'How to connect Facebook, Instagram, LinkedIn or TikTok lead forms'),
          h('ol', null,
            h('li', null, 'In Make, Zapier or n8n, start from the platform\'s "New lead" trigger (for example Facebook Lead Ads → New lead).'),
            h('li', null, 'Add an HTTP action: POST to the address above, with header Authorization: Bearer <your LEADS_API_KEY>, body type JSON.'),
            h('li', null, 'Send: full_name, email, phone, company, message, source (facebook, instagram, linkedin, tiktok, whatsapp), campaign, lead_id. Other names such as first_name/last_name, phone_number or Meta\'s field_data also work.'),
            h('li', null, 'Each lead appears in Inquiries with its source, the team gets an email alert, and the contact is copied to HubSpot as a new lead.'))),
        row('HubSpot CRM', r.hubspot.configured, r.hubspot.configured ? 'Website and social leads are copied to HubSpot.' : 'Set HUBSPOT_TOKEN to copy leads into HubSpot.'),
        row('Email sending', r.email.configured, r.email.configured ? 'Sending as ' + r.email.from : 'Set SMTP_HOST, SMTP_USER and SMTP_PASS (Google Workspace). Until then, emails wait in the Outbox.'),
        row('Cal.com booking page', r.booking.configured, r.booking.configured ? r.booking.url : 'Paste your Cal.com link in the booking field above.'));
    }).catch(function (err) { append(box, h('p', { class: 'error' }, err.message)); });
    return box;
  }

  /* -------------------------------------------------------------- account */
  function accountView() {
    crumbs([['My account']]);
    var v = view();
    var cur = h('input', { type: 'password', id: 'a-cur', autocomplete: 'current-password', required: true });
    var np = h('input', { type: 'password', id: 'a-new', autocomplete: 'new-password', minlength: 10, required: true });
    var np2 = h('input', { type: 'password', id: 'a-new2', autocomplete: 'new-password', required: true });
    var form = h('form', { class: 'card' }, h('h2', null, 'Change password'), h('div', { class: 'form-grid' },
      h('div', { class: 'f' }, h('label', { for: 'a-cur' }, 'Current password'), cur),
      h('div', { class: 'f' }, h('label', { for: 'a-new' }, 'New password (min. 10 characters)'), np),
      h('div', { class: 'f' }, h('label', { for: 'a-new2' }, 'Confirm new password'), np2)),
      h('div', { class: 'form-actions' }, h('button', { class: 'btn primary', type: 'submit' }, 'Update password')));
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (np.value !== np2.value) return toast('New passwords do not match', true);
      api('POST', '/auth/password', { current_password: cur.value, new_password: np.value }).then(function () { form.reset(); toast('Password updated. Other sessions were signed out.'); }).catch(fail);
    });
    append(v, h('div', { class: 'page-head' }, h('h1', null, 'My account')),
      h('section', { class: 'card' }, h('dl', { class: 'kv' }, h('dt', null, 'Name'), h('dd', null, S.user.name), h('dt', null, 'Email'), h('dd', null, S.user.email), h('dt', null, 'Role'), h('dd', null, S.user.role))),
      h('div', { class: 'small' }, ' '), form);
  }

  /* ----------------------------------------------------------------- boot */
  api('GET', '/auth/me').then(start).catch(showLogin);
})();
