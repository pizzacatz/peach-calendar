// Placeholder events shown until real discovery has run. Dates are generated
// relative to today so the calendar is never empty or stale. All are flagged
// sample: true and are not real events.
const { isoDate } = require('./store');

const TEMPLATES = [
  [0, '18:00', '20:00', 'Tech meetup: local builders night', ['tech'], 'Sample co-working space, Midtown'],
  [1, '09:00', '12:00', 'Park cleanup volunteer morning', ['volunteering', 'community'], 'Sample park, Old Fourth Ward'],
  [2, '13:00', '15:30', 'City council regular meeting', ['government'], 'Sample city hall, Downtown', { what: 'The city council is the elected body that passes local laws and approves the city budget.', why: 'Votes here decide things like road repairs, park funding and local taxes.', topics: ['Sidewalk repair funding', 'Park opening hours', 'Short-term rental rules'], public_comment: 'yes', participate: 'Sign up to speak at the door before the meeting starts. Meetings are also streamed online.' }],
  [2, '18:30', null, 'Neighborhood association meeting', ['community', 'government'], 'Sample community center, Grant Park', { what: 'A monthly meeting where neighbors hear updates and weigh in on local plans.', why: 'It is the easiest place to raise a concern about your own street.', topics: [], public_comment: 'yes', participate: 'Open to all residents. No sign-up needed.' }],
  [4, '11:00', '14:00', 'Grand opening: neighborhood bakery', ['openings'], 'Sample storefront, Inman Park'],
  [5, '08:00', '12:00', 'Neighborhood farmers market', ['community'], 'Sample market lot, Decatur'],
  [6, '10:00', '13:00', 'Food bank sorting shift', ['volunteering'], 'Sample warehouse, West End'],
  [8, '18:00', '19:30', 'Zoning review board hearing', ['government'], 'Sample municipal building, Decatur', { what: 'The zoning board decides whether a property can be built on or used differently from what the rules allow.', why: 'A decision here can change what gets built next to you.', topics: ['Request to add apartments above a shop', 'Request for a taller fence'], public_comment: 'yes', participate: 'Neighbors can speak for or against each request.' }],
  [9, '17:30', '20:00', 'Startup demo night', ['tech'], 'Sample innovation hub, Tech Square'],
  [11, '12:00', '13:00', 'Ribbon cutting: new bookstore', ['openings', 'community'], 'Sample storefront, East Atlanta Village'],
  [12, '09:00', '17:00', 'Community hackathon', ['tech'], 'Sample campus building, Midtown'],
  [13, '14:00', '18:00', 'Neighborhood street festival', ['community'], 'Sample square, Kirkwood'],
  [16, '18:00', '19:30', 'Town hall: transportation plans', ['government', 'community'], 'Sample library branch, Brookhaven', { what: 'An open question-and-answer session with local officials, with no votes taken.', why: 'A chance to ask about bus routes, bike lanes and traffic before plans are final.', topics: ['Bus route changes', 'New bike lanes'], public_comment: 'unknown', participate: null }],
  [19, '10:00', '12:00', 'Trail restoration volunteer day', ['volunteering'], 'Sample trailhead, Westside'],
  [23, '18:30', '20:30', 'Intro to coding workshop', ['tech'], 'Sample library branch, East Point'],
  [27, '17:00', '21:00', 'Grand opening: neighborhood taqueria', ['openings'], 'Sample storefront, Hapeville']
];

function sampleEvents() {
  return TEMPLATES.map(([offset, start, end, name, categories, location, civic], i) => ({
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
    civic: civic ? { agenda_url: null, agenda_read: false, ...civic } : null,
    verification: 'unverified',
    sources: [],
    last_updated: new Date().toISOString()
  }));
}

module.exports = { sampleEvents };
