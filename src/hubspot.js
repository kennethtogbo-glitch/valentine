'use strict';
/**
 * Optional: copy website contacts into HubSpot CRM (free tier works).
 * Set HUBSPOT_TOKEN to a HubSpot private-app token with the crm.objects.contacts.write scope.
 * Runs in the background; a failure is logged and never blocks the visitor.
 */
const config = require('./config');

async function syncContact({ email, name, phone, company, source, lead, leadSource }) {
  if (!config.hubspotToken || (!email && !phone)) return { skipped: true };
  const [firstname, ...rest] = String(name || '').trim().split(/\s+/);
  const properties = { firstname: firstname || '', lastname: rest.join(' '), phone: phone || '', company: company || '' };
  if (email) properties.email = email;
  // New leads (social media, website forms) start as "lead" / "NEW" so they show up in HubSpot's lead views.
  if (lead) { properties.lifecyclestage = 'lead'; properties.hs_lead_status = 'NEW'; }
  // Where the lead came from (website, facebook, instagram, linkedin, tiktok…), if that property exists in HubSpot.
  if (config.hubspotSourceProperty && leadSource) properties[config.hubspotSourceProperty] = leadSource;
  try {
    const res = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.hubspotToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ properties }),
      signal: AbortSignal.timeout(10_000),
    });
    // 409 = the contact already exists in HubSpot, which is fine.
    if (!res.ok && res.status !== 409) console.error(`[hubspot] ${source}: HTTP ${res.status}`);
    return { status: res.status };
  } catch (err) {
    console.error(`[hubspot] ${source}: ${err.message}`);
    return { error: err.message };
  }
}

module.exports = {
  syncContact: (c) => { syncContact(c); }, // fire and forget
  _syncContact: syncContact,
};
