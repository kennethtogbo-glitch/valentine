// Voice-over reels: script, titles, stickers and phone actions. Times anchor to spoken words ('@word').
'use strict';
const { B } = require('./reels');
const { esc, C, at, typed } = B;
const L = 60, Rx = 868; // sticker columns (left / right of the phone)
const CTA = (thing, word) => `Want this for your ${thing}? Comment ${word}, and I'll show you how it would work for you. Or book a free call on our website.`;

// ---------- screen pieces ----------
const mail = (from, subj, time, a, pdf = true) => `<div style="display:flex;gap:12px;padding:14px 6px;border-bottom:1px solid ${C.line}"${at(a, { fx: 'msg' })}><div style="flex:none;width:46px;height:46px;border-radius:50%;background:${C.navy};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700">${esc(from[0])}</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;font-size:19px;font-weight:700"><span>${esc(from)}</span><span style="font-size:15px;color:${C.grey};font-weight:500">${esc(time)}</span></div><div style="font-size:16px;color:${C.grey};margin:2px 0 6px">${esc(subj)}</div>${pdf ? `<span style="display:inline-flex;align-items:center;gap:6px;border:1.5px solid ${C.line};border-radius:8px;padding:4px 8px;font-size:14px;font-weight:600">📄 PDF</span>` : ''}</div></div>`;
const PC = { r: ['#FBE3E3', C.red], g: ['#DDF1E5', C.green], y: ['#FBEBD3', '#A36614'], b: ['#DFE9FB', C.blue], n: ['#EEF0F4', C.grey] };
const pill = (x, c = 'n', a, style = '') => `<span class="pill" style="background:${PC[c][0]};color:${PC[c][1]};${style}"${a != null ? at(a, { fx: 'pop' }) : ''}>${esc(x)}</span>`;
const kv = (k, v, a, bold = true) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:12px 2px;border-bottom:1px solid ${C.line};font-size:18px"${at(a, { fx: 'msg' })}><span style="color:${C.grey}">${esc(k)}</span><span style="text-align:right;${bold ? 'font-weight:700' : ''}">${v}</span></div>`;
const check = (c, text, a) => `<div style="display:flex;gap:12px;align-items:center;padding:10px 2px;font-size:18px"${at(a, { fx: 'msg' })}>${pill(c === 'g' ? '✓' : c === 'r' ? '✕' : '!', c, null, 'min-width:38px;text-align:center')}<span>${esc(text)}</span></div>`;
const tile = (l, v, a, o = {}) => `<div style="background:#F5F6F9;border-radius:14px;padding:14px"${at(a, { fx: 'msg' })}><div style="font-size:14px;color:${C.grey};font-weight:600">${esc(l)}</div><div style="font-size:32px;font-weight:700">${esc(o.pre || '')}<span data-to="${v}"${at(a, { fx: 'count', d: 1 })}></span>${esc(o.suf || '')}</div>${o.delta ? `<div style="font-size:14px;font-weight:700;color:${o.delta[0] === '-' ? C.red : C.green}">${esc(o.delta)}</div>` : ''}</div>`;
const tiles = (arr) => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${arr.join('')}</div>`;
const bar = (l, pct, a, o = {}) => `<div style="display:flex;align-items:center;gap:10px;margin:10px 0"${at(a)}><div style="width:150px;font-size:16px;font-weight:600">${esc(l)}</div><div style="flex:1;height:20px;background:#EEF0F4;border-radius:6px;overflow:hidden"><div style="height:100%;background:${o.c || C.navy};border-radius:6px" data-w="${pct}"${at(a, { fx: 'grow', d: 0.8 })}></div></div><b style="width:60px;text-align:right;font-size:16px">${esc(o.lab || pct + '%')}</b></div>`;
const btn = (x, pressAt, color = C.green, a) => `<div style="margin-top:16px;text-align:center;padding:15px;border-radius:14px;font-size:20px;font-weight:700;border:2px solid ${color};color:${color}" data-bg="${color}"${pressAt != null ? at(pressAt, { fx: 'press' }) : ''}>${esc(x)}</div>`;
const box = (html, a, c = '#FFF7E6', bc = C.gold) => `<div style="margin-top:14px;background:${c};border-left:5px solid ${bc};border-radius:10px;padding:14px 16px;font-size:18px;line-height:1.4"${at(a, { fx: 'msg' })}>${html}</div>`;
const h = (x, a) => `<div style="font-size:15px;font-weight:700;color:${C.grey};letter-spacing:.08em;margin:16px 0 6px"${a != null ? at(a) : ''}>${esc(x)}</div>`;
const field = (k, v, a) => `<div style="margin-bottom:14px"${at(a, { fx: 'msg' })}><div style="font-size:15px;color:${C.grey};font-weight:600;margin-bottom:5px">${esc(k)}</div><div style="border:2px solid ${C.line};border-radius:10px;padding:11px 12px;font-size:18px;min-height:46px">${typed(a + 0.15, v, 0.6)}</div></div>`;
const hlbox = (top, left, w, hh, a, lab, c = C.gold) => `<div style="position:absolute;left:${left}px;top:${top}px;width:${w}px;height:${hh}px;border:3px solid ${c};border-radius:8px;background:${c}22"${at(a, { fx: 'pop' })}><span style="position:absolute;right:-4px;top:-16px;background:${c};color:#fff;font-size:13px;font-weight:700;padding:2px 8px;border-radius:6px">${esc(lab)}</span></div>`;
const scan = (a, b, y1 = 600) => `<div style="position:absolute;left:0;right:0;height:5px;background:${C.gold};box-shadow:0 0 18px ${C.gold}" data-y0="10" data-y1="${y1}"${at(a, { fx: 'scan', d: Math.max(0.5, b - a), b: b + 0.3 })}></div>`;
const mk = (text, a, c = '#F3DE9E') => `<span data-c="${c}"${at(a, { fx: 'mark' })}>${text}</span>`;
const S = (e, l, x, y, at_, o = {}) => ({ e, l, x, y, at: at_, ...o });

module.exports = [
  // ============================== R01 customer service
  { id: 'R01', slug: 'customer-service-agent', voice: 'f', keyword: 'AGENT', ctaSub: 'and I’ll show you how it would work for your business',
    beats: [
      { title: 'How shops answer customers *at midnight*', big: true,
        say: "Here's how smart shops answer every customer on WhatsApp, even at midnight, without hiring anyone.",
        stick: [S('🛍️', 'Fashion', L, 520), S('🍔', 'Restaurant', Rx, 600), S('💊', 'Pharmacy', L, 980), S('📱', 'Electronics', Rx, 1080)],
        do: [{ show: 'chat', at: 0, head: B.chatHead('Kofi Fashion', 'AI assistant · online', 'KF') }] },
      { step: 'STEP 1', title: 'A customer writes *at 11:40 PM*', say: "It's eleven forty at night. A customer asks: where is my order?",
        stick: [S('🌙', '11:40 PM', L, 640, '@night')], do: [{ at: '@asks', html: B.msg('c', 'Hi, where is my order #2041? 😟', { time: '23:40' }) }] },
      { step: 'STEP 2', title: 'The AI *checks your system*', say: 'In seconds, the AI agent checks your order system, and replies with the real status, the delivery time, and the courier.',
        stick: [S('⚡', 'Replied in 4 sec', Rx, 560, '@seconds'), S('📦', 'Live order data', L, 1100, '@status')],
        do: [{ at: '@seconds', over: B.typing() }, { at: '@replies', html: B.msg('a', 'Hello Ama! I found your order 👇', { time: '23:40', card: { title: 'Order #2041', rows: [['Status', 'Out for delivery'], ['Arrives', 'Tomorrow 10:00–12:00'], ['Courier', 'Yao']] } }) }] },
      { step: 'STEP 3', title: 'It *takes action*, not just answers', say: 'Now she wants it delivered to her office instead. The agent updates the address, and tells the courier. Done.',
        stick: [S('✅', 'Address updated', L, 700, '@updates'), S('🚚', 'Courier notified', Rx, 980, '@courier')],
        do: [{ at: '@wants', html: B.msg('c', 'Can you deliver to my office instead?', { time: '23:41' }) }, { at: '@agent', over: B.typing() }, { at: '@updates', html: B.msg('a', 'Done ✅ New address saved: Bd du 13 Janvier, Lome. The courier is updated.', { time: '23:41' }) }] },
      { step: 'STEP 4', title: 'Tricky case? *Your team takes over*', say: 'If a question is tricky, the agent hands it to your team, with the whole conversation, so nobody asks twice.',
        stick: [S('🙋🏾‍♀️', 'Human takeover', Rx, 620, '@hands'), S('🧠', 'Full context', L, 1040, '@conversation')],
        do: [{ at: '@hands', html: B.note('Complex request → passed to Esi (sales team) with the full chat') }] },
      { step: 'THE BEST PART', title: 'Any language, and it *never sleeps*', say: 'The best part? It speaks any language your customers speak, and it never sleeps.',
        stick: [S('🌍', 'Any language', L, 640, '@language'), S('🗣️', 'Français · Swahili · العربية', Rx, 760, '@speak'), S('😴', 'Never sleeps', L, 1120, '@sleeps')],
        do: [{ at: '@language', html: B.msg('c', 'Merci beaucoup ! 🙏', { time: '23:42' }) }, { at: '@speak', html: B.msg('a', 'Avec plaisir, Ama ! Bonne nuit 😊', { time: '23:42' }) }] },
      { title: 'Want this for *your business*?', big: true, say: CTA('business', 'agent') },
    ] },

  // ============================== R02 clinic booking
  { id: 'R02', slug: 'clinic-booking', voice: 'm', keyword: 'BOOK', ctaSub: 'and I’ll show you how it works for your clinic',
    beats: [
      { title: 'How clinics book patients *on WhatsApp*', big: true, say: "Here's how clinics book patients on WhatsApp, with an AI agent, and nobody on the phone.",
        stick: [S('🦷', 'Dental', L, 540), S('👁️', 'Eye clinic', Rx, 620), S('💆🏾', 'Physio & spa', L, 1000), S('🩺', 'GP', Rx, 1100)],
        do: [{ show: 'chat', at: 0, head: B.chatHead('Clinique Espoir', 'Booking assistant · online', 'CE') }] },
      { step: 'STEP 1', title: 'A patient *says “Hi”*', say: 'A patient with a toothache sends one word: hi.',
        stick: [S('😖', 'Toothache', L, 680, '@toothache')], do: [{ at: '@hi', html: B.msg('c', 'Hi 👋', { time: '07:58' }) }] },
      { step: 'STEP 2', title: 'Welcome + *3 buttons*', say: 'In seconds, the agent welcomes her, with three buttons: book, prices, or talk to reception.',
        stick: [S('⚡', 'Replies in seconds', Rx, 600, '@seconds'), S('🌙', 'Even at midnight', L, 1080, '@reception')],
        do: [{ at: '@seconds', over: B.typing() }, { at: '@welcomes', html: (a, R) => B.msg('a', 'Welcome to Clinique Espoir 🦷 How can we help?', { time: '07:58', btns: ['📅 Book an appointment', '💵 Prices', '👩🏾‍💼 Talk to reception'], pick: 0, pickAt: R(0.97) })(a) }] },
      { step: 'STEP 3', title: 'Only *free slots*', say: 'She picks a date, and sees only the free slots for her dentist. No double booking.',
        stick: [S('🚫', 'No double booking', Rx, 720, '@double')],
        do: [{ at: '@sees', html: (a, R) => B.msg('a', 'Dr Mensah · Wednesday 14 · free slots:', { time: '07:59', btns: ['09:30', '15:00', '16:30'], pick: 1, pickAt: R(0.97) })(a) }] },
      { step: 'STEP 4', title: 'Booked, *with a deposit*', say: 'She taps three PM, pays a small deposit by mobile money, and gets her confirmation.',
        stick: [S('📱', 'Mobile money', L, 700, '@mobile'), S('✅', 'Confirmed', Rx, 1060, '@confirmation')],
        do: [{ at: '@confirmation', html: B.msg('a', 'You’re booked ✅', { time: '08:00', card: { title: 'Booking #B-104', rows: [['Doctor', 'Dr Mensah'], ['When', 'Wed 14 · 15:00'], ['Deposit', '$10 paid ✓']] } }) }] },
      { step: 'STEP 5', title: 'The calendar *fills itself*', say: "The clinic's calendar fills itself. Nobody types anything.",
        stick: [S('✍️', 'Nothing to type', L, 760, '@nobody')], do: [{ at: '@calendar', over: B.banner('📅', 'New booking · Wed 14 · 15:00', 'Reception calendar · now') }] },
      { step: 'THE BEST PART', title: 'Reminders *the day before*', say: 'And the day before, the reminder goes out by itself. Patients confirm, or reschedule, in one tap.',
        stick: [S('⏰', '24h reminder', Rx, 620, '@reminder'), S('📉', 'Fewer no-shows', L, 1080, '@confirm')],
        do: [{ at: '@reminder', html: B.msg('a', 'Reminder: Dr Mensah tomorrow at 15:00 🦷', { time: 'Tue 15:00', btns: ['✅ Confirm', '🔁 Reschedule'], pick: 0, pickAt: null }) }, { at: '@confirm', html: B.msg('c', 'Confirmed, see you tomorrow 👍', { time: 'Tue 15:02' }) }] },
      { title: 'Want this for *your clinic*?', big: true, say: CTA('clinic', 'book') },
    ] },

  // ============================== R03 lead to booked call
  { id: 'R03', slug: 'lead-to-booked-call', voice: 'f', keyword: 'CALL', ctaSub: 'and I’ll show you how it would work for your business',
    beats: [
      { title: 'Answer every lead *in 60 seconds*', big: true, say: "Most businesses answer a new lead after two days. Here's how to answer in sixty seconds, automatically.",
        stick: [S('🐢', '2 days', L, 600, '@two'), S('⚡', '60 seconds', Rx, 760, '@sixty')],
        do: [{ show: 'form', at: 0, head: B.appHead('yourcompany.com · Contact', C.navy, '🌐') }] },
      { step: 'STEP 1', title: 'A visitor *fills your form*', say: 'A visitor fills your contact form: her name, her company, and what she needs.',
        stick: [S('📝', 'Website form', L, 640, '@visitor')],
        do: [{ at: '@name', html: (a) => field('Name', 'Adjoa Mensah', a) }, { at: '@company', html: (a) => field('Company', 'Mensah Logistics', a) }, { at: '@needs', html: (a, R) => field('What do you need?', 'Automate our invoicing', a) + btn('Send', R(0.98), C.navy) }] },
      { step: 'STEP 2', title: 'Your CRM is *updated*', say: "Instantly, she's added to your CRM, with a new deal, assigned to the right person.",
        stick: [S('🗂️', 'Contact created', Rx, 600, '@crm'), S('👤', 'Assigned', L, 1060, '@person')],
        do: [{ L: 'crm', show: 'crm', at: '@instantly', head: B.appHead('HubSpot CRM', '#FF7A59', '◎') }, { L: 'crm', at: '@crm', html: (a) => `<div style="font-size:28px;font-weight:700"${at(a)}>Adjoa Mensah</div>` + kv('Company', 'Mensah Logistics', a + 0.2) }, { L: 'crm', at: '@deal', html: (a) => kv('Deal', 'Invoice automation · New', a) }, { L: 'crm', at: '@person', html: (a) => kv('Owner', 'Kenneth', a) }] },
      { step: 'STEP 3', title: 'A *personal* reply', say: 'A personal email goes out, written for her request, not a generic template.',
        stick: [S('✍️', 'Written for her', Rx, 680, '@request')],
        do: [{ L: 'mail', show: 'mail', at: '@personal', head: B.appHead('Email · sent', '#D93025', '✉️'), html: (a) => `<div style="font-size:16px;color:${C.grey}">To: Adjoa Mensah</div><div style="font-size:20px;font-weight:700;margin:6px 0 14px">Automating your invoicing</div><div style="font-size:18px;line-height:1.5;white-space:pre-wrap">${typed(a + 0.3, 'Hi Adjoa,\nThanks for reaching out about invoicing at Mensah Logistics. Most logistics firms we work with save hours every week here.\nPick a time that suits you 👇', 3.2)}</div>` }] },
      { step: 'STEP 4', title: 'The call is *booked*', say: 'It includes your calendar link. She picks Thursday at ten. The call is booked.',
        stick: [S('📅', 'Thu 10:00', L, 720, '@thursday')],
        do: [{ L: 'mail', at: '@link', html: (a, R) => btn('📅 Book a 30-min call', R('@picks'), C.blue) }, { at: '@booked', over: B.banner('📅', 'Discovery call · Thu 10:00 · Adjoa', 'Calendar · Google Meet link sent', 470) }] },
      { step: 'THE BEST PART', title: 'No lead is *forgotten*', say: "And if she doesn't book, a polite follow up goes out two days later. No lead is forgotten.",
        stick: [S('🔁', 'Auto follow-up', Rx, 640, '@follow'), S('🎯', 'Zero leads lost', L, 1060, '@forgotten')],
        do: [{ L: 'mail', at: '@follow', html: (a) => box('🔁 <b>Follow-up scheduled</b> · Saturday 09:00 if no booking', a) }] },
      { title: 'Want this for *your business*?', big: true, say: CTA('business', 'call') },
    ] },

  // ============================== R04 invoices
  { id: 'R04', slug: 'invoice-data-entry', voice: 'm', keyword: 'INVOICE', ctaSub: 'and I’ll show you how it works with your own invoices',
    beats: [
      { title: 'Stop typing invoices *into Excel*', big: true, say: 'If your team still types supplier invoices into Excel by hand, watch this.',
        stick: [S('🧾', 'Supplier invoices', L, 560), S('⏰', 'Hours every week', Rx, 700), S('😩', 'Typos & late fees', L, 1060)],
        do: [{ show: 'mail', at: 0, head: B.appHead('Inbox · invoices@', C.navy, '✉️') }] },
      { step: 'STEP 1', title: 'Invoices *arrive by email*', say: 'Every invoice your suppliers send lands in one inbox, just like today.',
        stick: [S('📥', 'One inbox', Rx, 600, '@inbox')],
        do: [{ at: '@every', html: (a) => mail('Sahel Packaging', 'Invoice INV-0931', '08:02', a) }, { at: '@suppliers', html: (a) => mail('Lome Print Co.', 'Facture F-224', '08:15', a) }, { at: '@lands', html: (a) => mail('Atlantic Fuel', 'Bill B-7781', '09:40', a) }, { at: '@inbox', html: (a) => mail('Sahel Packaging', 'Invoice INV-0931 (resent)', '10:05', a) }] },
      { step: 'STEP 2', title: 'The AI *reads each one*', say: 'The AI opens each PDF, and reads the supplier, the invoice number, the due date, and the amount.',
        stick: [S('🔍', 'Reads PDFs & photos', L, 600, '@opens'), S('🎯', 'No typing', Rx, 1120, '@amount')],
        do: [{ L: 'pdf', show: 'pdf', at: '@opens', head: B.appHead('INV-0931.pdf', '#3A3F4B', '📄'), html: (a, R) => `<div style="position:relative;background:#fff;border:1px solid ${C.line};border-radius:10px;padding:22px 24px;height:760px;font-size:17px;line-height:1.5">
            <div style="font-size:26px;font-weight:700">SAHEL PACKAGING</div><div style="color:${C.grey};font-size:15px">Zone portuaire, Lome</div>
            <div style="margin-top:24px;display:flex;justify-content:space-between"><div><b>INVOICE</b><br>No. INV-0931</div><div style="text-align:right">Date 15 Jan 2027<br><b>Due 15 Feb 2027</b></div></div>
            <div style="margin-top:28px;border-top:2px solid ${C.ink};padding-top:10px">${[['Cartons 40×30', '$820.00'], ['Tape & labels', '$260.00'], ['Delivery', '$160.00']].map(([k, x]) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid ${C.line}"><span>${k}</span><span>${x}</span></div>`).join('')}</div>
            <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:24px;font-weight:700"><span>TOTAL</span><span>$1,240.00</span></div>
            ${hlbox(14, 14, 480, 64, R('@supplier'), 'Supplier')}${hlbox(100, 14, 170, 58, R('@number'), 'Invoice no.')}${hlbox(100, 300, 194, 58, R('@date'), 'Due date')}${hlbox(348, 14, 480, 46, R('@amount'), 'Amount')}
            ${scan(R('@opens'), R('@amount'), 420)}</div>` }] },
      { step: 'STEP 3', title: 'It *fills your sheet*', say: 'Then it fills your spreadsheet, one row per invoice, in seconds.',
        stick: [S('📊', 'Google Sheets / Excel', Rx, 640, '@fills')],
        do: [{ L: 'sheet', show: 'sheet', at: '@then', head: B.appHead('Supplier invoices · Jan', '#188038', '▦'), html: (a, R) => `<div style="display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:8px;padding:10px 8px;font-size:14px;font-weight:700;color:${C.grey};background:#F1F3F4"><div>SUPPLIER</div><div>DUE</div><div style="text-align:right">AMOUNT</div></div>` +
          [['Sahel Packaging', '15 Feb', '$1,240.00', '@fills'], ['Lome Print Co.', '20 Feb', '$385.50', '@row'], ['Atlantic Fuel', '28 Feb', '$2,910.00', '@invoice']].map(([x, y, z, k]) => `<div style="display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:8px;padding:12px 8px;border-bottom:1px solid ${C.line};font-size:17px"${at(R(k), { fx: 'msg' })}><div>${typed(R(k) + 0.1, x, 0.4)}</div><div>${typed(R(k) + 0.2, y, 0.3)}</div><div style="text-align:right;font-weight:700">${typed(R(k) + 0.3, z, 0.4)}</div></div>`).join('') }] },
      { step: 'STEP 4', title: 'It *checks everything*', say: 'It checks every total, flags duplicates, and puts each due date in your calendar.',
        stick: [S('⚠️', 'Duplicate caught', L, 760, '@duplicates'), S('📅', 'Due dates saved', Rx, 1040, '@calendar')],
        do: [{ L: 'sheet', at: '@duplicates', html: (a) => `<div style="margin:14px 8px;background:#FBE3E3;color:${C.red};border-radius:10px;padding:12px 14px;font-size:17px;font-weight:700"${at(a, { fx: 'pop' })}>⚠ INV-0931 was sent twice: second copy not added</div>` }, { at: '@calendar', over: B.banner('📅', 'Pay Sahel Packaging · $1,240', 'Calendar · 15 Feb', 470) }] },
      { step: 'THE BEST PART', title: 'Your team just *approves*', say: 'Your team just reviews and approves. No more copy and paste.',
        stick: [S('👆', 'Approve in 1 tap', Rx, 700, '@approves'), S('🙅🏾‍♂️', 'No copy-paste', L, 1100, '@copy')],
        do: [{ L: 'sheet', at: '@reviews', html: (a, R) => btn('Approve 3 invoices ✓', R('@approves')) }] },
      { title: 'Want this for *your business*?', big: true, say: "Want this for your business? Comment invoice, and I'll show you how it works with your own invoices. Or book a free call on our website." },
    ] },

  // ============================== R05 payment reminders
  { id: 'R05', slug: 'payment-reminders', voice: 'm', keyword: 'PAID', ctaSub: 'and I’ll show you how to get paid faster',
    beats: [
      { title: 'Get paid *without chasing*', big: true, say: "Your clients owe you money, and chasing them is awkward. Here's how to get paid, without chasing anyone.",
        stick: [S('💸', 'Unpaid invoices', L, 560, '@money'), S('😬', 'Awkward calls', Rx, 760, '@awkward')],
        do: [{ show: 'rec', at: 0, head: B.appHead('Receivables · today', C.navy, '💼'), html: (a) => [['Kanto Retail', '$1,800'], ['Nile Foods', '$640'], ['Bright Agro', '$2,300'], ['Zuri Hotels', '$950']].map(([x, y], i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 4px;border-bottom:1px solid ${C.line};font-size:19px"${at(a + 0.3 + i * 0.2, { fx: 'msg' })}><b>${x}</b><span>${y}</span><span id="st${i}" style="width:120px;text-align:right"></span></div>`).join('') }] },
      { step: 'STEP 1', title: 'Every morning, it *checks who owes*', say: 'Every morning, the system checks which invoices are late.',
        stick: [S('🔎', 'Daily check · 08:00', Rx, 640, '@checks')],
        do: [{ at: '@late', html: (a) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px"${at(a)}>${pill('Kanto · 12 days late', 'r', a)}${pill('Nile · 5 days late', 'r', a + 0.2)}${pill('Zuri · 21 days late', 'r', a + 0.4)}</div>` }] },
      { step: 'STEP 2', title: 'Polite reminders, *with a pay link*', say: 'It sends each client a polite reminder, by email and WhatsApp, with a link to pay by card or transfer.',
        stick: [S('💬', 'Email + WhatsApp', L, 620, '@whatsapp'), S('💳', 'Card or transfer', Rx, 1060, '@card')],
        do: [{ L: 'chat', show: 'chat', at: '@sends', head: B.chatHead('Your company', 'Accounts · online', 'YC') }, { L: 'chat', at: '@reminder', html: (a, R) => B.msg('a', 'Hello Mr Okoro 👋 A friendly reminder: invoice #1042 for $640 was due on 5 Jan. You can pay securely here:', { time: '08:01', btns: ['💳 Pay $640 now'], pick: 0, pickAt: R(0.99) })(a) }] },
      { step: 'STEP 3', title: 'Payments *come in*', say: 'The client pays in two taps. The invoice is marked paid, and a receipt goes out.',
        stick: [S('✅', 'Paid', Rx, 700, '@paid'), S('🧾', 'Receipt sent', L, 1060, '@receipt')],
        do: [{ L: 'chat', at: '@paid', html: B.msg('a', 'Thank you! Payment received ✅ Your receipt is attached 📎', { time: '08:14' }) }] },
      { step: 'STEP 4', title: 'Your dashboard *updates itself*', say: 'Back in your dashboard, every status changes on its own.',
        stick: [S('📊', 'Live status', L, 680, '@dashboard')],
        do: [{ L: 'rec2', show: 'rec2', at: '@back', head: B.appHead('Receivables · today', C.navy, '💼'), html: (a, R) => [['Kanto Retail', '$1,800', 'Paid ✓', 'g'], ['Nile Foods', '$640', 'Paid ✓', 'g'], ['Bright Agro', '$2,300', 'Link sent', 'b'], ['Zuri Hotels', '$950', '2nd reminder', 'y']].map(([x, y, s, c], i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 4px;border-bottom:1px solid ${C.line};font-size:19px"><b style="width:170px">${x}</b><span>${y}</span>${pill(s, c, R('@changes') + i * 0.25)}</div>`).join('') }] },
      { step: 'THE BEST PART', title: 'You only call *the tough ones*', say: "If a client still doesn't pay after three reminders, it alerts you to call them personally.",
        stick: [S('📞', 'Only tough cases', Rx, 660, '@call')], do: [{ at: '@alerts', over: B.banner('🔔', 'Zuri Hotels: 3 reminders, no payment', 'Call them today', 470) }] },
      { title: 'Want to get *paid faster*?', big: true, say: "Want to get paid faster? Comment paid, and I'll show you how it works for your business. Or book a free call on our website." },
    ] },

  // ============================== R06 Monday report
  { id: 'R06', slug: 'monday-report', voice: 'f', keyword: 'REPORT', ctaSub: 'and I’ll show you how it would work for your business',
    beats: [
      { title: 'Your Monday report, *ready at 9 AM*', big: true, say: 'What if your weekly report was ready every Monday at nine, without anyone touching Excel?',
        stick: [S('📊', 'Weekly report', L, 580, '@report'), S('🙅🏾‍♀️', 'No Excel', Rx, 760, '@excel')],
        do: [{ show: 'dash', at: 0, head: B.appHead('Weekly report · Mon 09:00', C.navy, '📈') }] },
      { step: 'STEP 1', title: 'It *collects the numbers*', say: 'Over the weekend, it collects the numbers from your sales system, your bank, and your stock files.',
        stick: [S('🧾', 'Sales', L, 600, '@sales'), S('🏦', 'Bank', Rx, 760, '@bank'), S('📦', 'Stock', L, 1060, '@stock')], do: [] },
      { step: 'STEP 2', title: 'Monday, *9:00 sharp*', say: 'On Monday at nine, it lands in your inbox.',
        stick: [S('📬', 'In your inbox', Rx, 640, '@lands')], do: [{ at: '@lands', over: B.banner('📈', 'Your weekly report is ready', 'Email · Monday 09:00', 470) }] },
      { step: 'STEP 3', title: 'Every number, *one screen*', say: 'Revenue, new customers, paid invoices, and stock alerts, all on one screen.',
        stick: [S('👀', 'At a glance', L, 700, '@screen')],
        do: [{ at: '@revenue', html: (a, R) => tiles([tile('Revenue', 48250, R('@revenue'), { pre: '$', delta: '+12% vs last week' }), tile('New customers', 37, R('@customers'), { delta: '+5' }), tile('Invoices paid', 92, R('@invoices'), { suf: '%', delta: '+4 pts' }), tile('Stock alerts', 3, R('@alerts'), { delta: '-2' })]) }] },
      { step: 'STEP 4', title: '*Branch by branch*', say: 'You see each branch side by side, so the weak spot jumps out.',
        stick: [S('📍', 'Weak spot', Rx, 980, '@weak')],
        do: [{ at: '@branch', html: (a) => h('REVENUE BY BRANCH', a) + bar('Lome', 100, a, { lab: '$18.4k' }) + bar('Abuja', 77, a + 0.2, { lab: '$14.1k' }) + bar('Nairobi', 53, a + 0.4, { lab: '$9.8k' }) + bar('Cairo', 32, a + 0.6, { c: '#D9902F', lab: '$5.9k' }) }] },
      { step: 'THE BEST PART', title: 'It explains *the why*', say: 'The best part: it explains why. Cairo is down, because two best sellers are out of stock.',
        stick: [S('🧠', 'AI summary', L, 760, '@explains')],
        do: [{ at: '@explains', html: (a) => box(`<b style="color:#8A6514">AI summary · </b>${typed(a + 0.3, 'Cairo is 22% below target: two best sellers are out of stock. Reorder suggested.', 3)}`, a) }] },
      { title: 'Want this for *your business*?', big: true, say: CTA('business', 'report') },
    ] },

  // ============================== R07 inbox triage
  { id: 'R07', slug: 'inbox-triage', voice: 'm', keyword: 'INBOX', ctaSub: 'and I’ll show you how it works for you',
    beats: [
      { title: '87 unread emails? *Sorted before coffee*', big: true, say: "You wake up to eighty seven unread emails. By the time you've had your coffee, they're already sorted.",
        stick: [S('📬', '87 unread', L, 600, '@unread'), S('☕', 'Before coffee', Rx, 820, '@coffee')],
        do: [{ show: 'inbox', at: 0, head: B.appHead('Inbox · 87 unread', C.navy, '✉️'), html: (a) => [['Nile Foods', 'Urgent: 20 cartons missing', '07:02', 'u'], ['Bright Agro', 'Quote request: 3 trucks', '06:48', 's'], ['Sahel Packaging', 'Invoice INV-0931', '06:15', 'i'], ['Weekly Digest', 'Top 10 trends', '05:30', 'n']].map(([x, y, z, k], i) => `<div style="position:relative">${mail(x, y, z, a + 0.4 + i * 0.25, false)}<span id="lab-${k}" style="position:absolute;right:6px;bottom:10px"></span></div>`).join('') }] },
      { step: 'STEP 1', title: 'Urgent *goes to the top*', say: 'Urgent emails go to the top, like this complaint from a big client.',
        stick: [S('🔥', 'Urgent first', Rx, 600, '@urgent')], do: [{ at: '@urgent', html: (a) => `<div style="position:absolute;right:6px;top:30px;z-index:12"${at(a)}>${pill('🔥 Urgent', 'r', a)}</div>` }] },
      { step: 'STEP 2', title: 'Everything gets *a label*', say: 'Sales leads, invoices, and newsletters each get their own label.',
        stick: [S('🏷️', 'Auto-labels', L, 760, '@label')],
        do: [{ at: '@sales', html: (a) => `<div style="position:absolute;right:6px;top:108px;z-index:12"${at(a)}>${pill('Sales lead', 'g', a)}</div>` }, { at: '@invoices', html: (a) => `<div style="position:absolute;right:6px;top:186px;z-index:12"${at(a)}>${pill('Invoice → Finance', 'b', a)}</div>` }, { at: '@newsletters', html: (a) => `<div style="position:absolute;right:6px;top:264px;z-index:12"${at(a)}>${pill('Read later', 'n', a)}</div>` }] },
      { step: 'STEP 3', title: 'Replies, *already drafted*', say: 'For each important email, a reply is already drafted, in your tone.',
        stick: [S('✍️', 'In your tone', Rx, 700, '@tone')],
        do: [{ L: 'draft', show: 'draft', at: '@reply', head: B.appHead('Reply · Nile Foods', '#3A3F4B', '↩️'), html: (a) => `<div style="font-size:15px">${pill('AI draft · review', 'y')}</div><div style="margin-top:14px;font-size:19px;line-height:1.5;white-space:pre-wrap">${typed(a + 0.3, 'Dear Mr Okoro,\nSorry about the missing cartons. The 20 cartons leave our warehouse today and arrive tomorrow before 12:00. A credit note is attached.\nBest regards,', 3.4)}</div>` }] },
      { step: 'STEP 4', title: 'You review, *you send*', say: 'You read it, change a word if you want, and press send.',
        stick: [S('👆', '1 tap', L, 1040, '@send')], do: [{ L: 'draft', at: '@read', html: (a, R) => btn('Send ➤', R('@send'), C.blue) }] },
      { step: 'THE BEST PART', title: 'Invoices go *straight to finance*', say: 'And invoices are forwarded to finance automatically, so nothing gets lost.',
        stick: [S('📎', 'Nothing lost', Rx, 760, '@lost')], do: [{ at: '@forwarded', over: B.banner('📎', 'INV-0931 forwarded to finance@', 'Automatic rule', 470) }] },
      { title: 'Want your inbox *under control*?', big: true, say: "Want your inbox under control? Comment inbox, and I'll show you how it works for you. Or book a free call on our website." },
    ] },

  // ============================== R08 meeting notes
  { id: 'R08', slug: 'meeting-notes', voice: 'f', keyword: 'NOTES', ctaSub: 'and I’ll set it up for your team',
    beats: [
      { title: 'The meeting ended. *Tasks are assigned*', big: true, say: "The meeting ended two minutes ago, and every task is already assigned. Here's how.",
        stick: [S('🎥', 'Meet · Teams · Zoom', L, 600, '@meeting'), S('✅', 'Tasks assigned', Rx, 800, '@assigned')],
        do: [{ show: 'meet', at: 0, head: B.appHead('Weekly ops · video call', '#202124', '🎥'), html: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:-18px -18px 0;padding:10px;background:#202124;height:860px">${['👩🏾 Adjoa', '👨🏿 Kwame', '👩🏽 Fatma', '🤖 AI note-taker'].map(x => `<div style="background:#3C4043;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:600"><span style="font-size:90px">${x.split(' ')[0]}</span>${x.split(' ').slice(1).join(' ')}</div>`).join('')}</div>` }] },
      { step: 'STEP 1', title: 'An AI note-taker *listens*', say: 'An AI note taker joins your call, and listens, in any language.',
        stick: [S('🎙️', 'Note-taker', Rx, 600, '@joins'), S('🌍', 'Any language', L, 1060, '@language')], do: [{ at: '@joins', over: B.banner('🤖', 'AI note-taker joined the call', 'Recording & transcribing', 470) }] },
      { step: 'STEP 2', title: 'It catches *every decision*', say: "When the team agrees to add a second courier, it's captured as a decision.",
        stick: [S('📌', 'Decision', L, 700, '@decision')],
        do: [{ L: 'notes', show: 'notes', at: '@when', head: B.appHead('Meeting summary', C.navy, '📝') }, { L: 'notes', at: '@decision', html: (a) => h('DECISIONS', a) + check('g', 'Add a second courier for Abuja by Friday', a + 0.2) }] },
      { step: 'STEP 3', title: '*Owners and dates*', say: "When Kwame says he'll call two couriers tomorrow, it becomes his task, with a due date.",
        stick: [S('👨🏿', 'Kwame · tomorrow', Rx, 760, '@task')],
        do: [{ L: 'notes', at: '@task', html: (a) => h('TASKS', a) + kv('Kwame', 'Get 2 courier quotes · tomorrow', a + 0.2) + kv('Fatma', 'Send Cairo reorder · Wednesday', a + 0.7) }] },
      { step: 'STEP 4', title: 'Summary *sent to everyone*', say: 'Two minutes after the call, everyone gets the summary, and their own task list.',
        stick: [S('📧', 'Sent to all', L, 1040, '@everyone')], do: [{ at: '@summary', over: B.banner('📝', 'Weekly ops · summary & your 2 tasks', 'Email · 2 min after the call', 470) }] },
      { step: 'THE BEST PART', title: 'Nothing *falls through the cracks*', say: 'Tasks go straight into your project board, so nothing falls through the cracks.',
        stick: [S('🗂️', 'Project board', Rx, 680, '@board'), S('🎯', 'Nothing forgotten', L, 1080, '@cracks')], do: [{ L: 'notes', at: '@board', html: (a) => box('🗂️ <b>2 tasks added to the board</b> · owners notified', a, '#DDF1E5', C.green) }] },
      { title: 'Want this for *your meetings*?', big: true, say: "Want this for your meetings? Comment notes, and I'll set it up for your team. Or book a free call on our website." },
    ] },

  // ============================== R09 stock reorder
  { id: 'R09', slug: 'stock-reorder', voice: 'm', keyword: 'STOCK', ctaSub: 'and I’ll show you how it works for your shop',
    beats: [
      { title: 'Never run out of *your best seller*', big: true, say: "Running out of your best seller on a busy day costs you money. Here's how to make sure it never happens.",
        stick: [S('🛒', 'Supermarket', L, 560), S('💊', 'Pharmacy', Rx, 680), S('🧱', 'Hardware', L, 1040)],
        do: [{ show: 'stock', at: 0, head: B.appHead('Stock · Lome store', C.navy, '📦'), html: (a) => kv('Sugar 50 kg', '64 bags', a + 0.3) + kv('Cooking oil 5 L', '120 cans', a + 0.5) + kv('Rice 25 kg', '<span id="rice">24 bags</span>', a + 0.7) + kv('Tomato paste', '310 tins', a + 0.9) }] },
      { step: 'STEP 1', title: 'Every sale *updates the stock*', say: 'Every sale at the till updates your stock in real time.',
        stick: [S('🧾', 'Live from the till', Rx, 620, '@sale')], do: [{ at: '@updates', html: (a) => `<div style="position:absolute;left:0;right:0;top:100px;background:#fff;padding:12px 4px;display:flex;justify-content:space-between;font-size:18px;z-index:12"${at(a)}><span style="color:${C.grey}">Rice 25 kg</span><b style="color:${C.red}">18 bags</b></div>` }] },
      { step: 'STEP 2', title: 'It *spots the risk*', say: 'When rice drops below twenty bags, it raises an alert.',
        stick: [S('⚠️', 'Below 20 bags', L, 700, '@alert')], do: [{ at: '@alert', over: B.banner('⚠️', 'Rice 25 kg: 18 bags left', 'Stock alert · Lome store', 470) }] },
      { step: 'STEP 3', title: 'It *calculates the order*', say: 'It looks at the last eight weeks of sales, and suggests ordering sixty bags.',
        stick: [S('🧮', 'Based on real sales', Rx, 700, '@weeks')], do: [{ at: '@suggests', html: (a) => box(`<b>Suggested order</b><br>60 bags · Sahel Grains · $1,140<br><span style="color:${C.grey}">Covers the next 6 weeks</span>`, a) }] },
      { step: 'STEP 4', title: 'You approve *in one tap*', say: 'The manager approves in one tap, and the purchase order goes to the supplier.',
        stick: [S('👆', '1 tap', L, 1060, '@approves')], do: [{ at: '@manager', html: (a, R) => btn('Approve PO-1187 ✓', R('@approves')) }, { at: '@supplier', over: B.banner('📤', 'PO-1187 sent to Sahel Grains', 'Purchase order · email', 470) }] },
      { step: 'THE BEST PART', title: 'Delivery *confirmed*', say: "The supplier confirms Friday delivery, and it's added to your receiving calendar.",
        stick: [S('🚚', 'Friday 08:00', Rx, 760, '@friday'), S('📅', 'In the calendar', L, 1100, '@calendar')], do: [{ at: '@confirms', html: (a) => box('🚚 <b>Sahel Grains confirmed</b> · Friday 08:00 · 60 bags', a, '#DDF1E5', C.green) }] },
      { title: 'Want this for *your shop*?', big: true, say: CTA('shop', 'stock') },
    ] },

  // ============================== R10 KYC
  { id: 'R10', slug: 'kyc-check', voice: 'f', keyword: 'KYC', ctaSub: 'and I’ll show you how it works for your institution',
    beats: [
      { title: 'Open accounts in *minutes, not weeks*', big: true, say: "Opening an account at a bank often takes weeks. Here's how AI checks the documents in seconds.",
        stick: [S('🏦', 'Banks', L, 560), S('🏛️', 'Microfinance', Rx, 680), S('📱', 'Fintech', L, 1040)],
        do: [{ show: 'up', at: 0, head: B.appHead('Open an account', C.navy, '🏦') }] },
      { step: 'STEP 1', title: 'The customer *uploads documents*', say: 'The customer uploads her ID card, and a utility bill, from her phone.',
        stick: [S('📸', 'From her phone', Rx, 640, '@phone')],
        do: [{ at: '@id', html: (a) => box('🪪 <b>National ID card</b> · uploaded ✓', a, '#F5F6F9', C.navy) }, { at: '@utility', html: (a) => box('📄 <b>Electricity bill</b> · uploaded ✓', a, '#F5F6F9', C.navy) }] },
      { step: 'STEP 2', title: 'The AI *reads every field*', say: 'The AI reads every field: name, date of birth, ID number, and expiry date.',
        stick: [S('🔍', 'Reads every field', L, 620, '@reads')],
        do: [{ L: 'card', show: 'card', at: '@reads', head: B.appHead('ID check', '#3A3F4B', '🪪'), html: (a, R) => `<div style="position:relative;height:300px;border-radius:18px;background:linear-gradient(135deg,#E8F0E5,#F6EBD3);padding:20px;font-size:17px;line-height:1.7">
            <div style="font-weight:700;font-size:15px;letter-spacing:.1em">RÉPUBLIQUE TOGOLAISE · CARTE D’IDENTITÉ</div>
            <div style="display:flex;gap:18px;margin-top:12px"><div style="width:110px;height:140px;border-radius:10px;background:#C9CDD6;display:flex;align-items:center;justify-content:center;font-size:70px">👩🏾</div>
            <div>Name: <b>${mk('Mariam Diallo', R('@name'))}</b><br>Born: <b>${mk('12/04/1991', R('@birth'))}</b><br>No.: <b>${mk('TG-0081734', R('@number'))}</b><br>Expires: <b>${mk('03/2031', R('@expiry'))}</b></div></div>
            ${scan(R('@reads'), R('@expiry'), 280)}</div>` }] },
      { step: 'STEP 3', title: 'It *cross-checks*', say: 'It cross checks the documents. The names match, but the bill is older than three months.',
        stick: [S('⚠️', 'Bill too old', Rx, 1000, '@older')], do: [{ L: 'card', at: '@match', html: (a) => check('g', 'Name and date of birth match', a) + check('g', 'ID valid until 2031', a + 0.4) }, { L: 'card', at: '@older', html: (a) => check('r', 'Bill dated Feb 2026: older than 3 months', a) }] },
      { step: 'STEP 4', title: 'Customer told *straight away*', say: 'So the customer is asked for a recent bill, straight away, not three weeks later.',
        stick: [S('⏱️', 'Straight away', L, 700, '@straight')], do: [{ at: '@asked', over: B.banner('💬', 'Please upload a bill from the last 3 months 📄', 'SMS to Mariam · now', 470) }] },
      { step: 'THE BEST PART', title: 'Officers *decide*, not retype', say: 'Your officers only review the flagged points, and make the final decision.',
        stick: [S('👩🏾‍💼', 'Officer decides', Rx, 720, '@officers')], do: [{ L: 'card', at: '@review', html: (a) => box('📁 <b>File ready for review</b> · 1 point to check', a, '#DDF1E5', C.green) }] },
      { title: 'Want this for *your institution*?', big: true, say: "Want this for your institution? Comment K Y C, and I'll show you how it would work for you. Or book a free call on our website." },
    ] },

  // ============================== R11 CV screening
  { id: 'R11', slug: 'cv-screening', voice: 'm', keyword: 'HIRE', ctaSub: 'and I’ll show you how it would work for your next role',
    beats: [
      { title: '214 CVs for one job? *Shortlist by lunch*', big: true, say: "Two hundred and fourteen CVs for one job. Here's how to get a clear shortlist before lunch.",
        stick: [S('📄', '214 CVs', L, 600, '@cvs'), S('🍽️', 'Before lunch', Rx, 800, '@lunch')],
        do: [{ show: 'jobs', at: 0, head: B.appHead('Accountant · 214 applications', C.navy, '👥') }] },
      { step: 'STEP 1', title: 'You set *what matters*', say: 'First, you set what matters: years of experience, accounting software, and languages.',
        stick: [S('🎯', 'Your criteria', Rx, 640, '@matters')], do: [{ at: '@experience', html: (a, R) => h('YOUR CRITERIA', a) + `<div style="display:flex;gap:8px;flex-wrap:wrap">${pill('4+ years', 'b', R('@experience'))}${pill('IFRS / Sage', 'b', R('@software'))}${pill('French + English', 'b', R('@languages'))}</div>` }] },
      { step: 'STEP 2', title: 'Every CV *scored*', say: 'The AI reads every CV, and gives each candidate a score, with the reason.',
        stick: [S('🧠', 'Score + reason', L, 760, '@reason')], do: [{ at: '@score', html: (a) => h('RANKED', a) + bar('Ama K. · 6 yrs', 91, a + 0.1, { c: C.green, lab: '91' }) + bar('Musa B. · 4 yrs', 78, a + 0.5, { c: C.green, lab: '78' }) + bar('Ngozi O. · 2 yrs', 57, a + 0.9, { c: '#D9902F', lab: '57' }) + bar('Ali H. · no acct.', 22, a + 1.3, { c: C.red, lab: '22' }) }] },
      { step: 'STEP 3', title: 'The *shortlist*', say: 'The top twelve are shortlisted, and invited to pick an interview slot.',
        stick: [S('⭐', 'Top 12', Rx, 640, '@twelve')], do: [{ at: '@invited', over: B.banner('📅', '12 interview invites sent', 'Candidates pick their slot', 470) }] },
      { step: 'STEP 4', title: 'Everyone *gets a reply*', say: 'And every other candidate gets a polite reply, so your brand looks professional.',
        stick: [S('💌', 'Polite replies', L, 1060, '@polite')], do: [{ at: '@polite', html: (a) => box('✉️ <b>202 polite replies sent</b> · thank you for applying', a, '#DDF1E5', C.green) }] },
      { step: 'THE BEST PART', title: 'You still *make the call*', say: 'You still choose who to hire. You just skip the reading.',
        stick: [S('🤝', 'You decide', Rx, 760, '@choose')], do: [] },
      { title: 'Hiring *soon*?', big: true, say: "Hiring soon? Comment hire, and I'll show you how it would work for you. Or book a free call on our website." },
    ] },

  // ============================== R12 comments to clients
  { id: 'R12', slug: 'comments-to-clients', voice: 'f', keyword: 'LEADS', ctaSub: 'and I’ll set it up for your page',
    beats: [
      { title: 'Turn Instagram comments *into clients*', big: true, say: "Here's how a small cake shop turns Instagram comments into paying clients, automatically.",
        stick: [S('🎂', 'Cake shop', L, 560), S('💬', 'Comments', Rx, 700), S('💰', 'Paying clients', L, 1080)],
        do: [{ show: 'ig', at: 0, head: B.igHead('bella.cakes'), html: () => `<div style="height:420px;margin:-18px -18px 0;background:linear-gradient(135deg,#F9E1E6,#F6D2A8);display:flex;align-items:center;justify-content:center;font-size:190px">🎂</div>
          <div style="padding:14px 2px;font-size:26px">♡ 💬 ➤</div><div style="font-size:18px"><b>bella.cakes</b> Wedding season is open 💍 Comment <b>PRICE</b> for our menu</div><div style="margin-top:14px;font-size:16px;color:${C.grey}">View all 212 comments</div>` }] },
      { step: 'STEP 1', title: 'Someone comments *“PRICE”*', say: 'A follower comments one word: price.',
        stick: [S('👀', 'Interested follower', Rx, 640, '@follower')], do: [{ at: '@price', html: (a) => `<div style="margin-top:12px;display:flex;gap:10px;align-items:center;font-size:18px;background:#FFF7DD;border-radius:12px;padding:10px"${at(a, { fx: 'msg' })}><span style="font-size:26px">👩🏾</span><span><b>kemi_events</b> PRICE</span></div>` }] },
      { step: 'STEP 2', title: 'An *instant, personal* DM', say: 'Within seconds, she gets a personal message, with the price list, and a question about her event.',
        stick: [S('⚡', 'Sent in 3 sec', L, 620, '@seconds'), S('❤️', 'Feels personal', Rx, 1100, '@personal')],
        do: [{ L: 'dm', show: 'dm', at: '@within', head: B.chatHead('bella.cakes', 'Active now', '🎂', '#833AB4') }, { L: 'dm', at: '@message', html: B.msg('a', 'Hi Kemi! 🎂 Here is our wedding menu. What date is your event?', { time: '19:05', bg: '#EFE3FA', card: { title: 'Wedding cakes 2027', rows: [['3 tiers', 'from $180'], ['5 tiers', 'from $320']] } }) }] },
      { step: 'STEP 3', title: 'The AI *qualifies the lead*', say: 'She answers: March fourteenth, about a hundred and fifty guests. The AI checks the calendar, and offers a free tasting.',
        stick: [S('📋', 'Date & guests', Rx, 600, '@answers'), S('🗓️', 'Checks the calendar', L, 1060, '@calendar')],
        do: [{ L: 'dm', at: '@answers', html: B.msg('c', '14 March, around 150 guests 💍', { time: '19:07' }) }, { L: 'dm', at: '@offers', html: (a, R) => B.msg('a', '14 March is free 🎉 Want a free tasting? Pick a time:', { time: '19:07', bg: '#EFE3FA', btns: ['Sat 18 Jan · 11:00', 'Sat 18 Jan · 15:00'], pick: 0, pickAt: R(0.98) })(a) }] },
      { step: 'STEP 4', title: 'Tasting *booked*', say: 'She taps a time. Booked.',
        stick: [S('✅', 'Booked in 2 min', Rx, 760, '@booked')], do: [{ L: 'dm', at: '@booked', html: B.msg('a', 'Booked ✅ Saturday 18 Jan at 11:00. See you at the shop, Kemi!', { time: '19:08', bg: '#EFE3FA' }) }] },
      { step: 'STEP 5', title: 'Every detail *saved in your CRM*', say: 'And every detail is saved in your CRM, so your team can follow up, and close the sale.',
        stick: [S('🗂️', 'CRM updated', L, 640, '@saved'), S('🤝', 'Ready to close', Rx, 1100, '@close')],
        do: [{ L: 'crm', show: 'crm', at: '@saved', head: B.appHead('HubSpot CRM · New lead', '#FF7A59', '◎'), html: (a, R) => `<div style="font-size:30px;font-weight:700;margin-top:6px"${at(a)}>Kemi Adeyemi</div><div style="color:${C.grey};font-size:18px"${at(a)}>From Instagram comment · 19:05</div>` +
          [['Event', 'Wedding · 14 March'], ['Guests', '150'], ['Interest', '5-tier cake'], ['Next step', 'Tasting · Sat 18 Jan 11:00'], ['Owner', 'Esi']].map(([k, x], i) => kv(k, x, a + 0.3 + i * 0.35)).join('') + `<div style="margin-top:18px"${at(R('@follow'), { fx: 'pop' })}>${pill('Deal created · $320', 'g', null, 'font-size:18px')}</div>` }] },
      { title: 'Want this for *your page*?', big: true, say: "Want this for your page? Comment leads, and I'll set it up for your business. Or book a free call on our website." },
    ] },

  // ============================== R13 quotes
  { id: 'R13', slug: 'quote-in-minutes', voice: 'f', keyword: 'QUOTE', ctaSub: 'and I’ll show you how it works for your business',
    beats: [
      { title: 'Quotes in *3 minutes*, not 3 days', big: true, say: "Clients who wait three days for a quote often sign with someone else. Here's how to send it in three minutes.",
        stick: [S('🚚', 'Logistics', L, 560), S('🏗️', 'Construction', Rx, 680), S('🖨️', 'Printing', L, 1040)],
        do: [{ show: 'mail', at: 0, head: B.appHead('Inbox · sales@', C.navy, '✉️') }] },
      { step: 'STEP 1', title: 'A request *arrives*', say: 'A client emails: three trucks, from Lome to Ouagadougou, on March tenth.',
        stick: [S('📩', 'New request', Rx, 620, '@emails')], do: [{ at: '@emails', html: (a, R) => `<div${at(a, { fx: 'msg' })}><div style="font-size:20px;font-weight:700">Bright Agro Ltd</div><div style="font-size:16px;color:${C.grey};margin-bottom:12px">Quote request</div><div style="font-size:19px;line-height:1.6">Hello, we need <b>3 trucks</b>, <b>Lome → Ouagadougou</b>, 60 t of maize, on <b>10 March</b>. Two loading points. Price please?</div></div>` }] },
      { step: 'STEP 2', title: 'Priced from *your price list*', say: 'The AI reads the request, and prices it from your own price list.',
        stick: [S('📋', 'Your 2027 tariff', L, 680, '@price')], do: [{ L: 'q', show: 'q', at: '@prices', head: B.appHead('Quote Q-2027-041 · draft', '#3A3F4B', '🧾') }, { L: 'q', at: '@list', html: (a) => kv('3 trucks · Lome → Ouaga', '$7,200', a) }] },
      { step: 'STEP 3', title: 'It checks *availability*', say: 'It checks that three trucks are free on that date, and adds the extra loading point.',
        stick: [S('🚛', '3 trucks free', Rx, 700, '@free')], do: [{ L: 'q', at: '@free', html: (a) => check('g', '3 trucks available on 10 March', a) }, { L: 'q', at: '@extra', html: (a) => kv('Extra loading point × 3', '$450', a) + kv('Insurance', '$180', a + 0.4) }] },
      { step: 'STEP 4', title: 'A quote *on your letterhead*', say: 'A clean quote is ready, on your letterhead, with the total.',
        stick: [S('📄', 'Your letterhead', L, 1060, '@letterhead')], do: [{ L: 'q', at: '@total', html: (a) => `<div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:12px;border-top:2px solid ${C.ink};font-size:26px;font-weight:700"${at(a, { fx: 'pop' })}><span>Total</span><span>$7,830</span></div>` }] },
      { step: 'THE BEST PART', title: 'You approve, *it sends*', say: "You approve in one click. It's sent, and logged in your CRM.",
        stick: [S('👆', '1 click', Rx, 760, '@approve'), S('🗂️', 'Logged in CRM', L, 1100, '@crm')], do: [{ L: 'q', at: '@you', html: (a, R) => btn('Approve & send ✓', R('@approve')) }, { at: '@sent', over: B.banner('📤', 'Quote sent to Bright Agro', 'PDF · logged in CRM', 470) }] },
      { title: 'Want *faster quotes*?', big: true, say: "Want faster quotes? Comment quote, and I'll show you how it works for your business. Or book a free call on our website." },
    ] },

  // ============================== R14 receipts
  { id: 'R14', slug: 'expense-receipts', voice: 'm', keyword: 'RECEIPT', ctaSub: 'and I’ll show you how it would work for your team',
    beats: [
      { title: 'Snap a receipt. *The report fills itself*', big: true, say: "Staff lose receipts, and finance chases them every month. Here's the fix: just snap a photo.",
        stick: [S('🧾', 'Lost receipts', L, 600, '@receipts'), S('📸', 'Just a photo', Rx, 820, '@photo')],
        do: [{ show: 'cam', at: 0, head: B.appHead('Expenses · camera', '#111', '📷'), html: (a, R) => `<div style="position:relative;margin:-18px -18px 0;height:880px;background:#1B1B1B;display:flex;align-items:center;justify-content:center"><div style="width:330px;background:#fff;padding:24px 22px;font-family:monospace;font-size:17px;line-height:1.6;transform:rotate(-3deg)">CAFÉ 228 · LOME<br>14/01/2027 13:42<br>--------------------<br>2 × Lunch menu  30.00<br>2 × Juice        6.50<br>--------------------<br><b>TOTAL USD      36.50</b></div></div>` }] },
      { step: 'STEP 1', title: 'Snap *a photo*', say: 'After lunch with a client, Kwame snaps the receipt with his phone.',
        stick: [S('📱', 'Any phone', Rx, 640, '@phone')], do: [{ at: '@snaps', over: (a) => `<div style="position:absolute;inset:0;background:#fff;z-index:14"${at(a, { b: a + 0.05, d: 0.05 })}></div>` }] },
      { step: 'STEP 2', title: 'The AI *reads it*', say: 'The AI reads the merchant, the date, and the amount, and picks the category.',
        stick: [S('🏷️', 'Auto category', L, 1040, '@category')], do: [{ L: 'exp', show: 'exp', at: '@reads', head: B.appHead('New expense', C.navy, '🧾') }, { L: 'exp', at: '@merchant', html: (a) => kv('Merchant', 'Café 228', a) }, { L: 'exp', at: '@date', html: (a) => kv('Date', '14 Jan 2027', a) }, { L: 'exp', at: '@amount', html: (a) => kv('Amount', '$36.50', a) }, { L: 'exp', at: '@category', html: (a) => kv('Category', pill('Client meal', 'y'), a) }] },
      { step: 'STEP 3', title: 'The report *builds itself*', say: 'Every receipt is added to his monthly expense report, automatically.',
        stick: [S('📊', 'Monthly report', Rx, 700, '@report')], do: [{ L: 'exp', at: '@added', html: (a) => h('JANUARY REPORT · KWAME A.', a) + kv('Fuel · Total Energies', '$48.20', a + 0.2) + kv('Hotel Sarakawa', '$120.00', a + 0.5) + kv('Taxi', '$6.00', a + 0.8) + kv('Total', '$210.70', a + 1.1) }] },
      { step: 'STEP 4', title: 'Approved *in one tap*', say: 'His manager gets a notification, and approves in one tap.',
        stick: [S('👆', '1 tap', L, 1060, '@approves')], do: [{ at: '@notification', over: B.banner('🧾', 'Kwame A. · January expenses $210.70', 'Approval needed', 470) }, { L: 'exp', at: '@manager', html: (a, R) => btn('Approve ✓', R('@approves')) }] },
      { step: 'THE BEST PART', title: 'Finance gets it *clean*', say: 'Finance gets a clean report, with every photo attached, ready for payroll.',
        stick: [S('✅', 'Ready for payroll', Rx, 760, '@payroll'), S('📎', 'Photos attached', L, 1100, '@photo')], do: [] },
      { title: 'Want this for *your team*?', big: true, say: CTA('team', 'receipt') },
    ] },

  // ============================== R15 loan pre-screening
  { id: 'R15', slug: 'loan-prescreening', voice: 'f', keyword: 'LOAN', ctaSub: 'and I’ll show you how it works for your institution',
    beats: [
      { title: 'Loan applications, *pre-screened in a minute*', big: true, say: "For microfinance and lenders: here's how to pre screen a loan application in about a minute.",
        stick: [S('🏛️', 'Microfinance', L, 580), S('💼', 'SME lenders', Rx, 760)],
        do: [{ show: 'app', at: 0, head: B.appHead('Loan application · #A-5521', C.navy, '💼') }] },
      { step: 'STEP 1', title: 'The application *comes in*', say: 'Grace runs a tailoring shop. She applies for two thousand five hundred dollars, on her phone.',
        stick: [S('🧵', 'Tailoring shop', Rx, 620, '@tailoring')], do: [{ at: '@grace', html: (a) => field('Applicant', 'Grace Wanjiru', a) }, { at: '@tailoring', html: (a) => field('Business', 'Tailoring shop · 4 years', a) }, { at: '@applies', html: (a) => field('Amount', '$2,500 over 12 months', a) }] },
      { step: 'STEP 2', title: 'Standard checks, *instantly*', say: 'The AI verifies her ID and phone, and reviews twelve months of mobile money history.',
        stick: [S('📱', 'Mobile money history', L, 1040, '@history')], do: [{ L: 'ck', show: 'ck', at: '@verifies', head: B.appHead('AI checks', '#3A3F4B', '🔎') }, { L: 'ck', at: '@id', html: (a) => check('g', 'ID verified', a) }, { L: 'ck', at: '@phone', html: (a) => check('g', 'Phone verified by SMS', a) }, { L: 'ck', at: '@history', html: (a) => check('g', 'Steady inflows for 12 months', a) + check('y', 'One late payment in 2025 (paid)', a + 0.5) }] },
      { step: 'STEP 3', title: 'Can she *repay*?', say: 'It calculates that the repayment is only eighteen percent of her monthly income.',
        stick: [S('🧮', 'Affordability', Rx, 700, '@calculates')], do: [{ L: 'ck', at: '@eighteen', html: (a) => box(`<b>Repayment / income</b><div style="font-size:44px;font-weight:700;color:${C.green}"><span data-to="18"${at(a, { fx: 'count', d: 0.8 })}></span>%</div>`, a, '#DDF1E5', C.green) }] },
      { step: 'STEP 4', title: 'A *clear score*', say: 'She gets a score of seventy eight, low risk, with every reason explained.',
        stick: [S('📈', '78 / 100', L, 1060, '@score')], do: [{ L: 'ck', at: '@score', html: (a) => `<div style="margin-top:16px"${at(a)}><div style="font-size:58px;font-weight:700"><span data-to="78"${at(a, { fx: 'count', d: 1 })}></span><span style="font-size:26px;color:${C.grey}">/100</span> ${pill('Low risk', 'g', a + 1)}</div><div style="height:18px;background:#EEF0F4;border-radius:9px;overflow:hidden"><div style="height:100%;background:${C.green}" data-w="78"${at(a, { fx: 'grow', d: 1 })}></div></div></div>` }] },
      { step: 'THE BEST PART', title: 'The officer *decides*', say: 'The credit officer makes the final decision, in minutes, not weeks. And Grace gets an SMS with the next step.',
        stick: [S('👨🏿‍💼', 'Officer decides', Rx, 640, '@officer'), S('⏱️', 'Minutes, not weeks', L, 980, '@minutes')], do: [{ at: '@sms', over: B.banner('💬', 'Grace: your application is with our officer', 'SMS · next step tomorrow', 470) }] },
      { title: 'Want this for *your institution*?', big: true, say: "Want this for your institution? Comment loan, and I'll show you how it works for you. Or book a free call on our website." },
    ] },

  // ============================== R16 project status
  { id: 'R16', slug: 'project-status', voice: 'm', keyword: 'PROJECT', ctaSub: 'and I’ll show you how it would work for your projects',
    beats: [
      { title: 'Stop chasing people *for status updates*', big: true, say: "If you run projects, you spend hours chasing people for status updates. Here's how to stop.",
        stick: [S('🏗️', 'Projects', L, 580, '@projects'), S('📞', 'Chasing updates', Rx, 780, '@chasing')],
        do: [{ show: 'board', at: 0, head: B.appHead('CRM rollout · board', C.navy, '🗂️'), html: (a) => `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${[['To do', ['Reporting', 'Training wave 2']], ['Doing', ['Integrations', 'Data cleanup']], ['Done', ['Data migration', 'Sales training', 'User accounts']]].map(([c, xs]) => `<div style="background:#F1F2F5;border-radius:12px;padding:8px;min-height:420px"><div style="font-size:15px;font-weight:700;color:${C.grey};margin-bottom:8px">${c}</div>${xs.map(x => `<div style="background:#fff;border-radius:8px;padding:10px;font-size:15px;font-weight:600;margin-bottom:8px;box-shadow:0 1px 2px rgba(0,0,0,.08)">${x}</div>`).join('')}</div>`).join('')}</div>` }] },
      { step: 'STEP 1', title: 'Work happens *on the board*', say: 'Your team updates tasks on the board, as they work.',
        stick: [S('👥', 'Team updates', Rx, 640, '@team')], do: [{ at: '@updates', html: (a) => `<div style="position:absolute;right:6px;top:262px;width:150px;background:#fff;border-radius:8px;padding:10px;font-size:15px;font-weight:600;box-shadow:0 8px 18px rgba(0,0,0,.2);z-index:12"${at(a, { fx: 'pop' })}>Data cleanup ✓</div>` }] },
      { step: 'STEP 2', title: 'Friday, the report *writes itself*', say: 'Every Friday at four, the AI builds the status report, from the board and the timesheets.',
        stick: [S('⏰', 'Friday 16:00', L, 700, '@friday')], do: [{ L: 'rep', show: 'rep', at: '@builds', head: B.appHead('Status · week 6 of 10', '#3A3F4B', '📈') }] },
      { step: 'STEP 3', title: 'Progress *at a glance*', say: 'Tasks done, budget used, and days to go live, at a glance.',
        stick: [S('👀', 'At a glance', Rx, 1040, '@glance')], do: [{ L: 'rep', at: '@tasks', html: (a, R) => tiles([tile('Tasks done', 64, R('@tasks'), { suf: '%', delta: '+11 pts' }), tile('Budget used', 58, R('@budget'), { suf: '%', delta: 'On track' }), tile('Days to go-live', 28, R('@live')), tile('Open risks', 2, R('@live') + 0.3, { delta: '-1' })]) }] },
      { step: 'STEP 4', title: 'Risks *flagged early*', say: 'It flags that integrations are nine days behind, and says why.',
        stick: [S('🚩', 'Risk flagged', L, 1060, '@flags')], do: [{ L: 'rep', at: '@flags', html: (a) => box(`<b style="color:${C.red}">Risk · </b>${typed(a + 0.2, 'Integrations are 9 days behind: the bank API key is still pending.', 2.4)}`, a, '#FBE3E3', C.red) }] },
      { step: 'THE BEST PART', title: 'A *clear next step*', say: 'And it suggests the next step: get the bank key by Tuesday, to keep the go live date.',
        stick: [S('👉', 'Next step', Rx, 760, '@suggests')], do: [{ L: 'rep', at: '@suggests', html: (a) => box(`<b style="color:#8A6514">Next step · </b>${typed(a + 0.2, 'Ask finance for the API key by Tuesday to keep go-live on 25 Feb.', 2.4)}`, a) }] },
      { title: 'Running *a project*?', big: true, say: "Running a project? Comment project, and I'll show you how it would work for you. Or book a free call on our website." },
    ] },

  // ============================== R17 HR assistant
  { id: 'R17', slug: 'hr-assistant', voice: 'f', keyword: 'ASK', ctaSub: 'and I’ll show you how it would work for your team',
    beats: [
      { title: 'HR answers the same question *50 times a month*', say: "Your HR team answers the same questions every single day. Here's how to give them their time back.",
        stick: [S('🙋🏾', 'Same questions', L, 600, '@questions'), S('⏳', 'Time back', Rx, 800, '@time')],
        do: [{ show: 'chat', at: 0, head: B.chatHead('Ask HR', 'Internal assistant · online', 'HR', C.navy) }] },
      { step: 'STEP 1', title: 'An employee *asks*', say: "An employee asks: what's the per diem for a trip to Abuja?",
        stick: [S('✈️', 'Travel question', Rx, 640, '@trip')], do: [{ at: '@asks', html: B.msg('c', 'What is the per diem for a trip to Abuja?', { time: '10:14' }) }] },
      { step: 'STEP 2', title: 'Answered, *with the source*', say: 'The assistant answers from your own travel policy, and shows the exact section.',
        stick: [S('📄', 'Your own policy', L, 1040, '@policy')], do: [{ at: '@assistant', over: B.typing() }, { at: '@answers', html: B.msg('a', 'For Nigeria: $60 per day for meals. The hotel is booked by Admin.', { time: '10:14', card: { title: '📄 Travel policy 2026 · section 4.2', rows: [['Meals (Nigeria)', '$60 / day'], ['Hotel', 'Booked by Admin']] } }) }] },
      { step: 'STEP 3', title: 'It *takes action*', say: 'He asks how many leave days he has left. Nine. Want me to send a leave request?',
        stick: [S('🌴', '9 days left', Rx, 760, '@nine')], do: [{ at: '@leave', html: B.msg('c', 'How many leave days do I have left?', { time: '10:15' }) }, { at: '@nine', html: (a, R) => B.msg('a', 'You have 9 days left for 2027. Shall I send a leave request to your manager?', { time: '10:15', btns: ['✅ Yes, send it'], pick: 0, pickAt: R(0.99) })(a) }] },
      { step: 'STEP 4', title: 'Request *sent*', say: 'One tap, and the request goes to his manager, with HR in copy.',
        stick: [S('📨', 'Manager + HR', L, 700, '@manager')], do: [{ at: '@request', html: B.note('Leave request sent to Adjoa (manager) · HR in copy') }] },
      { step: 'THE BEST PART', title: 'Works in *any language*', say: 'It works in any language your staff speak, on WhatsApp, Teams, or your intranet.',
        stick: [S('🌍', 'Any language', Rx, 620, '@language'), S('💬', 'WhatsApp · Teams', L, 1040, '@teams')], do: [{ at: '@language', html: B.msg('c', 'Asante sana! 🙏', { time: '10:16' }) }, { at: '@teams', html: B.msg('a', 'Karibu! 😊', { time: '10:16' }) }] },
      { title: 'Want this for *your team*?', big: true, say: CTA('team', 'ask') },
    ] },

  // ============================== R18 contract review
  { id: 'R18', slug: 'contract-review', voice: 'm', keyword: 'CONTRACT', ctaSub: 'and I’ll show you how it would work for you',
    beats: [
      { title: 'A 40-page contract? *Risks in a minute*', big: true, say: "Nobody reads forty pages before signing. Here's how AI finds the risky clauses, in about a minute.",
        stick: [S('📄', '40 pages', L, 600, '@forty'), S('⏱️', '1 minute', Rx, 800, '@minute')],
        do: [{ show: 'pdf', at: 0, head: B.appHead('Service agreement · Atlas.pdf', '#3A3F4B', '📄'), html: (a, R) => `<div style="position:relative;font-family:Georgia,serif;font-size:17px;line-height:1.55;color:#2A2C33">
            <p style="margin-bottom:14px"><b>4.1 Payment.</b> ${mk('Invoices are payable within fifteen (15) days of receipt.', R('2|@fifteen'), '#F7D79B')}</p>
            <p style="margin-bottom:14px"><b>9.3 Renewal.</b> ${mk('This agreement renews automatically for twenty-four (24) months unless cancelled ninety (90) days before the end date.', R('3|@renewal'), '#F6C1C1')}</p>
            <p style="margin-bottom:14px"><b>11.2 Late delivery.</b> ${mk('The supplier pays 0.5% per week of delay, capped at 5%.', R('4|@penalty'), '#C8EBD5')}</p>
            <p><b>14.1 Termination.</b> Either party may terminate with thirty (30) days notice.</p>
            <div id="hl-anchor"></div></div>` }] },
      { step: 'STEP 1', title: 'Upload *the contract*', say: 'Upload the contract, and your own checklist of rules.',
        stick: [S('✅', 'Your checklist', Rx, 640, '@checklist')], do: [{ at: '@upload', over: (a, R) => scan(a, R(1) + 3.5, 900).replace('position:absolute', 'position:absolute;z-index:12') }] },
      { step: 'STEP 2', title: 'Payment terms *flagged*', say: 'It spots that payment is due in fifteen days, while your standard is forty five.',
        stick: [S('⚠️', '15 vs 45 days', L, 700, '@fifteen')], do: [{ at: '@fifteen', html: (a) => box('⚠️ <b>4.1 Payment:</b> 15 days vs your standard 45 days', a, '#FBEBD3', '#D9902F') }] },
      { step: 'STEP 3', title: 'The *auto-renewal trap*', say: 'It flags an automatic renewal, for twenty four months, with ninety days notice.',
        stick: [S('🚨', 'Auto-renewal', Rx, 760, '@renewal')], do: [{ at: '@renewal', html: (a) => box('🚨 <b>9.3 Renewal:</b> auto-renews 24 months, 90 days notice', a, '#FBE3E3', C.red) }] },
      { step: 'STEP 4', title: '*Good* clauses too', say: 'It also confirms what protects you, like the late delivery penalty.',
        stick: [S('🛡️', 'Protects you', L, 1060, '@protects')], do: [{ at: '@penalty', html: (a) => box('🛡️ <b>11.2 Late delivery:</b> penalty protects you', a, '#DDF1E5', C.green) }] },
      { step: 'THE BEST PART', title: 'Deadlines *in your calendar*', say: 'And it puts the cancellation deadline in your calendar, so you never renew by accident.',
        stick: [S('📅', 'Never miss it', Rx, 700, '@calendar')], do: [{ at: '@calendar', over: B.banner('📅', 'Cancel Atlas contract before 1 Oct', 'Calendar · reminder 30 days before', 470) }] },
      { title: 'Signing *contracts soon*?', big: true, say: "Signing contracts soon? Comment contract, and I'll show you how it would work for you. Or book a free call on our website." },
    ] },

  // ============================== R19 feedback
  { id: 'R19', slug: 'customer-feedback', voice: 'f', keyword: 'FEEDBACK', ctaSub: 'and I’ll show you how it works for your business',
    beats: [
      { title: '512 reviews. What customers *really say*', big: true, say: "You have hundreds of reviews and messages. Here's how to know, on one screen, what customers really think.",
        stick: [S('⭐', 'Google reviews', L, 580, '@reviews'), S('💬', 'WhatsApp', Rx, 700, '@messages'), S('📋', 'Surveys', L, 1040, '@think')],
        do: [{ show: 'rv', at: 0, head: B.appHead('Customer feedback · January', C.navy, '⭐') }] },
      { step: 'STEP 1', title: 'Every channel, *one place*', say: 'It collects every review, survey, and WhatsApp message, in one place.',
        stick: [S('🧲', 'One place', Rx, 640, '@place')], do: [{ at: '@review', html: (a) => box('⭐⭐ “Delivery took 4 days to Abuja.”', a, '#F5F6F9', C.navy) }, { at: '@survey', html: (a) => box('⭐⭐⭐⭐⭐ “Staff were so helpful!”', a, '#F5F6F9', C.navy) }, { at: '@whatsapp', html: (a) => box('💬 “Wrong size again 😞”', a, '#F5F6F9', C.navy) }] },
      { step: 'STEP 2', title: 'The AI *reads them all*', say: 'The AI reads all five hundred and twelve, and groups them by theme.',
        stick: [S('🧠', 'Grouped by theme', L, 1060, '@theme')], do: [{ L: 'th', show: 'th', at: '@reads', head: B.appHead('Top complaint themes', '#3A3F4B', '📊') }, { L: 'th', at: '@groups', html: (a) => tiles([tile('Responses', 512, a), tile('Positive', 68, a + 0.2, { suf: '%', delta: '+6 pts' })]) + h('COMPLAINTS BY THEME', a + 0.4) + bar('Delivery delays', 100, a + 0.5, { c: C.red, lab: '41' }) + bar('Wrong items', 54, a + 0.7, { c: '#D9902F', lab: '22' }) + bar('Price', 41, a + 0.9, { lab: '17' }) + bar('Staff', 22, a + 1.1, { lab: '9' }) }] },
      { step: 'STEP 3', title: 'The *top complaint*', say: 'The top complaint is delivery delays, mostly in Abuja, on weekends.',
        stick: [S('📍', 'Abuja · weekends', Rx, 700, '@abuja')], do: [] },
      { step: 'STEP 4', title: 'A clear *fix*', say: 'It suggests a fix: a Saturday courier would solve four in ten complaints.',
        stick: [S('💡', 'Saturday courier', L, 760, '@saturday')], do: [{ L: 'th', at: '@fix', html: (a) => box(`<b style="color:#8A6514">Suggested fix · </b>${typed(a + 0.2, 'Add a Saturday courier in Abuja: it addresses 4 in 10 complaints.', 2.4)}`, a) }] },
      { step: 'THE BEST PART', title: 'Every month, *automatically*', say: 'You get this report every month, so you can see if the fix worked.',
        stick: [S('📅', 'Monthly', Rx, 1040, '@month')], do: [{ at: '@report', over: B.banner('⭐', 'February feedback report is ready', 'Email · 1 March', 470) }] },
      { title: 'Know what customers *really think*', big: true, say: "Want to know what your customers really think? Comment feedback, and I'll show you how it works. Or book a free call on our website." },
    ] },

  // ============================== R20 onboarding
  { id: 'R20', slug: 'employee-onboarding', voice: 'm', keyword: 'ONBOARD', ctaSub: 'and I’ll show you how it would work for your team',
    beats: [
      { title: 'A new hire signs. *Day one is ready*', big: true, say: "Too many new hires wait days for a laptop and an email account. Here's how day one is ready, automatically.",
        stick: [S('💻', 'Laptop', L, 600, '@laptop'), S('🔑', 'Accounts', Rx, 780, '@account')],
        do: [{ show: 'hr', at: 0, head: B.appHead('HR · Onboarding', C.navy, '👋') }] },
      { step: 'STEP 1', title: 'The contract is *signed*', say: "Musa signs his contract online. That's the only trigger.",
        stick: [S('✍️', 'Signed online', Rx, 640, '@signs')], do: [{ at: '@musa', html: (a, R) => `<div style="text-align:center;padding:20px 0"${at(a, { fx: 'msg' })}><div style="font-size:80px">👨🏿</div><div style="font-size:26px;font-weight:700">Musa Bello</div><div style="color:${C.grey};font-size:18px">Sales Lead · starts Monday</div><div style="margin-top:16px">${pill('Contract signed ✓', 'g', R('@signs'), 'font-size:20px')}</div></div>` }] },
      { step: 'STEP 2', title: 'Accounts *created*', say: 'His email, CRM, and Teams accounts are created, with the right access.',
        stick: [S('🔐', 'Right access', L, 1040, '@access')], do: [{ at: '@email', html: (a) => check('g', 'Email · musa.b@company.com', a) }, { at: '@crm', html: (a) => check('g', 'CRM · sales team', a) }, { at: '@teams', html: (a) => check('g', 'Teams · Sales channel', a) }] },
      { step: 'STEP 3', title: 'Equipment *ordered*', say: 'A laptop and a badge are requested, and ready at reception on Monday.',
        stick: [S('🪪', 'Badge', Rx, 760, '@badge')], do: [{ at: '@laptop', html: (a) => check('g', 'Laptop requested · ready Monday', a) }, { at: '@badge', html: (a) => check('g', 'Badge printed · at reception', a) }] },
      { step: 'STEP 4', title: 'A *warm welcome*', say: 'He receives a welcome pack, with his first week plan, and his team contacts.',
        stick: [S('🎁', 'Welcome pack', L, 700, '@welcome')], do: [{ at: '@receives', over: B.banner('👋', 'Welcome to the team, Musa!', 'Email · first-week plan attached', 470) }] },
      { step: 'THE BEST PART', title: 'Week one, *planned*', say: 'Meetings with his manager, finance, and the sales team, are already in his calendar.',
        stick: [S('📅', 'Week planned', Rx, 1040, '@calendar')], do: [{ at: '@meetings', html: (a, R) => h('WEEK ONE', a) + kv('Mon 09:00', 'Welcome with manager', R('@manager')) + kv('Tue 11:00', 'Finance & expenses', R('@finance')) + kv('Wed 14:00', 'Sales team pipeline', R('@sales')) }] },
      { title: 'Hiring *soon*?', big: true, say: "Hiring soon? Comment onboard, and I'll show you how it would work for your team. Or book a free call on our website." },
    ] },
  // ============================== R21 service provider on WhatsApp
  { id: 'R21', slug: 'service-provider-whatsapp', voice: 'm', keyword: 'WHATSAPP', ctaSub: 'and I’ll show you how it would work for your business',
    beats: [
      { title: 'How service businesses *run on WhatsApp*', big: true, say: "Plumbers, cleaners, technicians: here's how a service business runs its whole job on WhatsApp, from first message to payment.",
        stick: [S('🔧', 'Plumbing', L, 540, '@plumbers'), S('🧹', 'Cleaning', Rx, 640, '@cleaners'), S('❄️', 'AC repair', L, 1000, '@technicians'), S('⚡', 'Electrical', Rx, 1100, '@whole')],
        do: [{ show: 'chat', at: 0, head: B.chatHead('FixIt Home Services', 'AI assistant · online', 'FX') }] },
      { step: 'STEP 1', title: 'A customer *asks for help*', say: 'A customer writes: my air conditioner is leaking water. Can someone come?',
        stick: [S('💧', 'AC leaking', Rx, 640, '@leaking')], do: [{ at: '@writes', html: B.msg('c', 'Hello, my air conditioner is leaking water 😩 Can someone come?', { time: '09:12' }) }] },
      { step: 'STEP 2', title: 'The AI *asks the right questions*', say: 'The assistant replies in seconds, and asks for the address, the type of unit, and a photo.',
        stick: [S('⚡', 'Reply in 5 sec', L, 620, '@seconds'), S('📸', 'Photo of the problem', Rx, 1060, '@photo')],
        do: [{ at: '@seconds', over: B.typing() }, { at: '@replies', html: B.msg('a', 'Sorry to hear that! 🙏 To send the right technician: 1) your area, 2) wall unit or ceiling unit, 3) a photo of the leak?', { time: '09:12' }) },
          { at: '@photo', html: (a) => `<div style="display:flex;justify-content:flex-start;margin-bottom:12px"${at(a, { fx: 'msg', d: 0.3 })}><div class="bub" style="background:#fff;padding:6px"><div style="width:280px;height:190px;border-radius:12px;background:linear-gradient(160deg,#DDE6EE,#9FB3C4);display:flex;align-items:center;justify-content:center;font-size:90px">❄️💧</div><div style="padding:6px 8px 2px;font-size:19px">Agoe, wall unit, here is the photo</div><div class="tm">09:14</div></div></div>` }] },
      { step: 'STEP 3', title: 'An *instant price*', say: 'From the photo, it recognises a blocked drain pipe, and gives a clear price, from your own price list.',
        stick: [S('🔍', 'Reads the photo', L, 700, '@photo'), S('💵', 'Your price list', Rx, 1040, '@price')],
        do: [{ at: '@price', html: B.msg('a', 'Looks like a blocked drain pipe 🔧 Here is the price:', { time: '09:14', card: { title: 'AC drain repair', rows: [['Call-out + repair', '$35'], ['Gas refill (if needed)', '+$25'], ['Warranty', '30 days']] } }) }] },
      { step: 'STEP 4', title: 'Booked *in one tap*', say: 'The customer picks a time slot, pays a small deposit by mobile money, and the job is booked.',
        stick: [S('📅', 'Pick a slot', L, 640, '@slot'), S('📱', 'Mobile money deposit', Rx, 1040, '@deposit')],
        do: [{ at: '@picks', html: (a, R) => B.msg('a', 'When suits you today?', { time: '09:15', btns: ['11:00 – 13:00', '15:00 – 17:00'], pick: 1, pickAt: R('@slot') })(a) },
          { at: '@booked', html: B.msg('a', 'Booked ✅ Today 15:00–17:00 · Deposit $10 received', { time: '09:16', card: { title: 'Job #J-318', rows: [['Service', 'AC drain repair'], ['Area', 'Agoe'], ['Technician', 'Assigning…']] } }) }] },
      { step: 'STEP 5', title: 'The right technician, *assigned*', say: 'The nearest free technician gets the job on his phone, with the address, the photo, and the parts to bring.',
        stick: [S('👨🏿‍🔧', 'Nearest technician', Rx, 620, '@technician'), S('🧰', 'Parts to bring', L, 1060, '@parts')],
        do: [{ L: 'tech', show: 'tech', at: '@technician', head: B.appHead('Technician app · Yao', '#3A3F4B', '🧰') },
          { L: 'tech', at: '@job', html: (a) => `<div style="font-size:26px;font-weight:700"${at(a)}>New job · J-318</div>` + kv('When', 'Today 15:00–17:00', a + 0.3) + kv('Where', 'Agoe · pin on map 📍', a + 0.6) },
          { L: 'tech', at: '@photo', html: (a) => kv('Problem', 'AC drain blocked (photo)', a) },
          { L: 'tech', at: '@parts', html: (a, R) => kv('Bring', 'Drain pump kit · 1 m hose', a) + btn('Accept job ✓', R(0.97)) }] },
      { step: 'STEP 6', title: 'The customer is *kept updated*', say: "Back on WhatsApp, the customer is told who's coming, and gets a message when he's on the way.",
        stick: [S('🚗', 'On the way', Rx, 760, '@way')],
        do: [{ L: 'chat2', show: 'chat2', at: '@back', head: B.chatHead('FixIt Home Services', 'AI assistant · online', 'FX') },
          { L: 'chat2', at: '@told', html: B.msg('a', 'Your technician is Yao 👨🏿‍🔧 (4.9 ⭐, 320 jobs)', { time: '14:20' }) },
          { L: 'chat2', at: '@way', html: B.msg('a', 'Yao is on the way 🚗 Arriving in about 15 minutes', { time: '14:48' }) }] },
      { step: 'STEP 7', title: 'Job done: *invoice, payment, review*', say: 'When the job is done, the invoice arrives on WhatsApp. The customer pays the balance, and is asked for a review.',
        stick: [S('🧾', 'Invoice on WhatsApp', L, 640, '@invoice'), S('💳', 'Paid', Rx, 900, '@pays'), S('⭐', 'Review request', L, 1100, '@review')],
        do: [{ L: 'chat2', at: '@invoice', html: (a, R) => B.msg('a', 'Job done ✅ Invoice #F-318: $35 · $10 deposit paid', { time: '16:05', btns: ['💳 Pay $25 now'], pick: 0, pickAt: R('@pays') })(a) },
          { L: 'chat2', at: '@review', html: (a, R) => B.msg('a', 'Thank you! ✅ How did Yao do?', { time: '16:07', btns: ['⭐⭐⭐⭐⭐'], pick: 0, pickAt: R(0.98) })(a) }] },
      { step: 'THE BEST PART', title: 'Every job, *in one dashboard*', say: 'The best part? Every job, payment and review lands in one dashboard, and it works in any language your customers speak.',
        stick: [S('📊', 'One dashboard', Rx, 640, '@dashboard'), S('🌍', 'Any language', L, 1060, '@language')],
        do: [{ L: 'dash', show: 'dash', at: '@dashboard', head: B.appHead('FixIt · Today', C.navy, '📊'), html: (a, R) => tiles([tile('Jobs booked', 14, a + 0.2), tile('Paid', 1260, a + 0.4, { pre: '$' }), tile('Avg. reply', 5, a + 0.6, { suf: ' sec' }), tile('5-star reviews', 12, a + 0.8)]) + h('LATEST', a + 1) + kv('J-318 · AC drain · Agoe', pill('Paid ✓ · 5⭐', 'g'), a + 1.2) + kv('J-319 · Plumbing · Be', pill('On the way', 'b'), a + 1.5) + kv('J-320 · Cleaning · Tokoin', pill('Booked', 'y'), a + 1.8) }] },
      { title: 'Run your business *on WhatsApp*?', big: true, say: "Want this for your business? Comment WhatsApp, and I'll show you how it would work for you. Or book a free call on our website." },
    ] },
];
