'use strict';
const { FIRM } = require('./brand');
const D6 = '06-Onboarding-and-Delivery'; const D7 = '07-Support'; const D5 = '05-Finance';

module.exports = [
  {
    file: `${D6}/01-Client-Welcome-Pack.docx`, title: 'Welcome to Akouete & Partners', subtitle: 'Send with the signed agreement and first invoice. It tells the client what happens next and who to call.', meta: 'Client-facing · Onboarding',
    body: [
      ['p', 'Dear [First name],'],
      ['p', 'Thank you for choosing Akouete & Partners. We are glad to start work on [project name]. This pack explains the next two weeks, what we need from you, and how to reach us.'],
      ['h1', 'Your team'],
      ['table', { cols: [0.3, 0.35, 0.35], header: ['Role', 'Akouete & Partners', '[Client]'], rows: [['Lead / sponsor', '[Name, phone, email]', '[Name]'], ['Day-to-day contact', '[Name]', '[Process owner]'], ['Support', FIRM.email + ' · ' + FIRM.whatsapp, '[IT contact if any]']] }],
      ['h1', 'What happens next'],
      ['table', { cols: [0.2, 0.8], header: ['When', 'What'], rows: [['Today', 'You receive this pack, the onboarding form and the first invoice (50%)'], ['Within 2 days', 'You return the onboarding form and give us access to the tools listed'], ['Day 1', 'Kick-off meeting (1 hour) and process workshop (2 hours)'], ['Days 4–9', 'We build. Short check-in twice a week'], ['Days 10–13', 'Supervised test on real work with your team'], ['Day 14', 'Results meeting, training, hand-over; second invoice (50%)']] }],
      ['h1', 'What we need from you'],
      ['check', ['Pay the first invoice (work starts on receipt)', 'Fill in and return the Onboarding and Access form', 'Name a process owner who can give us about 3 hours a week', 'Share 20–100 real examples of the work (messages, invoices, forms), anonymised if possible', 'Tell your team about the project and the test days']],
      ['h1', 'How we work'],
      ['bullets', ['**Weekly status report** every [Friday] by email: progress, next steps, decisions needed.', '**Your data:** we use only what we need, keep it secure, and never use AI providers that train on it.', '**Changes:** if you want to add something, we agree it in writing first, with any cost.', '**Questions:** reply to any email or message us on WhatsApp. We answer within one working day.']],
      ['p', 'We look forward to working with you.'],
      ['p', '[Name], [Title]'],
    ],
  },
  {
    file: `${D6}/02-Onboarding-and-Access-Form.docx`, title: 'Client Onboarding and Access Form', subtitle: 'Please return within 2 working days of signature. Never write passwords in this form: invite our team to your tools instead.', meta: 'Client-facing · Onboarding',
    body: [
      ['h1', '1. Company and billing'],
      ['fields', [['Company legal name', ''], ['Registration number (RCCM) and tax number (NIF)', ''], ['Billing address', ''], ['Invoice recipient (name, email)', ''], ['Purchase order number (if needed)', ''], ['Preferred currency', '☐ FCFA  ☐ NGN  ☐ GHS  ☐ USD  ☐ EUR'], ['Preferred payment method', '☐ Bank transfer  ☐ Mobile money  ☐ Card']]],
      ['h1', '2. People'],
      ['table', { cols: [0.25, 0.25, 0.25, 0.25], header: ['Role', 'Name and title', 'Email', 'Phone / WhatsApp'], rows: [['Sponsor (decides)', '', '', ''], ['Process owner', '', '', ''], ['IT / admin contact', '', '', ''], ['Users to train', '', '', '']] }],
      ['h1', '3. The process'],
      ['fields', [['Process to automate', ''], ['Volume (per day or week)', ''], ['Today it takes (hours per week)', ''], ['Tools used today', ''], ['Languages', '☐ French  ☐ English  ☐ Other: ______'], ['Success measure we agreed', ''], ['Anything we must never do (e.g. promise prices, share stock levels)', '']]],
      ['h1', '4. Access'],
      ['p', 'Please invite **[team@akouetepartners.com]** to each tool with the access level shown. We remove our access at the end of the project if you ask.'],
      ['table', { cols: [0.3, 0.3, 0.2, 0.2], header: ['Tool', 'Access needed', 'Invited (date)', 'Notes'], rows: [['[WhatsApp Business / Meta Business]', 'Admin or developer', '', ''], ['[Google Workspace / Microsoft 365]', '[Shared drive / mailbox]', '', ''], ['[Accounting software]', 'Read / API access', '', ''], ['[CRM]', 'Admin', '', ''], ['[Other]', '', '', '']] }],
      ['h1', '5. Data'],
      ['check', ['We have shared sample data (anonymised where possible)', 'Our customers are informed through our privacy notice, or we will add a notice to the channel', 'We have checked whether we must declare this processing to the data protection authority (in Togo: the IPDCP)']],
      ['fields', [['Completed by', ''], ['Date', '']]],
    ],
  },
  {
    file: `${D6}/03-Kickoff-Meeting-Agenda.docx`, title: 'Kick-off Meeting', subtitle: 'Day 1 · 60 minutes · with the sponsor, the process owner and the Akouete & Partners lead. Followed by the 2-hour process workshop.', meta: 'Client-facing · Delivery',
    body: [
      ['table', { cols: [0.12, 0.38, 0.5], header: ['Min', 'Topic', 'Outcome'], rows: [['0–5', 'Introductions', 'Everyone knows their role'], ['5–15', 'Goal and success measure', 'Measure and baseline confirmed in writing'], ['15–25', 'Scope: in and out', 'Shared list; anything new goes to a change request'], ['25–35', 'Timetable and test days', 'Dates in everyone\'s calendar'], ['35–45', 'Access and data', 'Onboarding form gaps closed, owners and dates'], ['45–55', 'Risks and rules', 'What the assistant must never do; who reviews outputs'], ['55–60', 'Next steps', 'Actions with owners and dates']] }],
      ['h1', 'Process workshop (2 hours)'],
      ['bullets', ['Walk through the process step by step with the person who does it', 'Collect real examples: 20 typical cases and 5 difficult ones', 'Mark each step: automate, assist (AI drafts, human checks) or keep manual', 'Agree the hand-off to a person: when, how, and how fast']],
      ['h1', 'Decisions and actions'],
      ['table', { cols: [0.5, 0.25, 0.25], header: ['Action / decision', 'Owner', 'Due'], rows: [['', '', ''], ['', '', ''], ['', '', ''], ['', '', '']] }],
    ],
  },
  {
    file: `${D6}/04-Weekly-Status-Report.docx`, title: 'Weekly Status Report – [Project]', subtitle: 'Send every [Friday] by email. Keep it to one page.', meta: 'Week [n] · [date range] · Status: [On track / At risk / Off track]',
    body: [
      ['fields', [['Overall status', '☐ On track   ☐ At risk   ☐ Off track'], ['Progress against plan', '[e.g. Build 70% complete]'], ['Success measure so far', '[e.g. 64% of test questions answered correctly – target 70%]']]],
      ['h1', 'Done this week'], ['bullets', ['[ ]', '[ ]']],
      ['h1', 'Next week'], ['bullets', ['[ ]', '[ ]']],
      ['h1', 'Decisions or help needed from you'], ['table', { cols: [0.6, 0.2, 0.2], header: ['Item', 'Who', 'By'], rows: [['[ ]', '', '']] }],
      ['h1', 'Risks and issues'], ['table', { cols: [0.5, 0.15, 0.35], header: ['Risk / issue', 'Impact', 'What we are doing'], rows: [['[ ]', '[H/M/L]', '[ ]']] }],
    ],
  },
  {
    file: `${D6}/05-Change-Request-Form.docx`, title: 'Change Request', subtitle: 'Use for any change to scope, dates or price. Work on the change starts only after both signatures.', meta: 'CR [number] · Project [name]',
    body: [
      ['fields', [['Requested by', ''], ['Date', ''], ['Description of the change', ''], ['Reason', ''], ['Impact on scope', ''], ['Impact on timetable', ''], ['Impact on price', '[+ ___ FCFA / no change]'], ['Impact on success measure', '']]],
      ['p', 'All other terms of the agreement stay the same.'],
      ['sign'],
    ],
  },
  {
    file: `${D6}/06-Pilot-Results-and-Acceptance.docx`, title: 'Pilot Results and Acceptance', subtitle: 'Presented at the day-14 results meeting. The client signs to accept the work; the second invoice follows.', meta: 'Project [name] · [date]',
    body: [
      ['h1', 'Result'],
      ['table', { cols: [0.4, 0.2, 0.2, 0.2], header: ['Measure', 'Baseline', 'Result', 'Target'], rows: [['[e.g. Questions answered without staff]', '[0%]', '[74%]', '[70%]'], ['[Average reply time]', '[6 h]', '[1 min]', '[< 5 min]'], ['[Hours saved per week]', '–', '[12]', '[10]']] }],
      ['h1', 'Delivered'],
      ['check', ['Workflow live: [description]', 'Hand-over documentation: how it works, how to change answers, who to call', 'Training session for [n] people on [date]', 'Access list and credentials in the client\'s name', 'Recommendation for next steps (attached)']],
      ['h1', 'Open items'], ['table', { cols: [0.6, 0.2, 0.2], header: ['Item', 'Owner', 'Due'], rows: [['', '', '']] }],
      ['h1', 'Recommendation'],
      ['p', '☐ Continue with a **Run** plan (monthly support and improvement)   ☐ Scale with a **Build** project   ☐ Stop here'],
      ['h1', 'Acceptance'],
      ['p', 'The Client confirms the pilot deliverables above were delivered as agreed, subject to any open items listed.'],
      ['sign'],
    ],
  },
  {
    file: `${D7}/01-Client-Support-Guide.docx`, title: 'How to Get Support', subtitle: 'For clients with a Starter running period or a Run plan. Keep this page where your team can find it.', meta: 'Client-facing · Support',
    body: [
      ['h1', 'Contact us'],
      ['fields', [['Email', 'support@akouetepartners.com [or clients@akouetepartners.com]'], ['WhatsApp', FIRM.whatsapp], ['Urgent (P1)', 'Call +20 155 114 5805 and send a WhatsApp'], ['Hours', 'Monday–Friday, 8:00–18:00 Cairo time (GMT+2), except public holidays in Togo']]],
      ['h1', 'What to tell us'],
      ['numbers', ['Which workflow or assistant', 'What happened and when', 'An example: a screenshot, the customer\'s message or the document', 'How many people or customers are affected']],
      ['h1', 'How fast we respond'],
      ['table', { cols: [0.2, 0.45, 0.17, 0.18], header: ['Priority', 'Example', 'Response', 'Fix target'], rows: [['P1 – Critical', 'The WhatsApp assistant has stopped, or gives customers wrong prices', '2 working hours', '1 working day'], ['P2 – High', 'Some invoices are not processed', '4 working hours', '3 working days'], ['P3 – Normal', 'Change an answer, add a question, a how-to question', '1 working day', 'Next monthly update']] }],
      ['h1', 'Things you can do yourself'],
      ['bullets', ['[Update the FAQ sheet the assistant uses: link]', '[Pause the assistant: how]', '[Check that the tool subscription is paid: e.g. Meta, AI provider]']],
      ['h1', 'Monthly review'],
      ['p', 'Each month you receive a report and a 30-minute call: what the workflow did, time saved, issues fixed and our suggestions.'],
    ],
  },
  {
    file: `${D7}/02-Support-Request-Log.docx`, title: 'Support Request Log', subtitle: 'Internal record of every client request, until the back office has a support module. One row per request.', meta: 'Internal · Support',
    body: [
      ['table', { cols: [0.1, 0.14, 0.26, 0.08, 0.14, 0.14, 0.14], header: ['Date', 'Client', 'Request', 'P', 'Responded', 'Resolved', 'Owner'], rows: Array.from({ length: 14 }, () => ['', '', '', '', '', '', '']) }],
      ['small', 'P = priority (1, 2 or 3). Responded and Resolved = date and time. Check monthly that P1 and P2 response times met the agreement.'],
    ],
  },
  {
    file: `${D7}/03-Monthly-Run-Report.docx`, title: 'Monthly Report – [Client] – [Month Year]', subtitle: 'Sent with the monthly invoice and discussed in the 30-minute review call.', meta: 'Client-facing · Run plan',
    body: [
      ['h1', 'Summary'], ['p', '[Two sentences: how the workflows performed, the main win, the main issue.]'],
      ['h1', 'Usage and value'],
      ['table', { cols: [0.4, 0.2, 0.2, 0.2], header: ['Measure', 'This month', 'Last month', 'Change'], rows: [['[Conversations / documents handled]', '', '', ''], ['[Handled without staff]', '', '', ''], ['[Hours saved (estimate)]', '', '', ''], ['[Usage fees paid to providers]', '', '', '']] }],
      ['h1', 'Support'],
      ['table', { cols: [0.4, 0.2, 0.4], header: ['Request', 'Priority', 'Outcome'], rows: [['', '', '']] }],
      ['h1', 'Improvements made'], ['bullets', ['[ ]']],
      ['p', 'Improvement time used: [__] of [4] hours.'],
      ['h1', 'Recommendations for next month'], ['bullets', ['[ ]']],
    ],
  },
  {
    file: `${D7}/04-Client-Feedback-Survey.docx`, title: 'Client Feedback Survey', subtitle: 'Send after the pilot and every 6 months. It takes 3 minutes. You can also copy it into a Google Form.', meta: 'Client-facing · Quality',
    body: [
      ['p', '**1. How likely are you to recommend Akouete & Partners to a colleague?** (0 = not at all, 10 = certainly)'],
      ['p', '0 ☐   1 ☐   2 ☐   3 ☐   4 ☐   5 ☐   6 ☐   7 ☐   8 ☐   9 ☐   10 ☐'],
      ['p', '**2. Did the work achieve the result we agreed?**   ☐ Yes   ☐ Partly   ☐ No'],
      ['p', '**3. How would you rate:** (1 = poor, 5 = excellent)'],
      ['table', { cols: [0.5, 0.1, 0.1, 0.1, 0.1, 0.1], header: ['', '1', '2', '3', '4', '5'], rows: [['Communication', '☐', '☐', '☐', '☐', '☐'], ['Speed', '☐', '☐', '☐', '☐', '☐'], ['Quality of the solution', '☐', '☐', '☐', '☐', '☐'], ['Value for money', '☐', '☐', '☐', '☐', '☐'], ['Support after launch', '☐', '☐', '☐', '☐', '☐']] }],
      ['p', '**4. What should we do better?**'], ['lines', 3],
      ['p', '**5. Which other process would you like to automate?**'], ['lines', 2],
      ['p', '**6. May we quote you, or name you as a client?**   ☐ Yes   ☐ Yes, anonymously   ☐ No'],
      ['fields', [['Name and company', ''], ['Date', '']]],
    ],
  },
  {
    file: `${D7}/05-Offboarding-Checklist.docx`, title: 'Offboarding Checklist', subtitle: 'When a project ends or a client leaves a Run plan. Complete within 10 working days.', meta: 'Internal · Support',
    body: [
      ['check', ['Final invoice sent and paid; outstanding usage fees settled', 'Workflow exports and documentation sent to the client', 'Credentials and account ownership transferred to the client; recovery emails and phone numbers changed to theirs', 'Our team members removed from all client tools; access list updated', 'Client data returned or deleted as agreed in the data agreement; deletion confirmed in writing', 'Hand-over call held (up to 2 hours included in the Run plan)', 'Feedback survey sent', 'Client status updated in the back office and HubSpot', 'Lessons learned recorded: what to reuse, what to change', 'Follow-up date set in 90 days to check in']],
      ['fields', [['Client', ''], ['Completed by', ''], ['Date', '']]],
    ],
  },
  {
    file: `${D5}/Payment-Instructions.docx`, title: 'How to Pay Akouete & Partners', subtitle: 'Attach to invoices and proposals. Replace the placeholders with your real account details before use.', meta: 'Client-facing · Finance',
    body: [
      ['p', 'Please always quote the **invoice number** as the payment reference, and send proof of payment to ' + FIRM.email + '.'],
      ['h1', 'Bank transfer'],
      ['fields', [['Account name', FIRM.legal], ['Bank', '[Bank name, branch]'], ['Account number / IBAN', '[TG__ ____ ____ ____ ____ ____ ___]'], ['SWIFT / BIC', '[________]'], ['Currencies', 'FCFA (XOF); USD and EUR on request']]],
      ['h1', 'Mobile money (Togo)'],
      ['fields', [['Flooz (Moov Africa)', 'Merchant number [__ __ __ __] – name Akouete & Partners'], ['Mixx by Yas', 'Merchant number [__ __ __ __] – name Akouete & Partners']]],
      ['h1', 'Card or mobile money from other countries'],
      ['p', 'Use the **payment link** on your invoice. It accepts cards and mobile money such as MTN MoMo, Orange Money, Moov and Wave, depending on your country.'],
      ['h1', 'Clients in Nigeria and Ghana'],
      ['p', 'Pay by international bank transfer in USD to the account above, or by the payment link. Naira and cedi payment options will be added.'],
      ['small', 'Bank and transfer fees are paid by the sender. Prices exclude taxes where they apply.'],
    ],
  },
];
