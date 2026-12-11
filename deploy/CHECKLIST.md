# Launch checklist: Akouete & Partners

Work through the sections in order. Items marked ★ block the launch; the rest can follow in the first weeks.

## 1. Company and legal

- [ ] ★ Register the company at the CFE in Lome, and get your tax number (NIF) from the OTR
- [ ] ★ Open a business bank account in the company's name
- [ ] Open mobile money merchant accounts: Flooz (Moov Africa) and Mixx by Yas (Togocom, formerly T-Money)
- [ ] ★ Prepare three contract templates:
  - a pilot agreement (scope, success measure, fixed price, 50/50 payment);
  - an NDA;
  - a data processing agreement
- [ ] ★ Have the website's privacy notice reviewed locally. Check whether you must declare your data processing to Togo's personal-data protection authority
- [ ] Check that your cold outreach complies with data and email rules in each target country (Togo, Ghana, Nigeria)
- [ ] Later: set up the Delaware holding company (Stripe Atlas does this and opens Stripe at the same time)

## 2. Domain and email

- [ ] ★ Buy the domain akouetepartners.com (available in December 2026). Optionally also buy akouete.partners and point it at the main site
- [ ] ★ Set up Google Workspace on that domain. Create `clients@`, plus one mailbox per person
- [ ] ★ Add the email security records in DNS. Google Workspace shows the exact values:
  - SPF
  - DKIM (switch it on in the Google Admin console)
  - DMARC
- [ ] ★ Create an app password for `clients@`. The back office uses it to send emails (SMTP_PASS), once it runs
- [ ] **Cold outreach domain:** buy a second domain for cold emails (for example akouete-partners.com), with its own mailboxes. This protects the main domain's reputation if emails are marked as spam
- [ ] Warm up the outreach mailboxes for 2–3 weeks before sending volume. Keep each mailbox to about 30–50 emails a day

## 3. Website (Wix) and back office

- [x] ★ Website live on Wix at https://www.akouetepartners.com with the padlock; akouetepartners.com (without www) redirects to it. **Done**
- [ ] ★ In Wix, turn on auto-renew for the domain akouetepartners.com and for the Core plan, so neither the address nor the site lapses
- [ ] ★ Turn on two-step verification on Wix, Google, HubSpot, Meta, LinkedIn and the bank
- [ ] Set up an uptime monitor (UptimeRobot's free plan) on `https://www.akouetepartners.com`
- [ ] Later, for the back office (CRM, invoices, outreach list) at app.akouetepartners.com:
  - rent a small VPS (Ubuntu 24.04, 1–2 GB RAM, about USD 5–10 a month);
  - in Wix DNS, add an A record for `app` pointing to the server's IP (leave `@` and `www` on Wix);
  - run `setup-server.sh`, fill in `.env`, then `docker compose up -d --build` (see README.md);
  - sign in at `/admin/`, change the admin password, add your team under **Users**;
  - run a backup (`bash backup.sh`) and test a restore once;
  - in `.env`, add `HUBSPOT_TOKEN` (HubSpot private app with the `crm.objects.contacts.write` scope), `HUBSPOT_SOURCE_PROPERTY=lead_source` and `LEADS_API_KEY` (`openssl rand -hex 24`);
  - ask Claude to switch the website forms from email to the back office

## 4. Website content (back office → Site settings, Packages, Services)

- [x] ★ Your real phone and WhatsApp numbers (+20 155 114 5805)
- [ ] ★ Final prices for Starter, Pilot, Build and Run, or set **Show prices** to *No*
- [ ] ★ Correct links to LinkedIn, Instagram, Facebook and TikTok (handle @akouetepartners everywhere)
- [ ] Review the About text and the four service descriptions
- [ ] Publish the two draft articles under **Insights**, after editing them
- [ ] Add team members with photos. The Team page appears once one is published
- [ ] French version of the site (planned next step)

## 5. Booking (Cal.com)

- [ ] ★ Create a Cal.com account and connect your Google Calendar
- [ ] ★ Create a "30-minute discovery call" event: Monday to Friday, with buffers. In the event, set Location to Google Meet (it currently says Cal Video)
- [ ] ★ Your Cal.com link is on the booking page (www.akouetepartners.com/book.html). **Done**
- [ ] In Cal.com, add questions for company name and "Which process would you like to automate?"

## 6. CRM and social media leads

- [x] ★ HubSpot account created: *Akouete & Partners*, EU data centre. **Done**
- [x] HubSpot fields and pipeline set up by Claude: *Lead source*, *Package interest*, *Process to automate* and *Service interest* on contacts; *Service* on deals; the *Akouete & Partners – Sales* pipeline (Discovery call booked → Proposal sent → Contract sent → Won → Delivered / Lost). **Done**
- [ ] HubSpot settings (gear icon → Account Defaults):
  - time zone **Africa/Cairo**;
  - Branding: upload `logo-horizontal.png` (Drive folder or business kit), primary colour **#141C33**, accent **#C9A24A**;
  - keep **USD** as the main currency; add EUR, XOF, NGN and GHS under *Currencies* if your plan offers it
- [ ] ★ Facebook and Instagram lead forms:
  - create a Meta Business account; link the Facebook page and **@akouete_partners** on Instagram (send Claude the Facebook page link for the website);
  - create an Instant Form: first name, last name, email, phone, company, "What do you want to automate?";
  - in HubSpot, **Marketing → Ads → Connect account → Facebook**, then turn on lead sync for the form. Each lead becomes a HubSpot contact
- [ ] LinkedIn: in HubSpot, **Marketing → Ads → Connect account → LinkedIn** (page linkedin.com/company/akouete-partners), and sync its Lead Gen Form the same way
- [ ] ★ Cal.com bookings into HubSpot: in Cal.com, **Apps → HubSpot → Install**, signing in with the HubSpot account. Every booking creates the contact and logs the meeting
- [ ] Website forms into HubSpot (today they open an email to clients@): once the back office runs at app.akouetepartners.com, ask Claude to switch the forms to it; it sends each lead to HubSpot with its source
- [ ] TikTok or a WhatsApp Business bot, later, if you use them
- [ ] ★ Send one test lead from Facebook, Instagram, LinkedIn and Cal.com. Check that:
  - the contact appears in HubSpot, with *Lead source* set (set it by hand if it is empty);
  - you get HubSpot's alert (profile → Notifications → turn on emails for new contacts and form submissions)
- [ ] Agree who answers social leads, and how fast. Aim for under 1 hour in working hours, because these leads go cold quickly

## 7. Payments

- [ ] ★ Decide how clients pay before Stripe is available. Stripe does not open accounts for Togo companies, so start with:
  - bank transfer in FCFA (instant within the WAEMU zone; SWIFT for clients outside it);
  - Flooz and Mixx by Yas merchant numbers;
  - a payment aggregator with payment links, which takes mobile money from several countries (MTN MoMo, Orange Money, Wave, Moov) and cards: for example FedaPay, CinetPay or PayDunya. Compare coverage, fees and payout times
- [ ] ★ Write your real merchant numbers and bank details in **Site settings → Payment instructions**. They print on every unpaid invoice
- [ ] ★ Create payment links and test a small real payment end to end
- [ ] Clients in Nigeria and Ghana: start with bank transfer, then add Paystack or Flutterwave once you have an entity they accept
- [ ] Once the Delaware company and Stripe are ready, create Stripe Payment Links for international clients paying by card (Starter USD 250 + 250, Pilot USD 750 + 750). Wise or Payoneer can receive USD and EUR transfers
- [ ] For each invoice: paste the link into the invoice's *payment link* field, send it, and mark it *paid* with the payment reference
- [ ] Choose invoice numbering and the tax rate with your accountant. The invoice's tax field is available

## 8. Outreach list (10,000 companies)

- [ ] ★ Build the list as CSV with at least company, website, sector, country, contact name, title and email
- [ ] ★ Import it in waves of 500–1,000 under **Outreach list → Import CSV**, with a campaign name. Rank companies A, B or C
- [ ] Choose a cold-email tool for sending and follow-ups (for example Instantly, Lemlist or Smartlead) connected to the outreach mailboxes
- [ ] Write a 3-step sequence in French and English, with an opt-out line in every email
- [ ] Each day:
  - mark the batch you sent as *contacted*;
  - mark replies as *replied*;
  - book calls

## 9. Go-live tests (on the live site)

- [ ] Home, Services, Pricing, How we work, Contact and Book all load on a phone and a laptop
- [ ] Contact, booking and newsletter forms open a pre-filled email to clients@akouetepartners.com, and it arrives when sent
- [ ] A booking through Cal.com appears in your calendar
- [ ] A test social lead arrives (see section 6)
- [ ] Newsletter sign-up, then unsubscribe from the link in the email
- [ ] Back office:
  - convert a test inquiry into a client and engagement;
  - create a 50% invoice;
  - print it;
  - mark it paid;
  - check that the dashboard goal moves forward
- [ ] Delete the test records afterwards
- [ ] Add the site to Google Search Console and submit `https://www.akouetepartners.com/sitemap.xml`
- [ ] Create a Google Business Profile for Lome

## 10. First 30 days: daily routine

- [ ] Morning: check the dashboard's new inquiries, social leads, follow-ups due and calls to confirm
- [ ] Send the day's outreach batch and update the stages
- [ ] Answer every lead the same day, and social leads within the hour
- [ ] Friday: compare leads by source and calls booked, then move spend to the channel that brings calls
- [ ] Goal: **3 paying clients by day 30**. The dashboard tracks it
