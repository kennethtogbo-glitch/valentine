// Judgement-based virality estimate per post (not a measurement). Scores 1-5:
// hook = surprise/curiosity of slides 1-2, share = would people DM it (identity, outrage, "did you know"),
// save = reference value, debate = how easily people comment, reach = how broad the audience is.
// p = estimated chance of hitting 2,000 likes + 300 shares + 100 comments on one post,
// for an account of 760 followers following the playbook.
// b = chance of a breakout for that size: 100+ likes, 20+ shares, 15+ comments. Order = recommended posting order.
module.exports = [
  { day: 76, hook: 5, share: 5, save: 4, debate: 4, reach: 5, p: '4', b: 35, why: 'Outrage plus a myth-buster (“Africa survives on aid”). People send this to prove a point.' },
  { day: 71, hook: 5, share: 5, save: 4, debate: 4, reach: 5, p: '4', b: 30, why: 'Pride and opportunity. Broad audience, especially young Africans and the diaspora.' },
  { day: 75, hook: 4, share: 4, save: 3, debate: 5, reach: 4, p: '3', b: 30, why: 'The most divisive topic. A/B/C vote makes commenting effortless. Best chance for 100+ comments.' },
  { day: 66, hook: 5, share: 4, save: 4, debate: 4, reach: 5, p: '3', b: 25, why: 'Instant paradox (“sunniest continent, still in the dark”). Everyone who has lived a power cut relates.' },
  { day: 70, hook: 5, share: 4, save: 4, debate: 4, reach: 4, p: '3', b: 25, why: '“4 of 44” is a jaw-drop number with a fairness angle.' },
  { day: 74, hook: 5, share: 4, save: 4, debate: 4, reach: 4, p: '3', b: 22, why: 'Paradox hook. Food prices are personal for everyone.' },
  { day: 79, hook: 4, share: 4, save: 4, debate: 4, reach: 4, p: '3', b: 20, why: 'Injustice framing with a strong visual (the unpaid bill). Peaks around COP season.' },
  { day: 67, hook: 4, share: 4, save: 4, debate: 4, reach: 4, p: '2', b: 20, why: '“Same loan, different price” is simple and shareable, but debt is a heavier read.' },
  { day: 72, hook: 4, share: 4, save: 3, debate: 4, reach: 4, p: '2', b: 17, why: 'Relatable (everyone knows a trader or moto driver) and reframes informality as resilience.' },
  { day: 68, hook: 4, share: 4, save: 4, debate: 4, reach: 3, p: '2', b: 15, why: 'Crypto audiences share heavily, but the topic splits people off quickly.' },
  { day: 78, hook: 4, share: 3, save: 3, debate: 3, reach: 3, p: '1', b: 12, why: 'Founders and tech people will share it. Narrower audience.' },
  { day: 65, hook: 3, share: 3, save: 4, debate: 3, reach: 3, p: '1', b: 10, why: 'Useful explainer, but central banking feels technical.' },
  { day: 73, hook: 3, share: 3, save: 3, debate: 4, reach: 3, p: '1', b: 10, why: 'Good “what to build first” debate, but infrastructure numbers are abstract.' },
  { day: 77, hook: 3, share: 3, save: 4, debate: 3, reach: 3, p: '1', b: 9, why: 'Strong playbook to save. The topic is niche.' },
  { day: 80, hook: 3, share: 3, save: 3, debate: 3, reach: 3, p: '1', b: 9, why: 'Report cards get comments. Agenda 2063 is not widely known.' },
  { day: 63, hook: 3, share: 3, save: 4, debate: 2, reach: 2, p: '1', b: 8, why: 'Valuable for traders and founders, but policy-heavy.' },
  { day: 64, hook: 3, share: 2, save: 3, debate: 3, reach: 2, p: '<1', b: 6, why: 'History with a deadline twist. Mostly policy readers.' },
  { day: 69, hook: 2, share: 2, save: 3, debate: 2, reach: 2, p: '<1', b: 5, why: 'Most niche topic. Post it for authority, not reach.' },
];
