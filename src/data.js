// SuperFilx demo catalogue.
// Artwork uses royalty-free Unsplash placeholders — replace with licensed stills/posters you own.

const img = (id, w = 900) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`

export const genreList = ['Action', 'Comedy', 'Drama', 'Thriller', 'Sci-Fi', 'Mystery', 'Documentary']

// Public sample clip so the player works out of the box.
export const sampleVideo = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'

export const starterMovies = [
  {
    id: 1, title: 'Jawan', type: 'Movie', genre: 'Action', year: 2023, rating: '8.1', duration: '2h 49m',
    language: 'Hindi', quality: 'HD', featured: true, trending: true,
    description: 'A man driven by a personal vendetta sets out to rid society of its corrupt and powerful, one impossible mission at a time.',
    poster: img('1519608487953-e999c86e7455'), backdrop: img('1519608487953-e999c86e7455', 1800),
    cast: ['A. Khanna', 'R. Mehra', 'S. Iyer', 'V. Rao'], videoUrl: sampleVideo,
  },
  {
    id: 2, title: 'Oppenheimer', type: 'Movie', genre: 'Drama', year: 2023, rating: '8.6', duration: '3h 00m',
    language: 'English', quality: '4K', trending: true,
    description: 'The brilliant physicist who led a secret wartime project confronts the world he helped create.',
    poster: img('1514525253161-7a46d19cd819'), backdrop: img('1514525253161-7a46d19cd819', 1800),
    cast: ['C. Murphy', 'E. Blunt', 'M. Damon', 'R. Downey Jr.'], videoUrl: sampleVideo,
  },
  {
    id: 3, title: 'Avengers: Endgame', type: 'Movie', genre: 'Sci-Fi', year: 2019, rating: '8.4', duration: '3h 01m',
    language: 'English', quality: '4K', trending: true,
    description: 'After a devastating loss, the remaining heroes assemble one last time to restore balance to the universe.',
    poster: img('1462331940025-496dfbfc7564'), backdrop: img('1462331940025-496dfbfc7564', 1800),
    cast: ['R. Evans', 'C. Hemsworth', 'S. Johansson', 'M. Ruffalo'], videoUrl: sampleVideo,
  },
  {
    id: 4, title: 'The Batman', type: 'Movie', genre: 'Thriller', year: 2022, rating: '7.9', duration: '2h 56m',
    language: 'English', quality: 'HD', trending: true,
    description: 'A masked vigilante follows a trail of cryptic clues into the underbelly of a corrupt city.',
    poster: img('1470071459604-3b5ec3a7fe05'), backdrop: img('1470071459604-3b5ec3a7fe05', 1800),
    cast: ['P. Pattinson', 'Z. Kravitz', 'P. Dano', 'J. Gordon-Levitt'], videoUrl: sampleVideo,
  },
  {
    id: 5, title: 'Pathaan', type: 'Movie', genre: 'Action', year: 2023, rating: '7.0', duration: '2h 26m',
    language: 'Hindi', quality: 'HD',
    description: 'A deep-cover agent is brought back for one final mission against a ruthless mercenary network.',
    poster: img('1459749411175-04bf5292ceea'), backdrop: img('1459749411175-04bf5292ceea', 1800),
    cast: ['S. Khan', 'D. Padukone', 'J. Abraham'], videoUrl: sampleVideo,
  },
  {
    id: 6, title: 'Tiger 3', type: 'Movie', genre: 'Action', year: 2023, rating: '6.4', duration: '2h 15m',
    language: 'Hindi', quality: 'HD',
    description: 'An agent must clear his name while a shadowy conspiracy unfolds across three countries.',
    poster: img('1441974231531-c6227db76b6e'), backdrop: img('1441974231531-c6227db76b6e', 1800),
    cast: ['S. Khan', 'K. Kaif', 'E. Hashmi'], videoUrl: sampleVideo,
  },
  {
    id: 7, title: 'Leo', type: 'Movie', genre: 'Thriller', year: 2023, rating: '7.2', duration: '2h 44m',
    language: 'Tamil', quality: 'HD',
    description: 'A quiet baker is forced to confront a past life when old enemies walk through his door.',
    poster: img('1506905925346-21bda4d32df4'), backdrop: img('1506905925346-21bda4d32df4', 1800),
    cast: ['V. Das', 'S. Antony', 'M. Rahman'], videoUrl: sampleVideo,
  },
  {
    id: 8, title: 'The Last Horizon', type: 'Movie', genre: 'Sci-Fi', year: 2025, rating: '8.7', duration: '2h 08m',
    language: 'English', quality: '4K',
    description: 'A rescue pilot follows a mysterious signal beyond the edge of known space.',
    poster: img('1446776811953-b23d57bd21aa'), backdrop: img('1446776811953-b23d57bd21aa', 1800),
    cast: ['J. Hale', 'M. Osei', 'L. Brandt'], videoUrl: sampleVideo,
  },
  {
    id: 9, title: 'Midnight Run', type: 'Movie', genre: 'Action', year: 2024, rating: '8.1', duration: '1h 54m',
    language: 'English', quality: 'HD',
    description: 'One night. One city. A courier gets caught in a race against time.',
    poster: img('1480714378408-67cf0d13bc1b'), backdrop: img('1480714378408-67cf0d13bc1b', 1800),
    cast: ['K. Adler', 'T. Nunes'], videoUrl: sampleVideo,
  },
  {
    id: 10, title: 'The Grand Game', type: 'Movie', genre: 'Comedy', year: 2022, rating: '7.6', duration: '1h 42m',
    language: 'English', quality: 'HD',
    description: 'An unlikely team enters a competition with hilarious consequences.',
    poster: img('1504384308090-c894fdcc538d'), backdrop: img('1504384308090-c894fdcc538d', 1800),
    cast: ['D. Fisher', 'P. Okafor', 'G. Lindqvist'], videoUrl: sampleVideo,
  },
  {
    id: 11, title: 'Wild Earth', type: 'Movie', genre: 'Documentary', year: 2024, rating: '9.0', duration: '52m',
    language: 'English', quality: '4K',
    description: 'A visual journey through extraordinary landscapes and wildlife.',
    poster: img('1470252649378-9c29740c9fa8'), backdrop: img('1470252649378-9c29740c9fa8', 1800),
    cast: ['Narrated by A. Rowe'], videoUrl: sampleVideo,
  },
  {
    id: 12, title: 'Silent Valley', type: 'Movie', genre: 'Mystery', year: 2025, rating: '8.2', duration: '1h 58m',
    language: 'English', quality: 'HD',
    description: 'A remote town keeps a secret that no outsider is meant to discover.',
    poster: img('1470770841072-f978cf4d019e'), backdrop: img('1470770841072-f978cf4d019e', 1800),
    cast: ['E. Vance', 'R. Okonkwo', 'S. Berg'], videoUrl: sampleVideo,
  },
  {
    id: 13, title: 'Neon Nights', type: 'Series', genre: 'Thriller', year: 2024, rating: '8.3', duration: '2 Seasons',
    language: 'Hindi', quality: 'HD',
    description: 'A night-shift reporter pulls on a thread that unravels the city’s biggest cover-up.',
    poster: img('1550745165-9bc0b252726f'), backdrop: img('1550745165-9bc0b252726f', 1800),
    cast: ['N. Kapoor', 'A. Bhatt', 'M. Fernandes'], videoUrl: sampleVideo,
  },
  {
    id: 14, title: 'Deep Signal', type: 'Series', genre: 'Sci-Fi', year: 2025, rating: '8.0', duration: '1 Season',
    language: 'English', quality: '4K',
    description: 'A deep-space listening post picks up a reply that should not exist.',
    poster: img('1451187580459-43490279c0fa'), backdrop: img('1451187580459-43490279c0fa', 1800),
    cast: ['H. Sato', 'D. Owusu', 'P. Lindgren'], videoUrl: sampleVideo,
  },
  {
    id: 15, title: 'Harbor Lights', type: 'Series', genre: 'Drama', year: 2023, rating: '7.8', duration: '3 Seasons',
    language: 'English', quality: 'HD',
    description: 'Two rival families run the same port, and neither is ready to let go.',
    poster: img('1500375592092-40eb2168fd21'), backdrop: img('1500375592092-40eb2168fd21', 1800),
    cast: ['C. Doyle', 'M. Alvarez', 'T. Byrne'], videoUrl: sampleVideo,
  },
  {
    id: 16, title: 'Laugh Track', type: 'Series', genre: 'Comedy', year: 2024, rating: '7.4', duration: '2 Seasons',
    language: 'English', quality: 'HD',
    description: 'A cancelled sitcom cast moves back in together and refuses to grow up.',
    poster: img('1492684223066-81342ee5ff30'), backdrop: img('1492684223066-81342ee5ff30', 1800),
    cast: ['J. Mercer', 'L. Osei', 'B. Kaplan'], videoUrl: sampleVideo,
  },
  {
    id: 17, title: 'The Cipher', type: 'Series', genre: 'Mystery', year: 2025, rating: '8.5', duration: '1 Season',
    language: 'English', quality: '4K',
    description: 'A cryptographer realises the codes arriving at her desk are predicting crimes.',
    poster: img('1526374965328-7f61d4dc18c5'), backdrop: img('1526374965328-7f61d4dc18c5', 1800),
    cast: ['F. Ahmed', 'G. Rossi', 'W. Tanaka'], videoUrl: sampleVideo,
  },
]

export const demoStats = { users: '12.5K', premium: '3.2K' }

export const demoUsers = [
  { name: 'Riyaj Gaming', email: 'riyaj@example.com', plan: 'Premium', status: 'Active', joined: '12 Mar 2025' },
  { name: 'Aarav Sharma', email: 'aarav@example.com', plan: 'Premium', status: 'Active', joined: '02 Apr 2025' },
  { name: 'Meera Nair', email: 'meera@example.com', plan: 'Free', status: 'Active', joined: '19 Apr 2025' },
  { name: 'John Carter', email: 'john@example.com', plan: 'Free', status: 'Trial', joined: '27 May 2025' },
  { name: 'Sara Ali', email: 'sara@example.com', plan: 'Premium', status: 'Active', joined: '08 Jun 2025' },
]

export const plans = [
  { name: 'Free', price: '₹0', users: '9.3K', perks: 'Ad-supported · SD streaming · 1 device' },
  { name: 'Premium', price: '₹199/mo', users: '3.2K', perks: 'Ad-free · 4K + HDR · 4 devices · downloads' },
  { name: 'Family', price: '₹349/mo', users: '820', perks: 'Everything in Premium · 6 profiles · kids mode' },
]
