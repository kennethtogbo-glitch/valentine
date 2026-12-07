// Amani & Partners — back office single-page app (vanilla JS, schema-driven from /api/admin/meta)
(function () {
  'use strict';

  var S = { meta: null, lookups: {}, user: null, currency: 'USD', counts: {} };
  var GROUPS = ['Pipeline', 'Practice', 'Billing', 'Website', 'System'];
  var LOOKUP_RESOURCES = ['clients', 'matters', 'services', 'team_members', 'invoices'];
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
    var map = { service_title: 'Service', assigned_name: 'Assigned', client_name: 'Client', owner_name: 'Partner', lead_name: 'Lead',
      matter_reference: 'Matter', user_name: 'User', invoice_number: 'Invoice', author_name: 'Author', total_cents: 'Total',
      amount_cents: 'Amount', unbilled_minutes: 'Unbilled', open_matters: 'Open matters', created_at: 'Received', entity_type: 'Entity', entity_id: 'ID' };
    return map[key] || humanize(key);
  }
  var BADGE_KEYS = ['status', 'priority', 'mode', 'kind', 'billing_type', 'source', 'role'];
  function badge(v) { return h('span', { class: 'badge ' + v }, String(v).replace(/_/g, ' ')); }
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
  function isNumCol(key) { return /_cents$|minutes$|^quantity$|^open_matters$/.test(key); }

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
      S.meta = r[0]; S.user = r[0].user; S.currency = r[0].currency || 'USD';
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
    var counts = { inquiries: S.counts.new_inquiries, appointments: S.counts.consultations_to_confirm };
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
      append(v, h('div', { class: 'grid kpis' },
        kpi('New inquiries', c.new_inquiries, '#/inquiries?status=new', c.inquiries_30d + ' in the last 30 days', c.new_inquiries > 0),
        kpi('Upcoming consultations', c.upcoming_consultations, '#/appointments?status=requested,confirmed', c.consultations_to_confirm + ' awaiting confirmation'),
        kpi('Open matters', c.open_matters, '#/matters?status=open', c.active_clients + ' active clients'),
        kpi('My open tasks', c.my_open_tasks, '#/tasks?assigned_to=' + S.user.id + '&status=todo,in_progress', c.overdue_tasks + ' overdue firm-wide', c.overdue_tasks > 0),
        kpi('Unbilled time', fmtHours(c.unbilled_minutes), '#/time_entries?billable=1&invoice_id=none', 'You: ' + fmtHours(c.my_minutes_7d) + ' this week'),
        kpi('Outstanding', outstanding.length ? outstanding.map(function (x) { return fmtMoney(x.total_cents, x.currency); }).join(' · ') : fmtMoney(0),
          '#/invoices?status=sent', outstanding.reduce(function (n, x) { return n + x.overdue; }, 0) + ' overdue', outstanding.some(function (x) { return x.overdue > 0; }))
      ));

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
        h('section', { class: 'card' }, h('h2', null, 'Upcoming consultations'),
          list(d.upcoming, 'Nothing scheduled.', function (a) {
            return h('li', null, h('div', null, h('a', { href: '#/appointments/' + a.id }, a.name), h('div', { class: 'small muted' }, fmtDateTime(a.scheduled_at) + (a.service_title ? ' · ' + a.service_title : ''))), badge(a.status));
          })),
        h('section', { class: 'card' }, h('h2', null, 'Recent inquiries'),
          list(d.recentInquiries, 'No inquiries yet.', function (q) {
            return h('li', null, h('div', null, h('a', { href: '#/inquiries/' + q.id }, q.name + (q.company ? ' — ' + q.company : '')), h('div', { class: 'small muted' }, fmtDateTime(q.created_at) + (q.service_title ? ' · ' + q.service_title : ''))), badge(q.status));
          })),
        h('section', { class: 'card' }, h('h2', null, 'My tasks'),
          list(d.myTasks, 'You are all caught up.', function (t) {
            var overdue = t.due_on && t.due_on < new Date().toISOString().slice(0, 10);
            return h('li', null, h('div', null, h('a', { href: '#/tasks/' + t.id }, t.title), h('div', { class: 'small muted' }, (t.matter_reference || 'No matter') + (t.due_on ? ' · due ' + fmtDate(t.due_on) : ''))), badge(overdue ? 'overdue' : t.priority));
          })),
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
      else return;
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
      append(tableWrap, dataTable(res, meta.columns, data.rows, function (row) { go('#/' + res + '/' + row.id); }));
      append(pager, h('span', null, data.total + ' record' + (data.total === 1 ? '' : 's')), h('span', { class: 'actions' },
        h('button', { class: 'btn small', disabled: page <= 1, onclick: function () { setQuery('page', page - 1); } }, '← Prev'),
        h('span', null, ' Page ' + data.page + ' of ' + data.pages + ' '),
        h('button', { class: 'btn small', disabled: page >= data.pages, onclick: function () { setQuery('page', page + 1); } }, 'Next →')));
    }).catch(function (err) { clear(tableWrap); append(tableWrap, h('div', { class: 'empty' }, err.message)); });
  }

  function dataTable(res, columns, rows, onClick) {
    return h('table', { class: 'data' },
      h('thead', null, h('tr', null, columns.map(function (c) { return h('th', { class: isNumCol(c) ? 'num' : null, scope: 'col' }, label(res, c)); }))),
      h('tbody', null, rows.map(function (row) {
        var tr = h('tr', { class: onClick ? 'clickable' : null }, columns.map(function (c, i) {
          var content = cell(c, row);
          if (i === 0 && onClick) content = h('a', { href: '#/' + res + '/' + row.id }, content || '(untitled)');
          return h('td', { class: isNumCol(c) ? 'num' : (c === 'description' || c === 'message' || c === 'subject' ? 'truncate' : /_(on|at)$/.test(c) ? 'nowrap' : null) }, content);
        }));
        if (onClick) tr.addEventListener('click', function (ev) { if (ev.target.tagName !== 'A' && ev.target.tagName !== 'BUTTON') onClick(row); });
        return tr;
      })));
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
      if (res === 'matters') title = rec.reference + ' — ' + rec.title;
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
    if (res === 'clients') {
      out.push(h('a', { class: 'btn', href: '#/matters/new?client_id=' + rec.id }, 'New matter'));
      out.push(h('a', { class: 'btn', href: '#/invoices/new?client_id=' + rec.id }, 'New invoice'));
    }
    if (res === 'matters') {
      out.push(h('button', { class: 'btn', type: 'button', onclick: function () { logTime(rec); } }, 'Log time'));
      out.push(h('a', { class: 'btn', href: '#/tasks/new?matter_id=' + rec.id }, 'New task'));
      if (rec.unbilled_minutes > 0) out.push(h('button', { class: 'btn primary', type: 'button', onclick: function () { invoiceTime(rec); } }, 'Invoice unbilled time (' + fmtHours(rec.unbilled_minutes) + ')'));
    }
    if (res === 'invoices') {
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
      append(main, relatedPanel('Matters', 'matters', { client_id: rec.id }, ['reference', 'title', 'lead_name', 'status'], '#/matters/new?client_id=' + rec.id));
      append(main, relatedPanel('Invoices', 'invoices', { client_id: rec.id }, ['number', 'issued_on', 'total_cents', 'status'], '#/invoices/new?client_id=' + rec.id));
    }
    if (res === 'matters') {
      append(side, h('section', { class: 'card' }, h('h2', null, 'Summary'), h('dl', { class: 'kv' },
        h('dt', null, 'Client'), h('dd', null, h('a', { href: '#/clients/' + rec.client_id }, rec.client_name)),
        h('dt', null, 'Total time'), h('dd', null, fmtHours(rec.total_minutes)),
        h('dt', null, 'Unbilled'), h('dd', null, fmtHours(rec.unbilled_minutes)),
        rec.hourly_rate_cents ? [h('dt', null, 'Unbilled value'), h('dd', null, fmtMoney(Math.round(rec.unbilled_minutes / 60 * rec.hourly_rate_cents)))] : null)));
      append(main, relatedPanel('Tasks', 'tasks', { matter_id: rec.id }, ['title', 'assigned_name', 'priority', 'due_on', 'status'], '#/tasks/new?matter_id=' + rec.id));
      append(main, relatedPanel('Time entries', 'time_entries', { matter_id: rec.id }, ['worked_on', 'user_name', 'minutes', 'description', 'invoice_number'], '#/time_entries/new?matter_id=' + rec.id));
      append(main, relatedPanel('Invoices', 'invoices', { matter_id: rec.id }, ['number', 'issued_on', 'total_cents', 'status'], null));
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
    var open = h('input', { type: 'checkbox', name: 'open_matter', checked: true });
    var title = h('input', { name: 'matter_title', value: (rec.company || rec.name) + (rec.service_title ? ' — ' + rec.service_title : ' — new engagement') });
    var clientSel = h('select', { name: 'client_id' }, h('option', { value: '' }, 'Create a new client from this inquiry'),
      (S.lookups.clients || []).map(function (c) { return h('option', { value: String(c.id) }, 'Link to: ' + c.label); }));
    formDialog('Convert to client', [
      { name: 'client_id', label: 'Client', input: clientSel },
      { name: 'open_matter', label: 'Open a matter now', type: 'checkbox', input: open },
      { name: 'matter_title', label: 'Matter title', input: title },
    ], 'Convert', function (i) {
      return api('POST', '/inquiries/' + rec.id + '/convert', { client_id: i.client_id.value ? Number(i.client_id.value) : null, open_matter: i.open_matter.checked, matter_title: i.matter_title.value })
        .then(function (r) { toast('Converted'); return loadLookups().then(function () { refreshCounts(); go(r.matter_id ? '#/matters/' + r.matter_id : '#/clients/' + r.client_id); }); });
    });
  }

  function logTime(matter) {
    formDialog('Log time — ' + matter.reference, [
      { name: 'worked_on', label: 'Date', type: 'date', value: new Date().toISOString().slice(0, 10), required: true },
      { name: 'hours', label: 'Hours', type: 'number', step: '0.1', min: '0.1', value: '1', required: true },
      { name: 'description', label: 'Description', required: true },
      { name: 'billable', label: 'Billable', type: 'checkbox', input: h('input', { type: 'checkbox', checked: matter.billing_type !== 'pro_bono' }) },
    ], 'Log time', function (i) {
      return api('POST', '/time_entries', { matter_id: matter.id, worked_on: i.worked_on.value, minutes: Math.round(Number(i.hours.value) * 60), description: i.description.value, billable: i.billable.checked })
        .then(function () { toast('Time logged'); route(); });
    });
  }

  function invoiceTime(matter) {
    formDialog('Invoice unbilled time', [
      { name: 'rate', label: 'Hourly rate', type: 'number', step: '0.01', min: '0', value: matter.hourly_rate_cents ? (matter.hourly_rate_cents / 100).toFixed(2) : '', required: true },
      { name: 'currency', label: 'Currency', input: h('select', { name: 'currency' }, S.meta.resources.invoices.fields.currency.values.map(function (c) { return h('option', { value: c, selected: c === S.currency }, c); })) },
    ], 'Create draft invoice', function (i) {
      return api('POST', '/matters/' + matter.id + '/invoice-time', { hourly_rate_cents: Math.round(Number(i.rate.value) * 100), currency: i.currency.value })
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
    ['firm_name', 'Firm name'], ['tagline', 'Tagline'], ['intro', 'Introduction (home & about)', 'text'], ['about', 'About page (Markdown)', 'text'],
    ['hero_stats', 'Home page figures (one per line: value|label)', 'text'], ['email', 'Public email'], ['phone', 'Phone'], ['address', 'Address', 'text'],
    ['office_hours', 'Office hours'], ['default_currency', 'Default currency'], ['linkedin_url', 'LinkedIn URL'], ['twitter_url', 'X / Twitter URL'],
  ];
  function settingsView() {
    crumbs([['Site settings']]);
    var v = view();
    var isAdmin = S.user.role === 'admin';
    append(v, h('div', { class: 'page-head' }, h('h1', null, 'Site settings')));
    api('GET', '/settings').then(function (s) {
      var inputs = {};
      var grid = h('div', { class: 'form-grid' }, SETTINGS_FIELDS.map(function (f) {
        var input = f[2] === 'text' ? h('textarea', { id: 's-' + f[0], rows: f[0] === 'about' ? 8 : 3, value: s[f[0]] || '' }) : h('input', { id: 's-' + f[0], value: s[f[0]] || '' });
        input.disabled = !isAdmin;
        inputs[f[0]] = input;
        return h('div', { class: 'f' + (f[2] === 'text' ? ' wide' : '') }, h('label', { for: input.id }, f[1]), input);
      }));
      var form = h('form', { class: 'card' }, grid, h('div', { class: 'form-actions' }, isAdmin ? h('button', { class: 'btn primary', type: 'submit' }, 'Save settings') : h('span', { class: 'muted small' }, 'Only admins can change settings.'), h('a', { class: 'btn', href: '/', target: '_blank', rel: 'noopener' }, 'Preview site ↗')));
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var body = {}; Object.keys(inputs).forEach(function (k) { body[k] = inputs[k].value; });
        api('PUT', '/settings', body).then(function (r) { S.currency = r.default_currency || S.currency; toast('Settings saved'); }).catch(fail);
      });
      append(v, form);
    }).catch(fail);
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
