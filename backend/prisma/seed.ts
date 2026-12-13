import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const districtCheckedAt = new Date('2026-12-13T12:00:00+05:30');
const delhiUpcomingEventsUrl = 'https://www.district.in/events/upcoming-events-in-delhi-ncr';
const delhiComedyUrl = 'https://www.district.in/events/comedy-shows-in-delhi-ncr-book-tickets';
const delhiPerformanceUrl = 'https://www.district.in/events/performances-in-delhi-ncr-book-tickets';

// Ticket prices and dates come from District's public Delhi NCR listing pages.
// Seat inventory is deliberately marked as demo data because District does not
// publish live seat counts in these listing pages.
const districtEvents = [
  { code: 'DIST-DEL-ANGRY-JURORS-20261219', name: 'Angry Jurors', category: 'Theatre', venue: 'Akshara Theatre, Delhi/NCR', startsAt: '2026-12-19T19:00:00+05:30', price: 300, sourceUrl: delhiUpcomingEventsUrl },
  { code: 'DIST-DEL-ZAR-STAR-20261220', name: 'ZAR THE STAR: CALL CENTRE REVENGE', category: 'Comedy', venue: 'The Comedy Theatre - Hauz Khass Village, Delhi/NCR', startsAt: '2026-12-20T20:00:00+05:30', price: 799, sourceUrl: delhiComedyUrl },
  { code: 'DIST-DEL-JHADPEIN-20261221', name: 'Jhadpein', category: 'Theatre', venue: 'Akshara Theatre, Delhi/NCR', startsAt: '2026-12-21T19:30:00+05:30', price: 499, sourceUrl: delhiPerformanceUrl },
  { code: 'DIST-DEL-CHRISTMAS-FEAST-20261224', name: 'Christmas Eve Feast', category: 'Dining', venue: 'Tyde - The Park, Connaught Place, New Delhi', startsAt: '2026-12-24T19:00:00+05:30', price: 4719, sourceUrl: delhiUpcomingEventsUrl },
  { code: 'DIST-DEL-NADI-PYASI-20261225', name: 'Nadi Pyasi Thi', category: 'Theatre', venue: 'Akshara Theatre, Delhi/NCR', startsAt: '2026-12-25T12:00:00+05:30', price: 300, sourceUrl: delhiPerformanceUrl },
  { code: 'DIST-DEL-MARRIED-BACHELOR-20261225', name: 'Married Bachelor', category: 'Comedy', venue: 'The Comedy Theatre - Hauz Khass Village, Delhi/NCR', startsAt: '2026-12-25T20:00:00+05:30', price: 399, sourceUrl: delhiComedyUrl },
  { code: 'DIST-DEL-GLAM-AFFAIR-20261231', name: "31st New Year's Eve - The Glam Affair", category: 'Nightlife', venue: 'Tyde - The Park, Connaught Place, New Delhi', startsAt: '2026-12-31T20:00:00+05:30', price: 6999, sourceUrl: delhiUpcomingEventsUrl },
  { code: 'DIST-DEL-EIDGAH-20270109', name: 'Eidgah at PVLF 2027', category: 'Theatre', venue: 'Little Theatre Group Auditorium, Delhi/NCR', startsAt: '2027-01-09T10:00:00+05:30', price: 499, sourceUrl: delhiPerformanceUrl },
  { code: 'DIST-DEL-JIMMY-CARR-20270205', name: 'Jimmy Carr: Laughs Funny | India Tour 2027', category: 'Comedy', venue: 'Talkatora Indoor Stadium, Delhi', startsAt: '2027-02-05T19:30:00+05:30', price: 999, sourceUrl: delhiComedyUrl },
  { code: 'DIST-DEL-SHREYA-GHOSHAL-20270214', name: 'Shreya Ghoshal - The Unstoppable India Tour', category: 'Concert', venue: 'Indira Gandhi Arena, Delhi/NCR', startsAt: '2027-02-14T18:00:00+05:30', price: 3000, sourceUrl: 'https://www.district.in/events/upcoming-events-in-ncr' }
];

// These additional records are fictional sample entries for development.
const demoCategories = ['Concert', 'Comedy', 'Theatre', 'Festival', 'Exhibition', 'Sports'];
const demoVenues = [
  'Indie Stage, Connaught Place, Delhi',
  'Garden Arena, Gurugram',
  'Studio 21, Noida',
  'Riverside Theatre, Delhi',
  'City Convention Hall, Gurugram',
  'Open Air Grounds, Noida'
];
const demoEvents = Array.from({ length: 40 }, (_, index) => {
  const number = index + 1;
  const startsAt = new Date(Date.UTC(2026, 11, 20 + index, 13 + (index % 6), 30));
  return {
    code: `DEMO-DEL-EVENT-${String(number).padStart(3, '0')}`,
    name: `Delhi Live Event ${String(number).padStart(2, '0')}`,
    category: demoCategories[index % demoCategories.length],
    venue: demoVenues[index % demoVenues.length],
    startsAt: startsAt.toISOString(),
    price: 299 + (index % 12) * 100,
    sourceUrl: null as string | null
  };
});
const sampleEvents = [...districtEvents, ...demoEvents];

const movies = [
  { code: 'ALCOHOL-20261218', title: 'Alcohol', releaseDate: '2026-12-18' },
  { code: 'NAVORIA-20261218', title: 'Navoria', releaseDate: '2026-12-18' },
  { code: 'ANGRY-BIRDS-3-20261223', title: 'The Angry Birds Movie 3', releaseDate: '2026-12-23' },
  { code: 'KING-100-20261224', title: 'King 100', releaseDate: '2026-12-24' },
  { code: 'MOONWALK-20261224', title: 'Moonwalk', releaseDate: '2026-12-24' },
  { code: 'JUMANJI-OPEN-WORLD-20261231', title: 'Jumanji: Open World', releaseDate: '2026-12-31' },
  { code: 'GOLMAAL-5-20270108', title: 'Golmaal 5', releaseDate: '2027-01-08' },
  { code: 'ROAD-TO-NINJA-20270114', title: 'Road to Ninja: Naruto the Movie', releaseDate: '2027-01-14' },
  { code: 'BEEKEEPER-2-20270115', title: 'The Beekeeper 2', releaseDate: '2027-01-15' },
  { code: 'NAAGZILLA-20270212', title: 'Naagzilla', releaseDate: '2027-02-12' }
] as const;

const demoMovieTitles = [
  'Midnight in Delhi', 'The Last Monsoon', 'Paper Planets', 'A Small Revolution', 'Blue Kite',
  'The Quiet Quarter', 'One More Summer', 'After the Encore', 'City of Lanterns', 'The Long Way Home',
  'Seven Days in Noida', 'A Room with a View', 'Electric Dreams', 'The Missing Frame', 'Almost Famous Again',
  'Winter at the Lake', 'The Other Side of Sunday', 'Northbound', 'A Thousand Stories', 'The Final Rehearsal',
  'Chasing the Sunrise', 'The Colour of Rain', 'A Very Delhi Wedding', 'The Paper Crown', 'Beyond the Flyover',
  'Signal Lost', 'The Third Bell', 'House of Small Wonders', 'The New Neighbours', 'Small Town Satellites',
  'The Last Metro', 'Weekend at Nani’s', 'A Better Tomorrow', 'The Blue Umbrella Club', 'Before the Lights Fade',
  'The Great Picnic', 'Lost and Found in Gurugram', 'The Sound of Home', 'One Ticket to Anywhere', 'The Night Shift'
];
const demoMovies = demoMovieTitles.map((title, index) => ({
  code: `DEMO-DEL-MOVIE-${String(index + 1).padStart(3, '0')}`,
  title,
  releaseDate: new Date(Date.UTC(2026, 11, 19 + index)).toISOString().slice(0, 10)
}));
const sampleMovies = [...movies, ...demoMovies];

async function seedEvents() {
  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {},
      create: {
        ...event,
        startsAt: new Date(event.startsAt),
        seatsAvailable: 100,
        isDemoData: true,
        priceIsStartingAt: Boolean(event.sourceUrl),
        sourceCheckedAt: event.sourceUrl ? districtCheckedAt : null
      }
    });
  }
}

async function seedMovies() {
  const movieSourceUrl = 'https://www.district.in/movies/upcoming-movies-in-delhi-ncr';
  for (const movie of sampleMovies) {
    const { code, title, releaseDate } = movie;
    const isDistrictListing = movies.some(districtMovie => districtMovie.code === code);
    await prisma.movie.upsert({
      where: { code },
      update: {},
      create: {
        code,
        title,
        city: 'Delhi NCR',
        releaseDate: new Date(`${releaseDate}T00:00:00+05:30`),
        status: 'UPCOMING',
        sourceUrl: isDistrictListing ? movieSourceUrl : null,
        sourceCheckedAt: isDistrictListing ? districtCheckedAt : null,
        isDemoData: true
      }
    });
  }
}

try {
  await seedEvents();
  await seedMovies();
  console.log(`Seeded ${districtEvents.length} District event samples, ${demoEvents.length} demo events, ${movies.length} District movie samples, and ${demoMovies.length} demo movies.`);
} finally {
  await prisma.$disconnect();
}
