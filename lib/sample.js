// Placeholder events shown until real discovery has run. Dates are generated
// relative to today so the calendar is never empty or stale. All are flagged
// sample: true and are not real events.
const { isoDate } = require('./store');

const TEMPLATES = [
  [0, '18:00', '20:00', 'Tech meetup: local builders night', ['tech'], 'Sample co-working space, Midtown'],
  [1, '09:00', '12:00', 'Park cleanup volunteer morning', ['volunteering', 'community'], 'Sample park, Old Fourth Ward'],
  [2, '13:00', '15:30', 'City council regular meeting', ['government'], 'Sample city hall, Downtown'],
  [2, '18:30', null, 'Neighborhood association meeting', ['community', 'government'], 'Sample community center, Grant Park'],
  [4, '11:00', '14:00', 'Grand opening: neighborhood bakery', ['openings'], 'Sample storefront, Inman Park'],
  [5, '08:00', '12:00', 'Neighborhood farmers market', ['community'], 'Sample market lot, Decatur'],
  [6, '10:00', '13:00', 'Food bank sorting shift', ['volunteering'], 'Sample warehouse, West End'],
  [8, '18:00', '19:30', 'Zoning review board hearing', ['government'], 'Sample municipal building, Decatur'],
  [9, '17:30', '20:00', 'Startup demo night', ['tech'], 'Sample innovation hub, Tech Square'],
  [11, '12:00', '13:00', 'Ribbon cutting: new bookstore', ['openings', 'community'], 'Sample storefront, East Atlanta Village'],
  [12, '09:00', '17:00', 'Community hackathon', ['tech'], 'Sample campus building, Midtown'],
  [13, '14:00', '18:00', 'Neighborhood street festival', ['community'], 'Sample square, Kirkwood'],
  [16, '18:00', '19:30', 'Town hall: transportation plans', ['government', 'community'], 'Sample library branch, Brookhaven'],
  [19, '10:00', '12:00', 'Trail restoration volunteer day', ['volunteering'], 'Sample trailhead, Westside'],
  [23, '18:30', '20:30', 'Intro to coding workshop', ['tech'], 'Sample library branch, East Point'],
  [27, '17:00', '21:00', 'Grand opening: neighborhood taqueria', ['openings'], 'Sample storefront, Hapeville']
];

function sampleEvents() {
  return TEMPLATES.map(([offset, start, end, name, categories, location], i) => ({
    id: `sample-${i}`,
    sample: true,
    name: `${name} (sample)`,
    date: isoDate(offset),
    start_time: start,
    end_time: end,
    location,
    categories,
    description: 'Placeholder event so you can try the calendar. Add API keys and refresh to replace these with real events.',
    organizer: null,
    price: null,
    registration_url: null,
    verification: 'unverified',
    sources: [],
    last_updated: new Date().toISOString()
  }));
}

module.exports = { sampleEvents };
