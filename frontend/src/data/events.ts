

// Movie posters
import americanPsycho from '../assets/events/movies/American Psycho Poster.jpg'
import chennaiExpress from '../assets/events/movies/chennai express.jpg'
import dangal from '../assets/events/movies/Dangal (2016) - Nitesh Tiwari.jpg'
import jabWeMet from '../assets/events/movies/jab we met.jpg'
import lifeOfPi from '../assets/events/movies/life of pi.jpg'
import tareZameenPar from '../assets/events/movies/tare zameen par.jpg'
import darkKnight from '../assets/events/movies/the dark knight.jpg'
import lastOfUs from '../assets/events/movies/The Last Of Us Poster.jpg'
import theOdyssey from '../assets/events/movies/THE ODYSSEY.jpg'
import wildwood from '../assets/events/movies/Wildwood (2026).jpg'

// Concert posters
import aujla from '../assets/events/concerts/Aujla.jpg'
import kanyeWest from '../assets/events/concerts/kanye west.jpg'
import mitraz from '../assets/events/concerts/Mitraz.jpg'
import seedheMaut from '../assets/events/concerts/Seedhe Maut.jpg'
import theWeeknd from '../assets/events/concerts/The Weeknd.jpg'
import travisScott from '../assets/events/concerts/TRAVIS SCOTT.jpg'

// Private event posters
import bollywoodNight from '../assets/events/private-events/bollywood night.jpg'
import garbaNight from '../assets/events/private-events/Gujarati Garba Night _ Grand Navaratri Celebration.jpg'
import redRoom from '../assets/events/private-events/RED ROOM.jpg'

export type EventCategory = 'Movie' | 'Concert' | 'Private Event'

export type EventStatus = 'Published' | 'Draft' | 'Cancelled'

export interface Event {
    id: string
    title: string
    category: EventCategory
    image: string
    date: string
    time: string
    venue: string
    city: string
    price: number
    status: EventStatus
    isUpcoming: boolean
}

// All sample events for the EVENTSPACE frontend.
// Dates, prices, times and venues are fictional demo data.
export const events: Event[] = [
    // MOVIES
    {
        id: 'MOV001',
        title: 'American Psycho',
        category: 'Movie',
        image: americanPsycho,
        date: '2027-01-05',
        time: '6:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 250,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV002',
        title: 'Chennai Express',
        category: 'Movie',
        image: chennaiExpress,
        date: '2027-01-08',
        time: '7:00 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 220,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV003',
        title: 'Dangal',
        category: 'Movie',
        image: dangal,
        date: '2026-12-27',
        time: '5:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 200,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'MOV004',
        title: 'Jab We Met',
        category: 'Movie',
        image: jabWeMet,
        date: '2027-01-12',
        time: '6:00 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 220,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV005',
        title: 'Life of Pi',
        category: 'Movie',
        image: lifeOfPi,
        date: '2027-01-15',
        time: '4:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 280,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV006',
        title: 'Taare Zameen Par',
        category: 'Movie',
        image: tareZameenPar,
        date: '2027-01-18',
        time: '5:00 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 200,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV007',
        title: 'The Dark Knight',
        category: 'Movie',
        image: darkKnight,
        date: '2027-01-20',
        time: '7:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 300,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV008',
        title: 'The Last of Us',
        category: 'Movie',
        image: lastOfUs,
        date: '2027-01-22',
        time: '6:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 250,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'MOV009',
        title: 'The Odyssey',
        category: 'Movie',
        image: theOdyssey,
        date: '2026-12-12',
        time: '7:00 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 350,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'MOV010',
        title: 'Wildwood',
        category: 'Movie',
        image: wildwood,
        date: '2027-01-25',
        time: '5:30 PM',
        venue: 'EVENTSPACE Demo Theatre',
        city: 'Bengaluru',
        price: 250,
        status: 'Published',
        isUpcoming: false,
    },

    // CONCERTS
    {
        id: 'CON001',
        title: 'Karan Aujla',
        category: 'Concert',
        image: aujla,
        date: '2026-12-19',
        time: '7:00 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 1499,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'CON002',
        title: 'Kanye West',
        category: 'Concert',
        image: kanyeWest,
        date: '2027-02-05',
        time: '8:00 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 2999,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'CON003',
        title: 'Mitraz',
        category: 'Concert',
        image: mitraz,
        date: '2026-12-15',
        time: '7:00 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 999,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'CON004',
        title: 'Seedhe Maut',
        category: 'Concert',
        image: seedheMaut,
        date: '2027-02-12',
        time: '7:30 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 1299,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'CON005',
        title: 'The Weeknd',
        category: 'Concert',
        image: theWeeknd,
        date: '2027-02-20',
        time: '8:00 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 2499,
        status: 'Published',
        isUpcoming: false,
    },
    {
        id: 'CON006',
        title: 'Travis Scott',
        category: 'Concert',
        image: travisScott,
        date: '2027-02-25',
        time: '8:00 PM',
        venue: 'EVENTSPACE Arena',
        city: 'Bengaluru',
        price: 2999,
        status: 'Published',
        isUpcoming: false,
    },

    // PRIVATE EVENTS
    {
        id: 'PRI001',
        title: 'Bollywood Night',
        category: 'Private Event',
        image: bollywoodNight,
        date: '2026-12-23',
        time: '8:00 PM',
        venue: 'EVENTSPACE Club',
        city: 'Bengaluru',
        price: 799,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'PRI002',
        title: 'Grand Navratri Celebration',
        category: 'Private Event',
        image: garbaNight,
        date: '2027-01-02',
        time: '6:00 PM',
        venue: 'EVENTSPACE Celebration Ground',
        city: 'Bengaluru',
        price: 499,
        status: 'Published',
        isUpcoming: true,
    },
    {
        id: 'PRI003',
        title: 'Red Room',
        category: 'Private Event',
        image: redRoom,
        date: '2027-01-10',
        time: '9:00 PM',
        venue: 'EVENTSPACE Club',
        city: 'Bengaluru',
        price: 999,
        status: 'Published',
        isUpcoming: false,
    },
]
