import db from './database.js';
import bcrypt from 'bcrypt';

// ── Seed script — populates the database with initial data ──────────────────

console.log('🌱 Seeding Oasis Resort database...');

// Check if already seeded
const roomCount = db.prepare('SELECT COUNT(*) as count FROM rooms').get();
if (roomCount.count > 0) {
  console.log('⚠️  Database already has data. Skipping seed. Delete oasis_resort.db to re-seed.');
  process.exit(0);
}

// ── Admin user ───────────────────────────────────────────────────────────────
const adminHash = bcrypt.hashSync('admin123', 10);
db.prepare(`
  INSERT INTO users (first_name, last_name, email, password_hash, phone, role)
  VALUES (?, ?, ?, ?, ?, ?)
`).run('Admin', 'Oasis', 'admin@oasisresort.com', adminHash, '+923554588258', 'admin');
console.log('  ✅ Admin user created (admin@oasisresort.com / admin123)');

// ── Rooms ────────────────────────────────────────────────────────────────────
const rooms = [
  { name: 'Classic Superior Room', price: 14000, category: 'Classic', beds: 1, baths: 1, size: '16 x 14', img: '/images/image-1.jpg', gallery: JSON.stringify(['/images/image-2.jpg', '/images/image-4.jpg', '/images/image-6.jpg']), description: 'Our Classic Superior Room combines timeless elegance with thoughtful modern amenities. Overlooking lush tropical gardens, each room features hand-selected furnishings, plush Egyptian cotton linens, and a marble-finished en-suite bathroom. A sanctuary of refined comfort and understated luxury.', guests: 2, rating: 4.8 },
  { name: 'Deluxe Garden Room', price: 16000, category: 'Deluxe', beds: 1, baths: 1, size: '16 x 14', img: '/images/image-2.jpg', gallery: JSON.stringify(['/images/image-3.jpg', '/images/image-5.jpg', '/images/image-7.jpg']), description: 'Set amidst meticulously manicured gardens, the Deluxe Garden Room offers a serene retreat with private terrace access. Wake to the fragrance of jasmine and enjoy premium amenities including a rain shower and hand-crafted minibar selection.', guests: 2, rating: 4.9 },
  { name: 'Deluxe Ocean Suite', price: 22000, category: 'Suite', beds: 1, baths: 2, size: '65 m²', img: '/images/image-3.jpg', gallery: JSON.stringify(['/images/image-1.jpg', '/images/image-6.jpg', '/images/image-9.jpg']), description: 'Our signature ocean-facing suite features panoramic views, a separate living area, and a deep soaking tub positioned to capture the horizon. A perfect blend of space, luxury, and natural beauty.', guests: 2, rating: 5.0 },
  { name: 'Junior Suite', price: 28000, category: 'Suite', beds: 1, baths: 2, size: '85 m²', img: '/images/image-4.jpg', gallery: JSON.stringify(['/images/image-2.jpg', '/images/image-7.jpg', '/images/image-5.jpg']), description: 'The Junior Suite offers an elevated experience with a spacious layout featuring a king-size canopy bed, writing desk, lounge seating, and a luxurious marble bathroom with dual vanity and walk-in rain shower.', guests: 3, rating: 4.9 },
  { name: 'Executive Suite', price: 35000, category: 'Suite', beds: 2, baths: 2, size: '110 m²', img: '/images/image-5.jpg', gallery: JSON.stringify(['/images/image-3.jpg', '/images/image-9.jpg', '/images/image-1.jpg']), description: 'Designed for the discerning traveler, the Executive Suite spans 110 square meters with a full dining area, private study, and panoramic wraparound balcony. Features include a Nespresso machine, Bose sound system, and 24-hour butler service.', guests: 4, rating: 5.0 },
  { name: 'Presidential Villa', price: 55000, category: 'Villa', beds: 3, baths: 3, size: '250 m²', img: '/images/image-6.jpg', gallery: JSON.stringify(['/images/image-9.jpg', '/images/image-1.jpg', '/images/image-4.jpg']), description: 'The pinnacle of private luxury, the Presidential Villa is an architectural masterpiece spanning 250 square meters. Featuring three sumptuous bedrooms, a private infinity pool, a full chef\'s kitchen, and dedicated 24-hour butler service, this villa sets an unrivalled standard of exclusivity and comfort.', guests: 6, rating: 5.0 },
  { name: 'Honeymoon Suite', price: 32000, category: 'Suite', beds: 1, baths: 2, size: '90 m²', img: '/images/image-7.jpg', gallery: JSON.stringify(['/images/image-4.jpg', '/images/image-6.jpg', '/images/image-2.jpg']), description: 'Crafted for romance, the Honeymoon Suite features a four-poster king bed draped in silk, a private terrace with plunge pool, couples\' vanity, and complimentary champagne and rose petal turndown service. An unforgettable setting for love.', guests: 2, rating: 5.0 },
  { name: 'Family Residence', price: 45000, category: 'Villa', beds: 4, baths: 3, size: '200 m²', img: '/images/image-9.jpg', gallery: JSON.stringify(['/images/image-5.jpg', '/images/image-7.jpg', '/images/image-3.jpg']), description: 'Our Family Residence offers ample space for the whole family with four bedrooms, a shared living area with entertainment system, private garden, children\'s play nook, and a full kitchen. Babysitting services available upon request.', guests: 8, rating: 4.8 },
  { name: 'Penthouse Suite', price: 75000, category: 'Villa', beds: 3, baths: 4, size: '380 m²', img: '/images/image-2.jpg', gallery: JSON.stringify(['/images/image-6.jpg', '/images/image-1.jpg', '/images/image-9.jpg']), description: 'Perched atop our property with commanding 360° views, the Penthouse Suite is the ultimate expression of luxury living. Three bedroom suites, a grand salon, private rooftop terrace with hot tub, personal chef on call, and a dedicated elevator.', guests: 6, rating: 5.0 },
];

const insertRoom = db.prepare(`
  INSERT INTO rooms (name, price, category, beds, baths, size, img, gallery, description, guests, rating)
  VALUES (@name, @price, @category, @beds, @baths, @size, @img, @gallery, @description, @guests, @rating)
`);
for (const room of rooms) insertRoom.run(room);
console.log(`  ✅ ${rooms.length} rooms seeded`);

// ── Blog Posts ────────────────────────────────────────────────────────────────
const posts = [
  { title: 'The Art of Fine Dining at Oasis Resort Katpana', date: 'May 05, 2026', category: 'Dining', author: 'Marco Pellegrini', img: '/images/image-1.jpg', excerpt: 'Explore the culinary philosophy that drives our Michelin-starred restaurant into global recognition.', content: 'At Oasis BaseCamp Katpana, dining is not merely sustenance — it is an art form. Our Executive Chef Marco Pellegrini draws upon decades of experience across three continents to craft menus that tell a story with every course.\n\nUsing locally-sourced ingredients from the valleys of Gilgit-Baltistan, combined with techniques honed in the finest kitchens of Europe, each dish is a masterpiece. From the delicate amuse-bouche that greets you at your table to the final flourish of our signature Valrhona chocolate dessert, every element has been thoughtfully conceived.\n\nOur philosophy centers on seasonality and sustainability. We work directly with local farmers, foragers, and fishermen to ensure the freshest possible ingredients while supporting the communities that surround us.' },
  { title: 'Top 5 Reasons to Visit Katpana Cool Desert Jeep Safari This Season', date: 'April 20, 2026', category: 'Wellness', author: 'Amara Osei', img: '/images/image-3.jpg', excerpt: 'Discover our seasonal spa menu and the healing traditions that inspire our world-class treatments.', content: 'The Katpana Desert, known as one of the coldest deserts in the world, offers a truly unique adventure experience. Our curated Jeep Safari takes you through stunning sand dunes surrounded by snow-capped peaks — a surreal landscape found nowhere else on Earth.\n\n1. Unparalleled Scenery: The juxtaposition of golden sand dunes against the Karakoram mountains creates a photographer\'s paradise.\n2. Expert Local Guides: Our experienced guides share centuries of local knowledge and ensure your safety at every turn.\n3. Sunset Magic: Watch the desert transform as the sun sets behind the peaks, painting the sky in shades of amber and violet.\n4. Cultural Immersion: Visit local Balti villages and experience authentic hospitality and cuisine.\n5. Adventure Meets Comfort: Return to the luxury of Oasis BaseCamp after each excursion for a perfect blend of thrill and relaxation.' },
  { title: 'Planning the Perfect Romantic Getaway', date: 'April 08, 2025', category: 'Travel', author: 'Sophia Chen', img: '/images/image-6.jpg', excerpt: 'From secluded villas to private beach dinners — craft your dream romantic escape at Oasis BaseCamp Katpana.', content: 'Romance is in the very air at Oasis BaseCamp Katpana. Whether you\'re celebrating an anniversary, planning a proposal, or simply seeking a private retreat with your loved one, our dedicated romance concierge will help craft an unforgettable experience.\n\nBegin with our Honeymoon Suite — a sanctuary draped in silk with a private plunge pool and mountain views. Enjoy a couples\' massage at our spa, followed by a candlelit dinner under the stars prepared by our personal chef.\n\nEvery detail, from the rose petals on your bed to the personalized champagne selection, is curated to create moments that become treasured memories.' },
  { title: 'Inside the Presidential Villa: A Private Tour', date: 'March 22, 2025', category: 'Rooms', author: 'Étienne Beaumont', img: '/images/image-2.jpg', excerpt: 'Step inside our most exclusive accommodation — 250 square meters of bespoke luxury.', content: 'The Presidential Villa at Oasis BaseCamp Katpana represents the pinnacle of luxury hospitality. Spanning 250 square meters, this architectural marvel has hosted dignitaries, celebrities, and discerning travelers from around the globe.\n\nThree bedroom suites, each with their own en-suite marble bathroom, surround a grand central living space. The private infinity pool seems to merge with the horizon, while the fully equipped chef\'s kitchen allows our culinary team to prepare bespoke meals in the privacy of your own residence.\n\nA dedicated 24-hour butler ensures every need is anticipated before it is expressed.' },
  { title: 'Sustainable Luxury: Our Green Commitment', date: 'March 10, 2025', category: 'Sustainability', author: 'Sophia Chen', img: '/images/image-9.jpg', excerpt: 'Discover how Oasis BaseCamp Katpana is leading the way in eco-conscious luxury hospitality.', content: 'At Oasis BaseCamp Katpana, we believe luxury and sustainability are not mutually exclusive. Our commitment to the environment is woven into every aspect of our operations.\n\nFrom solar-powered heating systems and rainwater harvesting to organic kitchen gardens and zero single-use plastic policies, we are constantly innovating to reduce our environmental footprint. Our building materials are sourced locally, and our architecture is designed to work with the natural landscape rather than against it.\n\nWe also invest in the local community through education programs, fair trade partnerships, and cultural preservation initiatives.' },
  { title: 'The Rooftop Bar: Drinks Above the Clouds', date: 'February 28, 2025', category: 'Lifestyle', author: 'Marco Pellegrini', img: '/images/image-3.jpg', excerpt: 'Our Sky Lounge has been named one of the world\'s best rooftop bars — and we couldn\'t agree more.', content: 'Perched above the clouds with 360-degree views of the Karakoram range, our Sky Lounge redefines the rooftop bar experience. Named by Condé Nast Traveler as one of the world\'s most spectacular bars, it combines breathtaking scenery with an unmatched cocktail program.\n\nOur mixologist crafts signature drinks using locally foraged botanicals, rare spirits, and house-made infusions. Try our signature "Karakoram Sunset" — a blend of saffron-infused gin, apricot liqueur, and mountain spring water, garnished with edible flowers from our garden.\n\nThe small plates menu, designed to complement the drinks, features locally sourced ingredients prepared with global technique.' },
];

const insertPost = db.prepare(`
  INSERT INTO blog_posts (title, date, category, author, img, excerpt, content)
  VALUES (@title, @date, @category, @author, @img, @excerpt, @content)
`);
for (const post of posts) insertPost.run(post);
console.log(`  ✅ ${posts.length} blog posts seeded`);

// ── Gallery ──────────────────────────────────────────────────────────────────
const galleryItems = [
  { category: 'Rooms', img: '/images/image-1.jpg', is_tall: 0, sort_order: 1 },
  { category: 'Dining', img: '/images/image-2.jpg', is_tall: 1, sort_order: 2 },
  { category: 'Spa', img: '/images/image-3.jpg', is_tall: 0, sort_order: 3 },
  { category: 'Pool', img: '/images/image-5.jpg', is_tall: 1, sort_order: 4 },
  { category: 'Rooms', img: '/images/image-4.jpg', is_tall: 0, sort_order: 5 },
  { category: 'Exterior', img: '/images/image-7.jpg', is_tall: 0, sort_order: 6 },
  { category: 'Dining', img: '/images/image-9.jpg', is_tall: 1, sort_order: 7 },
  { category: 'Pool', img: '/images/image-3.jpg', is_tall: 0, sort_order: 8 },
  { category: 'Spa', img: '/images/image-7.jpg', is_tall: 0, sort_order: 9 },
  { category: 'Exterior', img: '/images/image-6.jpg', is_tall: 1, sort_order: 10 },
  { category: 'Rooms', img: '/images/image-1.jpg', is_tall: 0, sort_order: 11 },
  { category: 'Dining', img: '/images/image-9.jpg', is_tall: 0, sort_order: 12 },
  { category: 'Rooms', img: '/images/image-2.jpg', is_tall: 1, sort_order: 13 },
  { category: 'Pool', img: '/images/image-5.jpg', is_tall: 0, sort_order: 14 },
  { category: 'Exterior', img: '/images/image-6.jpg', is_tall: 0, sort_order: 15 },
];

const insertGallery = db.prepare(`
  INSERT INTO gallery (category, img, is_tall, sort_order)
  VALUES (@category, @img, @is_tall, @sort_order)
`);
for (const item of galleryItems) insertGallery.run(item);
console.log(`  ✅ ${galleryItems.length} gallery items seeded`);

// ── Testimonials ─────────────────────────────────────────────────────────────
const testimonials = [
  { text: 'An extraordinary experience that exceeded every expectation. The attention to detail, impeccable service, and breathtaking views make Oasis Resort a world unto itself.', author: 'Victoria Harrington', role: 'CEO, Harrington Group', rating: 5, img: 'https://randomuser.me/api/portraits/women/44.jpg', stay: 'Presidential Villa, June 2025' },
  { text: 'We celebrated our 10th anniversary here and it was pure magic. Every detail was perfect — from the rose-strewn bath to the private candlelit dinner on the terrace.', author: 'James & Claire Morrison', role: 'Anniversary Guests', rating: 5, img: 'https://randomuser.me/api/portraits/men/32.jpg', stay: 'Honeymoon Suite, May 2025' },
  { text: 'Oasis Resort is not simply a hotel — it is an art form. The architecture, cuisine, and hospitality speak to a philosophy of uncompromising excellence.', author: 'Dr. Élise Fontaine', role: 'Travel Writer, Le Monde', rating: 5, img: 'https://randomuser.me/api/portraits/women/65.jpg', stay: 'Deluxe Ocean Suite, April 2025' },
  { text: 'From the first greeting to the final farewell, every interaction conveyed genuine warmth and professionalism. Oasis has ruined every other hotel for me.', author: 'David Park', role: 'Tech Executive', rating: 5, img: 'https://randomuser.me/api/portraits/men/55.jpg', stay: 'Executive Suite, March 2025' },
  { text: 'The spa alone is worth the journey. I\'ve visited wellness centers across four continents and nothing comes close to the depth of expertise and tranquility here.', author: 'Isabelle Laurent', role: 'Wellness Author', rating: 5, img: 'https://randomuser.me/api/portraits/women/28.jpg', stay: 'Classic Superior Room, February 2025' },
  { text: 'We hosted our corporate retreat here and the team managed every detail flawlessly. The conference facilities, catering, and accommodation are second to none.', author: 'Robert Kessler', role: 'COO, Kessler Industries', rating: 5, img: 'https://randomuser.me/api/portraits/men/78.jpg', stay: 'Conference Package, January 2025' },
];

const insertTestimonial = db.prepare(`
  INSERT INTO testimonials (text, author, role, rating, img, stay)
  VALUES (@text, @author, @role, @rating, @img, @stay)
`);
for (const t of testimonials) insertTestimonial.run(t);
console.log(`  ✅ ${testimonials.length} testimonials seeded`);

// ── Offers ───────────────────────────────────────────────────────────────────
const offers = [
  { title: 'Romantic Escape Package', discount: '30% OFF', valid_until: 'June 30, 2025', img: '/images/image-1.jpg', description: 'Celebrate love with our curated romantic package: ocean-view suite, couples spa, private beach dinner, and daily champagne.' },
  { title: 'Early Bird Summer Special', discount: '25% OFF', valid_until: 'July 31, 2025', img: '/images/image-2.jpg', description: 'Book 60 days in advance and save 25% on any room category. Includes complimentary breakfast and late checkout.' },
  { title: 'Luxury Wellness Retreat', discount: '20% OFF', valid_until: 'August 31, 2025', img: '/images/image-3.jpg', description: 'A 5-night immersive wellness journey with daily spa treatments, yoga sessions, nutritionist consultation, and healthy cuisine.' },
  { title: 'Family Luxury Experience', discount: '15% OFF', valid_until: 'September 30, 2025', img: '/images/image-4.jpg', description: 'Bring the whole family! Enjoy a spacious villa, complimentary kids\' activities, babysitting services, and a private pool.' },
  { title: 'Corporate & Event Package', discount: 'Custom Rates', valid_until: 'Year-Round', img: '/images/image-5.jpg', description: 'Exclusive rates for corporate bookings of 10+ rooms. Includes dedicated event coordinator, AV equipment, and full catering.' },
  { title: 'Honeymoon in Paradise', discount: 'Includes Extras', valid_until: 'Year-Round', img: '/images/image-6.jpg', description: 'Begin forever in style. Our honeymoon package includes a sunset cruise, private villa, couples massage, and more.' },
];

const insertOffer = db.prepare(`
  INSERT INTO offers (title, discount, valid_until, img, description)
  VALUES (@title, @discount, @valid_until, @img, @description)
`);
for (const o of offers) insertOffer.run(o);
console.log(`  ✅ ${offers.length} offers seeded`);

// ── Services ─────────────────────────────────────────────────────────────────
const services = [
  { icon: 'fa-utensils', title: 'Fine Dining', description: 'Michelin-starred culinary experiences with locally-sourced ingredients and world-class chefs.', sort_order: 1 },
  { icon: 'fa-hot-tub', title: 'Hot Pool', description: 'Relax in our luxurious hot pool surrounded by breathtaking mountain views and a peaceful atmosphere.', sort_order: 2 },
  { icon: 'fa-swimming-pool', title: 'Infinity Pool', description: 'Swim in our breathtaking infinity pool overlooking panoramic ocean vistas.', sort_order: 3 },
  { icon: 'fa-concierge-bell', title: 'Butler Service', description: 'Dedicated 24-hour butler service tailored to your every desire and preference.', sort_order: 4 },
  { icon: 'fa-person-hiking', title: 'Walk Safari', description: 'Explore the breathtaking landscapes of Katpana with guided walk safaris and unforgettable nature adventures.', sort_order: 5 },
  { icon: 'fa-car', title: 'Airport Transfer', description: 'Seamless private luxury car transfers to and from all major airports.', sort_order: 6 },
];

const insertService = db.prepare(`
  INSERT INTO services (icon, title, description, sort_order)
  VALUES (@icon, @title, @description, @sort_order)
`);
for (const s of services) insertService.run(s);
console.log(`  ✅ ${services.length} services seeded`);

// ── Team Members ─────────────────────────────────────────────────────────────
const teamMembers = [
  { name: 'Alessandro Moretti', role: 'General Manager', img: 'https://randomuser.me/api/portraits/men/42.jpg', bio: 'With over 20 years in luxury hospitality across Europe and Asia, Alessandro brings a passion for perfection and a warm, personal touch to every guest interaction.', social: JSON.stringify({ linkedin: '#', twitter: '#' }), sort_order: 1 },
  { name: 'Sophia Chen', role: 'Director of Guest Experience', img: 'https://randomuser.me/api/portraits/women/33.jpg', bio: 'Sophia ensures every guest journey — from reservation to departure — exceeds expectations. Her attention to detail is legendary among returning guests.', social: JSON.stringify({ linkedin: '#', twitter: '#' }), sort_order: 2 },
  { name: 'Marco Pellegrini', role: 'Executive Chef', img: 'https://randomuser.me/api/portraits/men/18.jpg', bio: 'A Michelin-starred chef with roots in Italian cuisine, Marco crafts extraordinary dining experiences using locally-sourced ingredients and global techniques.', social: JSON.stringify({ linkedin: '#', instagram: '#' }), sort_order: 3 },
  { name: 'Amara Osei', role: 'Spa & Wellness Director', img: 'https://randomuser.me/api/portraits/women/57.jpg', bio: 'Trained in holistic healing traditions from Bali to Switzerland, Amara leads our world-class spa with a philosophy of deep restoration and inner balance.', social: JSON.stringify({ linkedin: '#', instagram: '#' }), sort_order: 4 },
  { name: 'Étienne Beaumont', role: 'Head Sommelier', img: 'https://randomuser.me/api/portraits/men/65.jpg', bio: 'A certified Master Sommelier, Étienne curates our award-winning wine collection spanning 800+ labels from 22 countries.', social: JSON.stringify({ linkedin: '#' }), sort_order: 5 },
  { name: 'Priya Sharma', role: 'Events & PR Manager', img: 'https://randomuser.me/api/portraits/women/22.jpg', bio: 'Priya orchestrates unforgettable events — from intimate weddings to grand corporate galas — with creativity, precision, and impeccable taste.', social: JSON.stringify({ linkedin: '#', twitter: '#', instagram: '#' }), sort_order: 6 },
];

const insertTeam = db.prepare(`
  INSERT INTO team_members (name, role, img, bio, social, sort_order)
  VALUES (@name, @role, @img, @bio, @social, @sort_order)
`);
for (const m of teamMembers) insertTeam.run(m);
console.log(`  ✅ ${teamMembers.length} team members seeded`);

// ── Restaurant Venues ────────────────────────────────────────────────────────
const venues = [
  { name: 'Étoile', type: 'Fine Dining', stars: '★★ Michelin', cuisine: 'French-Mediterranean', hours: '7:00 PM — 11:00 PM', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80', description: 'Our flagship restaurant where Executive Chef Marco Pellegrini crafts seasonally inspired menus blending French precision with Mediterranean warmth and subtle Asian accents.', sort_order: 1 },
  { name: 'Ember & Salt', type: 'Grill & Seafood', stars: '★ Michelin', cuisine: 'Wood-Fired & Coastal', hours: '6:30 PM — 11:30 PM', img: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80', description: 'A primal dining experience centered on live-fire cooking: premium dry-aged meats, line-caught seafood, and seasonal vegetables roasted over specially selected hardwoods.', sort_order: 2 },
  { name: 'The Garden Terrace', type: 'All-Day Dining', stars: 'Recommended', cuisine: 'Plant-Forward', hours: '7:00 AM — 10:00 PM', img: 'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800&q=80', description: 'Open-air dining surrounded by our fragrant herb garden. Lighter, plant-forward dishes with ingredients harvested from our own organic kitchen garden each morning.', sort_order: 3 },
  { name: 'Sky Lounge', type: 'Rooftop Bar', stars: "World's Best", cuisine: 'Cocktails & Small Plates', hours: '4:00 PM — 2:00 AM', img: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80', description: 'On the 32nd floor, the Sky Lounge commands 360° views and a celebrated cocktail program featuring rare spirits, house-made infusions, and a rotating list of signature drinks.', sort_order: 4 },
];

const insertVenue = db.prepare(`
  INSERT INTO restaurant_venues (name, type, stars, cuisine, hours, img, description, sort_order)
  VALUES (@name, @type, @stars, @cuisine, @hours, @img, @description, @sort_order)
`);
for (const v of venues) insertVenue.run(v);
console.log(`  ✅ ${venues.length} restaurant venues seeded`);

// ── Menu Items (for Étoile) ──────────────────────────────────────────────────
const menuItems = [
  { venue_id: 1, course: 'Amuse-Bouche', dish: 'Truffle Gougères with Gruyère Foam', price: '—', sort_order: 1 },
  { venue_id: 1, course: 'Starter', dish: 'Hokkaido Scallop, Caviar, Champagne Beurre Blanc', price: 'PKR 4,800', sort_order: 2 },
  { venue_id: 1, course: 'Soup', dish: 'Black Truffle Velouté with Artichoke Crisp', price: 'PKR 3,600', sort_order: 3 },
  { venue_id: 1, course: 'Pasta', dish: 'Handmade Tajarin, 24-Month Parmigiano, White Truffle', price: 'PKR 6,800', sort_order: 4 },
  { venue_id: 1, course: 'Main', dish: 'A5 Wagyu Tenderloin, Foie Gras, Périgueux Sauce', price: 'PKR 14,500', sort_order: 5 },
  { venue_id: 1, course: 'Dessert', dish: 'Valrhona Chocolate Sphere, Passionfruit, Gold Leaf', price: 'PKR 3,800', sort_order: 6 },
];

const insertMenu = db.prepare(`
  INSERT INTO menu_items (venue_id, course, dish, price, sort_order)
  VALUES (@venue_id, @course, @dish, @price, @sort_order)
`);
for (const m of menuItems) insertMenu.run(m);
console.log(`  ✅ ${menuItems.length} menu items seeded`);

// ── FAQ ──────────────────────────────────────────────────────────────────────
const faqItems = [
  { question: 'What are the check-in and check-out times?', answer: 'Check-in begins at 2:00 PM and check-out is at 12:00 PM (noon). Early check-in and late check-out may be arranged upon request, subject to availability.', category: 'General', sort_order: 1 },
  { question: 'Is airport transfer available?', answer: 'Yes, we offer complimentary luxury airport transfers for suite and villa bookings. Standard room guests can arrange private transfers at a preferential rate.', category: 'Transport', sort_order: 2 },
  { question: 'Do you accommodate dietary restrictions?', answer: 'Absolutely. Our culinary team is experienced in catering to all dietary requirements including vegan, gluten-free, halal, and kosher. Please inform us at the time of booking.', category: 'Dining', sort_order: 3 },
  { question: 'Is the resort child-friendly?', answer: 'Yes! We welcome families with open arms. We offer dedicated kids\' activities, babysitting services, children\'s menus, and family-friendly rooms and villas.', category: 'General', sort_order: 4 },
  { question: 'What is your cancellation policy?', answer: 'Reservations may be cancelled free of charge up to 48 hours before arrival. Cancellations within 48 hours are subject to a one-night charge. Special event and peak season bookings may have different terms.', category: 'Booking', sort_order: 5 },
  { question: 'Do you have a spa?', answer: 'Our world-class spa offers a full range of treatments including massage, facials, body wraps, hydrotherapy, and traditional healing rituals. Advance booking is recommended.', category: 'Wellness', sort_order: 6 },
  { question: 'Can I host events or weddings?', answer: 'We have dedicated event spaces and an experienced events team to help plan everything from intimate weddings to large corporate conferences. Contact our Events Manager for a personalized proposal.', category: 'Events', sort_order: 7 },
  { question: 'Is Wi-Fi available?', answer: 'Complimentary high-speed Wi-Fi is available throughout the resort, including all guest rooms, public areas, and outdoor spaces.', category: 'General', sort_order: 8 },
];

const insertFaq = db.prepare(`
  INSERT INTO faq (question, answer, category, sort_order)
  VALUES (@question, @answer, @category, @sort_order)
`);
for (const f of faqItems) insertFaq.run(f);
console.log(`  ✅ ${faqItems.length} FAQ items seeded`);

console.log('\n🎉 Database seeded successfully!');
process.exit(0);
