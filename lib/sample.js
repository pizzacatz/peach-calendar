// Placeholder events shown until real discovery has run, and used by the
// demo. Each category has its own set. Dates are generated relative to a
// start date so the calendar is never empty or stale. All are flagged
// sample: true and are not real events.
const { isoDate } = require('./store');

const SPREAD = 28; // day offsets below run from 0 to 27

// [day offset, start, end, name, location, description, civic details]
const SETS = {
  government: [
    [1, '13:00', '15:30', 'City council regular meeting', 'City hall, Downtown', 'The full council meets to debate and vote on city business.',
      { what: 'The city council is the elected body that passes local laws and approves the city budget.', why: 'Votes here decide things like road repairs, park funding and local taxes.', topics: ['Sidewalk repair funding', 'Park opening hours', 'Short-term rental rules'], public_comment: 'yes', participate: 'Sign up to speak at the door before the meeting starts. Meetings are also streamed online.' }],
    [3, '18:30', '20:00', 'Neighborhood planning unit meeting', 'Community center, Grant Park', 'Residents review requests that affect the neighborhood.',
      { what: 'A monthly meeting where residents review zoning and license requests for their neighborhood before the city decides.', why: 'It is the easiest place to have a say on what happens on your own street.', topics: ['Liquor license for a new restaurant', 'Plans for a vacant lot'], public_comment: 'yes', participate: 'Open to all residents. No sign-up needed.' }],
    [8, '18:00', '19:30', 'Zoning review board hearing', 'Municipal building, Decatur', 'The board hears requests for exceptions to building rules.',
      { what: 'The zoning board decides whether a property can be built on or used differently from what the rules allow.', why: 'A decision here can change what gets built next to you.', topics: ['Request to add apartments above a shop', 'Request for a taller fence'], public_comment: 'yes', participate: 'Neighbors can speak for or against each request.' }],
    [12, '10:00', '11:30', 'County commission meeting', 'Government center, Downtown', 'Commissioners vote on county services and spending.',
      { what: 'The county commission sets the county budget and runs services such as libraries, health clinics and elections.', why: 'Decisions here affect property taxes and county services.', topics: ['Library opening hours', 'Property tax rate'], public_comment: 'yes', participate: 'Public comment is taken at the start. Sign up online by the day before.' }],
    [16, '18:00', '19:30', 'Town hall: transportation plans', 'Library branch, Brookhaven', 'Officials present draft plans and take questions.',
      { what: 'An open question-and-answer session with local officials, with no votes taken.', why: 'A chance to ask about bus routes, bike lanes and traffic before plans are final.', topics: ['Bus route changes', 'New bike lanes'], public_comment: 'unknown', participate: null }],
    [22, '17:30', '19:00', 'School board meeting', 'School district office, Midtown', 'The board meets to vote on school policy and spending.',
      { what: 'The elected school board sets policy and the budget for the public schools.', why: 'Changes to school calendars, attendance zones and spending are decided here.', topics: ['Next school year calendar', 'Building repairs'], public_comment: 'yes', participate: 'Speakers sign up online before noon on the meeting day.' }]
  ],
  tech: [
    [0, '18:00', '20:00', 'Local builders night', 'Co-working space, Midtown', 'Show what you are building and meet other makers.'],
    [5, '18:30', '20:30', 'AI meetup: demos and lightning talks', 'Innovation hub, Tech Square', 'Short talks and live demos from local teams.'],
    [9, '17:30', '20:00', 'Startup demo night', 'Innovation hub, Tech Square', 'Early-stage founders pitch to the community.'],
    [13, '09:00', '17:00', 'Community hackathon', 'Campus building, Midtown', 'A one-day build event for local problems. Beginners welcome.'],
    [19, '12:00', '13:00', 'Lunch and learn: data visualization', 'Library branch, Buckhead', 'A one-hour introduction to making clear charts.'],
    [24, '18:30', '20:30', 'Intro to coding workshop', 'Library branch, East Point', 'A hands-on first lesson. Laptops provided.']
  ],
  community: [
    [2, '10:00', '14:00', 'Neighborhood farmers market', 'Market lot, Decatur', 'Local produce, bread and flowers from nearby growers.'],
    [6, '19:00', '21:00', 'Outdoor movie night', 'Park lawn, Old Fourth Ward', 'A family film on the lawn. Bring a blanket.'],
    [10, '11:00', '16:00', 'Makers and crafts fair', 'Village square, Kirkwood', 'Handmade goods from neighborhood artists.'],
    [14, '14:00', '18:00', 'Neighborhood street festival', 'Main street, East Atlanta Village', 'Live music, food stalls and games for kids.'],
    [20, '18:00', '20:00', 'Porch concert series', 'Front porches, Candler Park', 'Neighbors host small concerts on their porches.'],
    [26, '09:00', '13:00', 'Weekend artists market', 'Gallery row, Castleberry Hill', 'Paintings, prints and ceramics from local artists.']
  ],
  volunteering: [
    [1, '09:00', '12:00', 'Park cleanup morning', 'Neighborhood park, Old Fourth Ward', 'Litter pickup and mulching. Gloves and tools provided.'],
    [4, '10:00', '13:00', 'Food bank sorting shift', 'Warehouse, West End', 'Sort and pack donated food for local families.'],
    [11, '09:00', '12:00', 'Community garden workday', 'Community garden, East Lake', 'Planting and weeding in the shared beds.'],
    [15, '08:30', '11:30', 'Tree planting morning', 'Greenway, Westside', 'Help plant young trees along the path.'],
    [21, '10:00', '12:00', 'Trail restoration day', 'Trailhead, Westside', 'Clear brush and repair a walking trail.'],
    [27, '13:00', '16:00', 'School supply packing afternoon', 'Community center, Summerhill', 'Pack backpacks for neighborhood students.']
  ],
  openings: [
    [4, '11:00', '14:00', 'Grand opening: neighborhood bakery', 'Storefront, Inman Park', 'Opening day with free samples.'],
    [7, '17:00', '21:00', 'Grand opening: neighborhood taqueria', 'Storefront, Hapeville', 'First night of service at a new family-run spot.'],
    [11, '12:00', '13:00', 'Ribbon cutting: new bookstore', 'Storefront, East Atlanta Village', 'A short ceremony followed by an open house.'],
    [17, '10:00', '18:00', 'Opening day: plant shop', 'Storefront, Summerhill', 'A new shop for houseplants and garden supplies.'],
    [23, '16:00', '20:00', 'Soft opening: coffee roaster', 'Warehouse, West Midtown', 'Try the menu before the official launch.'],
    [25, '11:00', '15:00', 'Grand opening: bike repair co-op', 'Workshop, Adair Park', 'Tours, free tune-ups and membership sign-ups.']
  ]
};

// from: first day (YYYY-MM-DD, default today). span: how many days the
// events are spread over (default 28).
function sampleEvents({ from, span = SPREAD } = {}) {
  const [y, m, d] = (from || isoDate(0)).split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const scale = (span - 1) / (SPREAD - 1);
  return Object.entries(SETS)
    .flatMap(([categoryId, set]) =>
      set.map(([offset, startTime, endTime, name, location, description, civic], i) => ({
        id: `sample-${categoryId}-${i}`,
        sample: true,
        name,
        date: isoDate(Math.round(offset * scale), start),
        start_time: startTime,
        end_time: endTime,
        location,
        categories: [categoryId],
        description,
        organizer: null,
        price: null,
        registration_url: null,
        civic: civic ? { agenda_url: null, agenda_read: false, ...civic } : null,
        verification: 'unverified',
        sources: [],
        last_updated: new Date().toISOString()
      }))
    )
    .sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
}

module.exports = { sampleEvents };
