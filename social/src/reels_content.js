// Voice-over reels: script, titles, stickers and phone actions. Times anchor to spoken words ('@word').
'use strict';
const { B } = require('./reels');
const { esc, C, at, typed } = B;
const L = 60, Rx = 868; // sticker columns (left / right of the phone)

// ---------- small screen pieces ----------
const mail = (from, subj, time, a) => `<div style="display:flex;gap:12px;padding:14px 6px;border-bottom:1px solid ${C.line}"${at(a, { fx: 'msg' })}><div style="flex:none;width:46px;height:46px;border-radius:50%;background:${C.navy};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700">${esc(from[0])}</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;font-size:19px;font-weight:700"><span>${esc(from)}</span><span style="font-size:15px;color:${C.grey};font-weight:500">${esc(time)}</span></div><div style="font-size:16px;color:${C.grey};margin:2px 0 6px">${esc(subj)}</div><span style="display:inline-flex;align-items:center;gap:6px;border:1.5px solid ${C.line};border-radius:8px;padding:4px 8px;font-size:14px;font-weight:600">📄 PDF</span></div></div>`;
const row = (cells, a, flagAt) => `<div style="display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:8px;padding:12px 8px;border-bottom:1px solid ${C.line};font-size:17px;position:relative"${at(a, { fx: 'msg' })}>${cells.map((c, i) => `<div style="${i === 2 ? 'text-align:right;font-weight:700' : ''}">${typed(a + 0.1, c, 0.4)}</div>`).join('')}${flagAt ? `<span class="pill" style="position:absolute;right:8px;top:-10px;background:#FBE3E3;color:${C.red}"${at(flagAt, { fx: 'pop' })}>⚠ Duplicate?</span>` : ''}</div>`;

module.exports = [
  // ===================================================== D01
  { id: 'R01', slug: 'customer-service-agent', voice: 'f', keyword: 'AGENT', ctaSub: 'and I’ll show you how it would work for your business',
    beats: [
      { title: 'How shops answer customers *at midnight*', big: true,
        say: 'Here is how smart shops answer every customer on WhatsApp, even at midnight, without hiring anyone.',
        stick: [{ e: '🛍️', l: 'Fashion', x: L, y: 520 }, { e: '🍔', l: 'Restaurant', x: Rx, y: 600 }, { e: '💊', l: 'Pharmacy', x: L, y: 980 }, { e: '📱', l: 'Electronics', x: Rx, y: 1080 }],
        do: [{ show: 'chat', at: 0, head: B.chatHead('Kofi Fashion', 'AI assistant · online', 'KF') }] },
      { step: 'STEP 1', title: 'A customer writes *at 11:40 PM*',
        say: 'It is eleven forty at night. A customer asks: where is my order?',
        stick: [{ e: '🌙', l: '11:40 PM', x: L, y: 640, at: '@night' }],
        do: [{ at: '@asks', html: B.msg('c', 'Hi, where is my order #2041? 😟', { time: '23:40' }) }] },
      { step: 'STEP 2', title: 'The AI *checks your system*',
        say: 'In seconds, the AI agent checks your order system, and replies with the real status, the delivery time, and the courier.',
        stick: [{ e: '⚡', l: 'Replied in 4 sec', x: Rx, y: 560, at: '@seconds' }, { e: '📦', l: 'Live order data', x: L, y: 1100, at: '@status' }],
        do: [{ at: '@seconds', over: B.typing() }, { at: '@replies', html: B.msg('a', 'Hello Ama! I found your order 👇', { time: '23:40', card: { title: 'Order #2041', rows: [['Status', 'Out for delivery'], ['Arrives', 'Tomorrow 10:00–12:00'], ['Courier', 'Yao']] } }) }] },
      { step: 'STEP 3', title: 'It *takes action*, not just answers',
        say: 'Now she wants it delivered to her office instead. The agent updates the address, and tells the courier. Done.',
        stick: [{ e: '✅', l: 'Address updated', x: L, y: 700, at: '@updates' }, { e: '🚚', l: 'Courier notified', x: Rx, y: 980, at: '@courier' }],
        do: [{ at: '@wants', html: B.msg('c', 'Can you deliver to my office instead?', { time: '23:41' }) }, { at: '@agent', over: B.typing() }, { at: '@updates', html: B.msg('a', 'Done ✅ New address saved: Bd du 13 Janvier, Lome. The courier is updated.', { time: '23:41' }) }] },
      { step: 'STEP 4', title: 'Tricky case? *Your team takes over*',
        say: 'If a question is tricky, the agent hands it to your team, with the whole conversation, so nobody asks twice.',
        stick: [{ e: '🙋🏾‍♀️', l: 'Human takeover', x: Rx, y: 620, at: '@hands' }, { e: '🧠', l: 'Full context', x: L, y: 1040, at: '@conversation' }],
        do: [{ at: '@hands', html: B.note('Complex request → passed to Esi (sales team) with the full chat') }] },
      { step: 'THE BEST PART', title: 'French, English, and it *never sleeps*',
        say: 'The best part? It speaks French and English, and it never sleeps.',
        stick: [{ e: '🇫🇷', l: 'Français', x: L, y: 640, at: '@french' }, { e: '🇬🇧', l: 'English', x: Rx, y: 760, at: '@english' }, { e: '😴', l: 'Never sleeps', x: L, y: 1120, at: '@sleeps' }],
        do: [{ at: '@french', html: B.msg('c', 'Merci beaucoup ! 🙏', { time: '23:42' }) }, { at: '@english', html: B.msg('a', 'Avec plaisir, Ama ! Bonne nuit 😊', { time: '23:42' }) }] },
      { title: 'Want this for *your business*?', big: true,
        say: 'Want an agent like this for your business? Comment agent, and I will show you how it would work for you. Or book a free call on our website.' },
    ] },

  // ===================================================== D04
  { id: 'R04', slug: 'invoice-data-entry', voice: 'm', keyword: 'INVOICE', ctaSub: 'and I’ll show you how it works with your own invoices',
    beats: [
      { title: 'Stop typing invoices *into Excel*', big: true,
        say: 'If your team still types supplier invoices into Excel by hand, watch this.',
        stick: [{ e: '🧾', l: 'Supplier invoices', x: L, y: 560 }, { e: '⏰', l: 'Hours every week', x: Rx, y: 700 }, { e: '😩', l: 'Typos & late fees', x: L, y: 1060 }],
        do: [{ show: 'mail', at: 0, head: B.appHead('Inbox · invoices@', C.navy, '✉️') }] },
      { step: 'STEP 1', title: 'Invoices *arrive by email*',
        say: 'Every invoice your suppliers send lands in one inbox, just like today.',
        stick: [{ e: '📥', l: 'One inbox', x: Rx, y: 600, at: '@inbox' }],
        do: [{ at: '@every', html: (a) => mail('Sahel Packaging', 'Invoice INV-0931', '08:02', a) }, { at: '@suppliers', html: (a) => mail('Lome Print Co.', 'Facture F-224', '08:15', a) }, { at: '@lands', html: (a) => mail('Atlantic Fuel', 'Bill B-7781', '09:40', a) }, { at: '@inbox', html: (a) => mail('Sahel Packaging', 'Invoice INV-0931 (resent)', '10:05', a) }] },
      { step: 'STEP 2', title: 'The AI *reads each one*',
        say: 'The AI opens each PDF, and reads the supplier, the invoice number, the due date, and the amount.',
        stick: [{ e: '🔍', l: 'Reads PDFs & photos', x: L, y: 600, at: '@opens' }, { e: '🎯', l: 'No typing', x: Rx, y: 1120, at: '@amount' }],
        do: [{ L: 'pdf', show: 'pdf', at: '@opens', head: B.appHead('INV-0931.pdf', '#3A3F4B', '📄'), html: (a, R) => {
          const box = (top, h, k, lab) => `<div style="position:absolute;left:14px;right:14px;top:${top}px;height:${h}px;border:3px solid ${C.gold};border-radius:8px;background:rgba(201,162,74,.14)"${at(R(k), { fx: 'pop' })}><span style="position:absolute;right:-4px;top:-16px;background:${C.gold};color:${C.navy};font-size:13px;font-weight:700;padding:2px 8px;border-radius:6px">${lab}</span></div>`;
          return `<div style="position:relative;background:#fff;border:1px solid ${C.line};border-radius:10px;padding:22px 24px;height:760px;font-size:17px;line-height:1.5">
            <div style="font-size:26px;font-weight:700">SAHEL PACKAGING</div><div style="color:${C.grey};font-size:15px">Zone portuaire, Lome</div>
            <div style="margin-top:24px;display:flex;justify-content:space-between"><div><b>INVOICE</b><br>No. INV-0931</div><div style="text-align:right">Date 15 Jan 2027<br><b>Due 15 Feb 2027</b></div></div>
            <div style="margin-top:28px;border-top:2px solid ${C.ink};padding-top:10px">${[['Cartons 40×30', '$820.00'], ['Tape & labels', '$260.00'], ['Delivery', '$160.00']].map(([k, x]) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid ${C.line}"><span>${k}</span><span>${x}</span></div>`).join('')}</div>
            <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:24px;font-weight:700"><span>TOTAL</span><span>$1,240.00</span></div>
            ${box(14, 64, '@supplier', 'Supplier')}${box(100, 58, '@number', 'Invoice no.')}${box(100, 58, '@date', 'Due date').replace('left:14px', 'left:200px')}${box(348, 46, '@amount', 'Amount')}
            <div style="position:absolute;left:0;right:0;height:5px;background:${C.gold};box-shadow:0 0 18px ${C.gold}" data-y0="10" data-y1="420"${at(R('@opens'), { fx: 'scan', d: 3.2, b: R('@amount') + 0.6 })}></div></div>`; } }] },
      { step: 'STEP 3', title: 'It *fills your sheet*',
        say: 'Then it fills your spreadsheet, one row per invoice, in seconds.',
        stick: [{ e: '📊', l: 'Google Sheets / Excel', x: Rx, y: 640, at: '@fills' }],
        do: [{ L: 'sheet', show: 'sheet', at: '@then', head: B.appHead('Supplier invoices · Jan', '#188038', '▦'), html: (a, R) => `<div style="display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:8px;padding:10px 8px;font-size:14px;font-weight:700;color:${C.grey};background:#F1F3F4">${['SUPPLIER', 'DUE', 'AMOUNT'].map((x, i) => `<div style="${i === 2 ? 'text-align:right' : ''}">${x}</div>`).join('')}</div>` +
          row(['Sahel Packaging', '15 Feb', '$1,240.00'], R('@fills')) + row(['Lome Print Co.', '20 Feb', '$385.50'], R('@row')) + row(['Atlantic Fuel', '28 Feb', '$2,910.00'], R('@invoice')) }] },
      { step: 'STEP 4', title: 'It *checks everything*',
        say: 'It checks every total, flags duplicates, and puts each due date in your calendar.',
        stick: [{ e: '⚠️', l: 'Duplicate caught', x: L, y: 760, at: '@duplicates' }, { e: '📅', l: 'Due dates saved', x: Rx, y: 1040, at: '@calendar' }],
        do: [{ L: 'sheet', at: '@duplicates', html: (a) => `<div style="margin:14px 8px;background:#FBE3E3;color:${C.red};border-radius:10px;padding:12px 14px;font-size:17px;font-weight:700"${at(a, { fx: 'pop' })}>⚠ INV-0931 was sent twice: second copy not added</div>` },
          { at: '@calendar', over: B.banner('📅', 'Pay Sahel Packaging · $1,240', 'Calendar · 15 Feb', 470) }] },
      { step: 'THE BEST PART', title: 'Your team just *approves*',
        say: 'Your team just reviews and approves. No more copy and paste.',
        stick: [{ e: '👆', l: 'Approve in 1 tap', x: Rx, y: 700, at: '@approves' }, { e: '🙅🏾‍♂️', l: 'No copy-paste', x: L, y: 1100, at: '@copy' }],
        do: [{ L: 'sheet', at: '@reviews', html: (a, R) => `<div style="margin:22px 8px 0;text-align:center;padding:16px;border-radius:14px;font-size:22px;font-weight:700;border:2px solid ${C.green};color:${C.green}" data-bg="${C.green}"${at(R('@approves'), { fx: 'press' })}>Approve 3 invoices ✓</div>` }] },
      { title: 'Want this for *your business*?', big: true,
        say: 'Want this for your business? Comment invoice, and I will show you how it works with your own invoices. Or book a free call on our website.' },
    ] },

  // ===================================================== D12
  { id: 'R12', slug: 'comments-to-clients', voice: 'f', keyword: 'LEADS', ctaSub: 'and I’ll set it up for your page',
    beats: [
      { title: 'Turn Instagram comments *into clients*', big: true,
        say: 'Here is how a small cake shop turns Instagram comments into paying clients, automatically.',
        stick: [{ e: '🎂', l: 'Cake shop', x: L, y: 560 }, { e: '💬', l: 'Comments', x: Rx, y: 700 }, { e: '💰', l: 'Paying clients', x: L, y: 1080 }],
        do: [{ show: 'ig', at: 0, head: B.igHead('bella.cakes'), html: (a) => `<div style="height:420px;margin:-18px -18px 0;background:linear-gradient(135deg,#F9E1E6,#F6D2A8);display:flex;align-items:center;justify-content:center;font-size:190px">🎂</div>
          <div style="padding:14px 2px;font-size:26px">♡ 💬 ➤</div><div style="font-size:18px"><b>bella.cakes</b> Wedding season is open 💍 Comment <b>PRICE</b> for our menu</div>
          <div style="margin-top:14px;font-size:16px;color:${C.grey}">View all 212 comments</div>` }] },
      { step: 'STEP 1', title: 'Someone comments *“PRICE”*',
        say: 'A follower comments one word: price.',
        stick: [{ e: '👀', l: 'Interested follower', x: Rx, y: 640, at: '@follower' }],
        do: [{ at: '@price', html: (a) => `<div style="margin-top:12px;display:flex;gap:10px;align-items:center;font-size:18px;background:#FFF7DD;border-radius:12px;padding:10px"${at(a, { fx: 'msg' })}><span style="font-size:26px">👩🏾</span><span><b>kemi_events</b> PRICE</span></div>` }] },
      { step: 'STEP 2', title: 'An *instant, personal* DM',
        say: 'Within seconds, she gets a personal message, with the price list, and a question about her event.',
        stick: [{ e: '⚡', l: 'Sent in 3 sec', x: L, y: 620, at: '@seconds' }, { e: '❤️', l: 'Feels personal', x: Rx, y: 1100, at: '@personal' }],
        do: [{ L: 'dm', show: 'dm', at: '@within', head: B.chatHead('bella.cakes', 'Active now', '🎂', '#833AB4') },
          { L: 'dm', at: '@message', html: B.msg('a', 'Hi Kemi! 🎂 Here is our wedding menu. What date is your event?', { time: '19:05', bg: '#EFE3FA', card: { title: 'Wedding cakes 2027', rows: [['3 tiers', 'from $180'], ['5 tiers', 'from $320']] } }) }] },
      { step: 'STEP 3', title: 'The AI *qualifies the lead*',
        say: 'She answers: March fourteenth, about a hundred and fifty guests. The AI checks the calendar, and offers a free tasting.',
        stick: [{ e: '📋', l: 'Date & guests', x: Rx, y: 600, at: '@answers' }, { e: '🗓️', l: 'Checks the calendar', x: L, y: 1060, at: '@calendar' }],
        do: [{ L: 'dm', at: '@answers', html: B.msg('c', '14 March, around 150 guests 💍', { time: '19:07' }) },
          { L: 'dm', at: '@offers', html: (a, R) => B.msg('a', '14 March is free 🎉 Want a free tasting? Pick a time:', { time: '19:07', bg: '#EFE3FA', btns: ['Sat 18 Jan · 11:00', 'Sat 18 Jan · 15:00'], pick: 0, pickAt: R(0.98) })(a) }] },
      { step: 'STEP 4', title: 'Tasting *booked*',
        say: 'She taps a time. Booked.',
        stick: [{ e: '✅', l: 'Booked in 2 min', x: Rx, y: 760, at: '@booked' }],
        do: [{ L: 'dm', at: '@booked', html: B.msg('a', 'Booked ✅ Saturday 18 Jan at 11:00. See you at the shop, Kemi!', { time: '19:08', bg: '#EFE3FA' }) }] },
      { step: 'STEP 5', title: 'Every detail *saved in your CRM*',
        say: 'And every detail is saved in your CRM, so your team can follow up, and close the sale.',
        stick: [{ e: '🗂️', l: 'CRM updated', x: L, y: 640, at: '@saved' }, { e: '🤝', l: 'Ready to close', x: Rx, y: 1100, at: '@close' }],
        do: [{ L: 'crm', show: 'crm', at: '@saved', head: B.appHead('HubSpot CRM · New lead', '#FF7A59', '◎'), html: (a, R) => `<div style="font-size:30px;font-weight:700;margin-top:6px"${at(a)}>Kemi Adeyemi</div><div style="color:${C.grey};font-size:18px"${at(a)}>From Instagram comment · 19:05</div>` +
          [['Event', 'Wedding · 14 March'], ['Guests', '150'], ['Interest', '5-tier cake'], ['Next step', 'Tasting · Sat 18 Jan 11:00'], ['Owner', 'Esi']].map(([k, x], i) => `<div style="display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px solid ${C.line};font-size:19px"${at(a + 0.3 + i * 0.35, { fx: 'msg' })}><span style="color:${C.grey}">${k}</span><b>${x}</b></div>`).join('') +
          `<div style="margin-top:18px"${at(R('@follow'), { fx: 'pop' })}><span class="pill" style="background:#DDF1E5;color:${C.green};font-size:18px">Deal created · $320</span></div>` }] },
      { title: 'Want this for *your page*?', big: true,
        say: 'Want this for your page? Comment leads, and I will set it up for your business. Or book a free call on our website.' },
    ] },
];
