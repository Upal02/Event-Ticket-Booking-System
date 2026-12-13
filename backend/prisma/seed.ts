// EVENTSPACE demo data seed (fictional data only).
//
// Idempotent: records use fixed IDs/unique keys and are only created when
// missing. Existing records — including passwords — are never overwritten,
// and nothing is deleted. Run with: npm run seed

import "dotenv/config";
import { createHash } from "node:crypto";
import bcrypt from "bcrypt";

import { prisma } from "../src/config/database.js";
import type {
    EventCategory,
    Prisma,
    VenueType,
} from "../src/generated/prisma/client.js";
import { DEFAULT_TERMS } from "../src/services/eventService.js";

// Deterministic UUID from a name, so re-runs target the same rows.
const seedId = (name: string) => {
    const hex = createHash("sha256").update(`eventspace:${name}`).digest("hex");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};

const day = (value: string) => new Date(`${value}T00:00:00.000Z`);

// Development credentials (documented in README). Override via env.
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD || "Customer@123";
const VENDOR_PASSWORD = process.env.SEED_VENDOR_PASSWORD || "Vendor@123";

// ============================================
// REFERENCE DATA
// ============================================

const CITIES = [
    { id: "mumbai", name: "Mumbai", state: "Maharashtra", aliases: ["Bombay"] },
    { id: "delhi", name: "Delhi", state: "Delhi", aliases: ["New Delhi"] },
    { id: "bengaluru", name: "Bengaluru", state: "Karnataka", aliases: ["Bangalore"] },
    { id: "chennai", name: "Chennai", state: "Tamil Nadu", aliases: ["Madras"] },
    { id: "hyderabad", name: "Hyderabad", state: "Telangana", aliases: [] },
    { id: "kolkata", name: "Kolkata", state: "West Bengal", aliases: ["Calcutta"] },
    { id: "pune", name: "Pune", state: "Maharashtra", aliases: [] },
    { id: "ahmedabad", name: "Ahmedabad", state: "Gujarat", aliases: [] },
];

const VENUES: { key: string; name: string; cityId: string; type: VenueType; address: string; capacity: number }[] = [
    { key: "theatre", name: "EVENTSPACE Demo Theatre", cityId: "bengaluru", type: "THEATRE", address: "Outer Ring Road, Mahadevapura, Bengaluru, Karnataka 560048", capacity: 300 },
    { key: "arena", name: "EVENTSPACE Arena", cityId: "bengaluru", type: "ARENA", address: "Whitefield Main Road, Bengaluru, Karnataka 560066", capacity: 6000 },
    { key: "club", name: "EVENTSPACE Club", cityId: "bengaluru", type: "OTHER", address: "Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038", capacity: 500 },
    { key: "ground", name: "EVENTSPACE Celebration Ground", cityId: "bengaluru", type: "OPEN_AIR", address: "Palace Grounds, Jayamahal, Bengaluru, Karnataka 560006", capacity: 3000 },
    { key: "blr-convention", name: "Silicon Convention Centre", cityId: "bengaluru", type: "CONVENTION_CENTRE", address: "Electronic City Phase 1, Bengaluru, Karnataka 560100", capacity: 1500 },
    { key: "mumbai-arena", name: "Harbour Lights Arena", cityId: "mumbai", type: "ARENA", address: "Worli Sea Face, Mumbai, Maharashtra 400018", capacity: 5000 },
    { key: "mumbai-studio", name: "Laugh Lane Studio", cityId: "mumbai", type: "THEATRE", address: "Bandra West, Mumbai, Maharashtra 400050", capacity: 250 },
    { key: "delhi-hall", name: "Capital Arts Auditorium", cityId: "delhi", type: "AUDITORIUM", address: "Mandi House, New Delhi, Delhi 110001", capacity: 800 },
    { key: "hyd-convention", name: "Deccan Convention Centre", cityId: "hyderabad", type: "CONVENTION_CENTRE", address: "HITEC City, Hyderabad, Telangana 500081", capacity: 2000 },
    { key: "hyd-stadium", name: "Charminar Sports Hub", cityId: "hyderabad", type: "STADIUM", address: "Gachibowli, Hyderabad, Telangana 500032", capacity: 4000 },
    { key: "pune-studio", name: "Riverside Art Studio", cityId: "pune", type: "OTHER", address: "Koregaon Park, Pune, Maharashtra 411001", capacity: 60 },
    { key: "ahd-ground", name: "Sabarmati Riverfront Grounds", cityId: "ahmedabad", type: "OPEN_AIR", address: "Riverfront Road, Ahmedabad, Gujarat 380009", capacity: 3000 },
];

type Tier = { name: string; description: string; price: number; quantity: number };

const movieTiers = (price: number): Tier[] => [
    { name: "Standard", description: "Standard theatre seating.", price, quantity: 150 },
    { name: "Premium", description: "Recliner seating with extra legroom.", price: price + 100, quantity: 60 },
];

const concertTiers = (price: number): Tier[] => [
    { name: "General", description: "Standing access to the main floor.", price, quantity: 1000 },
    { name: "Gold", description: "Closer view with a dedicated entry lane.", price: price * 2, quantity: 300 },
    { name: "VIP", description: "Front-row access and lounge entry.", price: price * 4, quantity: 50 },
];

const liveTiers = (price: number, quantity = 300): Tier[] => [
    { name: "Entry", description: "General entry pass.", price, quantity },
    { name: "VIP", description: "Priority entry and reserved seating.", price: price * 2, quantity: Math.max(10, Math.round(quantity / 5)) },
];

interface SeedEvent {
    key: string;
    title: string;
    category: EventCategory;
    image: string;
    date: string;
    time: string;
    venue: string;
    description: string;
    tiers: Tier[];
    vendor?: string;
    status?: "PUBLISHED" | "DRAFT" | "CANCELLED";
}

const movie = (key: string, title: string, image: string, date: string, time: string, price: number): SeedEvent => ({
    key, title, category: "MOVIE", image: `/posters/movies/${image}`, date, time, venue: "theatre",
    description: `Watch ${title} on the big screen at the EVENTSPACE Demo Theatre with premium sound and comfortable seating.`,
    tiers: movieTiers(price),
});

const EVENTS: SeedEvent[] = [
    movie("american-psycho", "American Psycho", "american-psycho.jpg", "2027-01-05", "6:30 PM", 250),
    movie("chennai-express", "Chennai Express", "chennai-express.jpg", "2027-01-08", "7:00 PM", 220),
    movie("dangal", "Dangal", "dangal.jpg", "2026-12-27", "5:30 PM", 200),
    movie("jab-we-met", "Jab We Met", "jab-we-met.jpg", "2027-01-12", "6:00 PM", 220),
    movie("life-of-pi", "Life of Pi", "life-of-pi.jpg", "2027-01-15", "4:30 PM", 280),
    movie("taare-zameen-par", "Taare Zameen Par", "taare-zameen-par.jpg", "2027-01-18", "5:00 PM", 200),
    movie("the-dark-knight", "The Dark Knight", "the-dark-knight.jpg", "2027-01-20", "7:30 PM", 300),
    movie("the-last-of-us", "The Last of Us", "the-last-of-us.jpg", "2027-01-22", "6:30 PM", 250),
    movie("the-odyssey", "The Odyssey", "the-odyssey.jpg", "2026-12-12", "7:00 PM", 350),
    movie("wildwood", "Wildwood", "wildwood.jpg", "2027-01-25", "5:30 PM", 250),
    { key: "karan-aujla", title: "Karan Aujla Live", category: "CONCERT", image: "/posters/concerts/karan-aujla.jpg", date: "2026-12-19", time: "7:00 PM", venue: "arena", description: "A high-energy night of Punjabi hits performed live.", tiers: concertTiers(1499), vendor: "pulse" },
    { key: "kanye-west", title: "Kanye West", category: "CONCERT", image: "/posters/concerts/kanye-west.jpg", date: "2027-02-05", time: "8:00 PM", venue: "arena", description: "A stadium-scale hip-hop production with a full live set.", tiers: concertTiers(2999) },
    { key: "mitraz", title: "Mitraz", category: "CONCERT", image: "/posters/concerts/mitraz.jpg", date: "2026-12-15", time: "7:00 PM", venue: "arena", description: "An intimate evening of indie pop favourites.", tiers: concertTiers(999), vendor: "pulse" },
    { key: "the-weeknd", title: "The Weeknd", category: "CONCERT", image: "/posters/concerts/the-weeknd.jpg", date: "2027-02-20", time: "8:00 PM", venue: "arena", description: "A cinematic R&B show with immersive visuals.", tiers: concertTiers(2499) },
    { key: "travis-scott", title: "Travis Scott", category: "CONCERT", image: "/posters/concerts/travis-scott.jpg", date: "2027-02-25", time: "8:00 PM", venue: "arena", description: "A loud, high-production rap concert experience.", tiers: concertTiers(2999) },
    { key: "indie-fest", title: "Indie Music Festival", category: "CONCERT", image: "/posters/generated/indie-fest.svg", date: "2027-02-14", time: "4:00 PM", venue: "mumbai-arena", description: "Ten independent bands across two stages, from folk to alt-rock.", tiers: concertTiers(899), vendor: "stagecraft" },
    { key: "bollywood-night", title: "Bollywood Night", category: "PRIVATE_EVENT", image: "/posters/private/bollywood-night.jpg", date: "2026-12-23", time: "8:00 PM", venue: "club", description: "Dance the night away to the biggest Bollywood anthems.", tiers: liveTiers(799) },
    { key: "navratri", title: "Grand Navratri Celebration", category: "PRIVATE_EVENT", image: "/posters/private/navratri.jpg", date: "2027-01-02", time: "6:00 PM", venue: "ground", description: "Traditional garba and dandiya with live dhol and food stalls.", tiers: liveTiers(499, 1500), vendor: "stagecraft" },
    { key: "red-room", title: "Red Room", category: "PRIVATE_EVENT", image: "/posters/private/red-room.jpg", date: "2027-01-10", time: "9:00 PM", venue: "club", description: "An exclusive themed night with DJs and live performances.", tiers: liveTiers(999) },
    { key: "tech-summit", title: "Bengaluru Tech Summit 2027", category: "PRIVATE_EVENT", image: "/posters/generated/tech-summit.svg", date: "2027-02-10", time: "9:30 AM", venue: "blr-convention", description: "Technology conference with keynotes on AI, cloud and startups, plus a product expo.", tiers: liveTiers(1999, 800) },
    { key: "devcon", title: "AI & Cloud DevCon", category: "PRIVATE_EVENT", image: "/posters/generated/devcon.svg", date: "2027-03-06", time: "10:00 AM", venue: "hyd-convention", description: "A developer conference with hands-on labs in machine learning and cloud-native engineering.", tiers: liveTiers(1499, 1000), vendor: "brightminds" },
    { key: "comedy-night", title: "Stand-up Saturdays", category: "PRIVATE_EVENT", image: "/posters/generated/comedy-night.svg", date: "2027-01-16", time: "8:30 PM", venue: "mumbai-studio", description: "A comedy show featuring four fictional rising stand-up comedians.", tiers: liveTiers(599, 200), vendor: "stagecraft" },
    { key: "watercolour-workshop", title: "Watercolour Workshop", category: "PRIVATE_EVENT", image: "/posters/generated/watercolour-workshop.svg", date: "2027-01-24", time: "11:00 AM", venue: "pune-studio", description: "A beginner-friendly three-hour painting workshop. All materials included.", tiers: liveTiers(1200, 40), vendor: "brightminds" },
    { key: "classical-dance", title: "Kathak Evening", category: "PRIVATE_EVENT", image: "/posters/generated/classical-dance.svg", date: "2027-02-02", time: "7:00 PM", venue: "delhi-hall", description: "A cultural evening of classical Kathak performances with live music.", tiers: liveTiers(400, 600) },
    { key: "cricket-screening", title: "Cricket Final Live Screening", category: "PRIVATE_EVENT", image: "/posters/generated/cricket-screening.svg", date: "2027-03-20", time: "2:00 PM", venue: "hyd-stadium", description: "Watch the big final on a giant screen with commentary, food and fan zones.", tiers: liveTiers(299, 3000) },
    { key: "food-festival", title: "Street Food Carnival", category: "PRIVATE_EVENT", image: "/posters/generated/food-festival.svg", date: "2027-01-30", time: "5:00 PM", venue: "ahd-ground", description: "Draft event: a weekend food carnival awaiting final scheduling.", tiers: liveTiers(199, 2000), status: "DRAFT" },
];

const CUSTOMERS = [
    { key: "priya", fullName: "Priya Sharma", email: "priya.customer@example.com", phone: "+917000000101" },
    { key: "arjun", fullName: "Arjun Mehta", email: "arjun.customer@example.com", phone: "+917000000102" },
    { key: "neha", fullName: "Neha Iyer", email: "neha.customer@example.com", phone: "+917000000103" },
    { key: "rohit", fullName: "Rohit Verma", email: "rohit.customer@example.com", phone: "+917000000104" },
    { key: "sana", fullName: "Sana Khan", email: "sana.customer@example.com", phone: "+917000000105" },
];

const VENDORS = [
    { key: "pulse", fullName: "Kabir Malhotra", businessName: "Pulse Live Entertainment", email: "pulse.vendor@example.com", phone: "+917000000201", description: "Concert promoter producing large-format live music shows." },
    { key: "stagecraft", fullName: "Meera Joshi", businessName: "Stagecraft Events", email: "stagecraft.vendor@example.com", phone: "+917000000202", description: "Cultural festivals, comedy nights and community celebrations." },
    { key: "brightminds", fullName: "Vikram Rao", businessName: "Bright Minds Workshops", email: "brightminds.vendor@example.com", phone: "+917000000203", description: "Workshops and technology conferences for learners and professionals." },
];

// ============================================
// SEED STEPS
// ============================================

const ensureUser = async (data: {
    fullName: string;
    email: string;
    phone: string;
    username?: string;
    role: "CUSTOMER" | "VENDOR" | "ADMIN";
    password: string;
    businessName?: string;
    businessDescription?: string;
}) => {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });

    if (existing) return existing; // never overwrite an existing account/password

    return prisma.user.create({
        data: {
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            username: data.username ?? null,
            role: data.role,
            passwordHash: await bcrypt.hash(data.password, 12),
            ...(data.role === "VENDOR"
                ? { vendorProfile: { create: { businessName: data.businessName!, businessDescription: data.businessDescription ?? null } } }
                : data.role === "CUSTOMER"
                  ? { customerProfile: { create: { preferredCityId: "bengaluru" } } }
                  : {}),
        },
    });
};

const main = async () => {
    for (const city of CITIES) {
        await prisma.city.upsert({ where: { id: city.id }, update: {}, create: city });
    }

    const venueIds: Record<string, string> = {};
    for (const { key, ...venue } of VENUES) {
        const row = await prisma.venue.upsert({
            where: { name_cityId: { name: venue.name, cityId: venue.cityId } },
            update: {},
            create: venue,
        });
        venueIds[key] = row.id;
    }

    const admin = await ensureUser({
        fullName: "Platform Administrator",
        email: "admin@eventspace.example.com",
        phone: "+917000000001",
        username: "admin",
        role: "ADMIN",
        password: ADMIN_PASSWORD,
    });

    const customerIds: Record<string, string> = {};
    for (const customer of CUSTOMERS) {
        customerIds[customer.key] = (await ensureUser({ ...customer, role: "CUSTOMER", password: CUSTOMER_PASSWORD })).id;
    }

    const vendorIds: Record<string, string> = {};
    for (const vendor of VENDORS) {
        vendorIds[vendor.key] = (
            await ensureUser({ ...vendor, role: "VENDOR", password: VENDOR_PASSWORD, businessDescription: vendor.description })
        ).id;
    }

    // Vendor-owned events come from an approved + published request
    // (event ID = request ID, matching the application's workflow).
    const eventIds: Record<string, string> = {};
    for (const event of EVENTS) {
        const id = seedId(`event:${event.key}`);
        eventIds[event.key] = id;

        if (await prisma.event.findUnique({ where: { id }, select: { id: true } })) continue;

        const venue = VENUES.find((item) => item.key === event.venue)!;
        const vendorId = event.vendor ? vendorIds[event.vendor] : undefined;

        if (vendorId) {
            await prisma.eventRequest.create({
                data: {
                    id,
                    vendorId,
                    title: event.title,
                    category: event.category,
                    description: event.description,
                    image: event.image,
                    date: day(event.date),
                    startTime: event.time,
                    endTime: "11:00 PM",
                    venueName: venue.name,
                    venueType: venue.type,
                    cityName: CITIES.find((city) => city.id === venue.cityId)!.name,
                    venueAddress: venue.address,
                    capacity: venue.capacity,
                    ticketCategories: event.tiers.map((tier, index) => ({ id: `tier-${index + 1}`, ...tier })) as unknown as Prisma.InputJsonValue,
                    status: "APPROVED",
                    publicationStatus: "PUBLISHED",
                    adminRemarks: "Approved. Event details verified.",
                    reviewedAt: new Date(),
                    reviewedById: admin.id,
                },
            });
        }

        await prisma.event.create({
            data: {
                id,
                requestId: vendorId ? id : null,
                vendorId: vendorId ?? null,
                title: event.title,
                category: event.category,
                description: event.description,
                image: event.image,
                date: day(event.date),
                time: event.time,
                status: event.status ?? "PUBLISHED",
                termsAndConditions: DEFAULT_TERMS,
                venueId: venueIds[event.venue]!,
                ticketCategories: {
                    create: event.tiers.map((tier) => ({
                        name: tier.name,
                        description: tier.description,
                        price: tier.price,
                        totalQuantity: tier.quantity,
                        availableQuantity: tier.quantity,
                    })),
                },
            },
        });
    }

    // Requests still in review (pending), rejected, and approved-not-published.
    const REQUESTS = [
        { key: "req-jazz", vendor: "pulse", title: "Midnight Jazz Sessions", category: "CONCERT" as const, date: "2027-03-12", status: "PENDING" as const, venue: "Harbour Lights Arena", city: "Mumbai", type: "ARENA" as const, capacity: 2000, price: 1200, image: "/posters/generated/indie-fest.svg" },
        { key: "req-pottery", vendor: "brightminds", title: "Pottery for Beginners", category: "PRIVATE_EVENT" as const, date: "2027-02-20", status: "PENDING" as const, venue: "Riverside Art Studio", city: "Pune", type: "OTHER" as const, capacity: 40, price: 1500, image: "/posters/generated/watercolour-workshop.svg" },
        { key: "req-rave", vendor: "stagecraft", title: "Warehouse Rave", category: "PRIVATE_EVENT" as const, date: "2027-02-27", status: "REJECTED" as const, venue: "Old Mill Warehouse", city: "Kolkata", type: "OTHER" as const, capacity: 900, price: 999, image: "/posters/private/red-room.jpg" },
        { key: "req-startup", vendor: "brightminds", title: "Startup Pitch Day", category: "PRIVATE_EVENT" as const, date: "2027-03-15", status: "APPROVED" as const, venue: "Silicon Convention Centre", city: "Bengaluru", type: "CONVENTION_CENTRE" as const, capacity: 600, price: 499, image: "/posters/generated/tech-summit.svg" },
    ];

    for (const request of REQUESTS) {
        const id = seedId(`request:${request.key}`);
        await prisma.eventRequest.upsert({
            where: { id },
            update: {},
            create: {
                id,
                vendorId: vendorIds[request.vendor]!,
                title: request.title,
                category: request.category,
                description: `${request.title}: a fictional demo event submitted by the vendor for admin review.`,
                image: request.image,
                date: day(request.date),
                startTime: "18:00",
                endTime: "22:00",
                venueName: request.venue,
                venueType: request.type,
                cityName: request.city,
                venueAddress: `${request.venue}, ${request.city}`,
                capacity: request.capacity,
                ticketCategories: [
                    { id: "tier-1", name: "Regular", description: "General entry.", price: request.price, quantity: Math.round(request.capacity * 0.8) },
                    { id: "tier-2", name: "Premium", description: "Priority seating.", price: request.price * 2, quantity: Math.round(request.capacity * 0.2) },
                ],
                status: request.status,
                ...(request.status !== "PENDING"
                    ? {
                          reviewedAt: new Date(),
                          reviewedById: admin.id,
                          adminRemarks:
                              request.status === "REJECTED"
                                  ? "Rejected: the venue lacks the required safety clearances."
                                  : "Approved. Ready to publish.",
                      }
                    : {}),
            },
        });
    }

    // Bookings with simulated payments. Inventory is taken only on creation.
    const BOOKINGS = [
        { ref: "ES-DEMO-0001", customer: "priya", event: "karan-aujla", tickets: [["General", 2]], status: "CONFIRMED", method: "UPI" },
        { ref: "ES-DEMO-0002", customer: "priya", event: "the-dark-knight", tickets: [["Premium", 2]], status: "CONFIRMED", method: "CARD" },
        { ref: "ES-DEMO-0003", customer: "arjun", event: "tech-summit", tickets: [["Entry", 1]], status: "CONFIRMED", method: "NET BANKING" },
        { ref: "ES-DEMO-0004", customer: "neha", event: "the-odyssey", tickets: [["Standard", 3]], status: "CONFIRMED", method: "UPI" },
        { ref: "ES-DEMO-0005", customer: "rohit", event: "mitraz", tickets: [["Gold", 2], ["General", 1]], status: "CONFIRMED", method: "UPI" },
        { ref: "ES-DEMO-0006", customer: "sana", event: "comedy-night", tickets: [["Entry", 2]], status: "CONFIRMED", method: "CARD" },
        { ref: "ES-DEMO-0007", customer: "arjun", event: "navratri", tickets: [["VIP", 4]], status: "CANCELLED", method: "UPI" },
        { ref: "ES-DEMO-0008", customer: "neha", event: "devcon", tickets: [["Entry", 1]], status: "CONFIRMED", method: "CARD" },
    ] as const;

    for (const booking of BOOKINGS) {
        if (await prisma.booking.findUnique({ where: { bookingReference: booking.ref }, select: { id: true } })) continue;

        const eventId = eventIds[booking.event]!;
        const categories = await prisma.ticketCategory.findMany({ where: { eventId } });
        const items = booking.tickets.map(([name, quantity]) => {
            const category = categories.find((item) => item.name === name)!;
            return { ticketCategoryId: category.id, ticketName: name, quantity, unitPrice: category.price, totalPrice: category.price * quantity };
        });
        const subtotal = items.reduce((total, item) => total + item.totalPrice, 0);
        const convenienceFee = Math.round(subtotal * 0.02);
        const customer = CUSTOMERS.find((item) => item.key === booking.customer)!;
        const confirmed = booking.status === "CONFIRMED";

        await prisma.$transaction(async (tx) => {
            await tx.booking.create({
                data: {
                    bookingReference: booking.ref,
                    userId: customerIds[booking.customer]!,
                    eventId,
                    ticketCount: items.reduce((total, item) => total + item.quantity, 0),
                    subtotal,
                    convenienceFee,
                    totalAmount: subtotal + convenienceFee,
                    status: booking.status,
                    contactName: customer.fullName,
                    contactEmail: customer.email,
                    contactPhone: customer.phone,
                    confirmedAt: new Date(),
                    cancelledAt: confirmed ? null : new Date(),
                    items: { create: items },
                    payments: {
                        create: {
                            amount: subtotal + convenienceFee,
                            method: booking.method,
                            status: confirmed ? "SUCCESS" : "REFUNDED",
                            transactionRef: `TXN-${booking.ref}`,
                        },
                    },
                },
            });

            if (confirmed) {
                for (const item of items) {
                    await tx.ticketCategory.update({
                        where: { id: item.ticketCategoryId },
                        data: { availableQuantity: { decrement: item.quantity } },
                    });
                }
            }
        });
    }

    const WISHLIST: [string, string][] = [
        ["priya", "the-weeknd"], ["priya", "life-of-pi"], ["arjun", "devcon"],
        ["neha", "classical-dance"], ["sana", "travis-scott"],
    ];

    for (const [customer, event] of WISHLIST) {
        const userId = customerIds[customer]!;
        const eventId = eventIds[event]!;
        await prisma.wishlistItem.upsert({
            where: { userId_eventId: { userId, eventId } },
            update: {},
            create: { userId, eventId },
        });
    }

    const counts = {
        cities: await prisma.city.count(),
        venues: await prisma.venue.count(),
        events: await prisma.event.count(),
        requests: await prisma.eventRequest.count(),
        bookings: await prisma.booking.count(),
        wishlist: await prisma.wishlistItem.count(),
    };

    console.log("Seed complete:", counts);
};

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
