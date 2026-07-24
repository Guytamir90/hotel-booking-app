import "dotenv/config";
import prismaPkg from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcrypt";

const { PrismaClient } = prismaPkg;
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

const calculateTotalPrice = (checkIn, checkOut, pricePerNight) => {
  const oneDay = 1000 * 60 * 60 * 24;
  const nights = (checkOut - checkIn) / oneDay;
  const priceBeforeVat = nights * pricePerNight;
  const vat = priceBeforeVat * 0.18;

  return Number((priceBeforeVat + vat).toFixed(2));
};

const createRooms = (hotelId, roomTemplates) => {
  const rooms = [];

  roomTemplates.forEach((template) => {
    for (let i = 1; i <= template.count; i++) {
      rooms.push({
        name: `${template.name} ${i}`,
        type: template.type,
        pricePerNight: template.pricePerNight,
        maxGuests: template.maxGuests,
        size: template.size,
        hotelId,
      });
    }
  });

  return rooms;
};

async function main() {
  await prisma.$executeRawUnsafe(`
  TRUNCATE TABLE
  "Booking",
  "Room",
  "Hotel",
  "User"
  RESTART IDENTITY CASCADE;
`);

  // await prisma.booking.deleteMany();
  // await prisma.room.deleteMany();
  // await prisma.hotel.deleteMany();
  // await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("123456", 10);

  await prisma.user.create({
    data: {
      username: "admin",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      username: "user1",
      password: hashedPassword,
      role: "USER",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: "user2",
      password: hashedPassword,
      role: "USER",
    },
  });

  const hotels = [
    {
      name: "Sunset Beach Hotel",
      country: "Greece",
      city: "Rhodes",
      stars: 5,
      roomTemplates: [
        {
          name: "Sea View Standard",
          type: "Standard",
          count: 4,
          pricePerNight: 100,
          maxGuests: 2,
          size: 22,
        },
        {
          name: "Family Ocean Room",
          type: "Family",
          count: 3,
          pricePerNight: 180,
          maxGuests: 4,
          size: 35,
        },
        {
          name: "Presidential Suite",
          type: "Suite",
          count: 2,
          pricePerNight: 350,
          maxGuests: 5,
          size: 60,
        },
        {
          name: "Sunset Deluxe Room",
          type: "Deluxe",
          count: 3,
          pricePerNight: 240,
          maxGuests: 3,
          size: 42,
        },
        {
          name: "Executive Business Room",
          type: "Business",
          count: 2,
          pricePerNight: 210,
          maxGuests: 2,
          size: 32,
        },
      ],
    },
    {
      name: "Blue Lagoon Resort",
      country: "Cyprus",
      city: "Paphos",
      stars: 4,
      roomTemplates: [
        {
          name: "Lagoon Standard",
          type: "Standard",
          count: 5,
          pricePerNight: 95,
          maxGuests: 2,
          size: 21,
        },
        {
          name: "Blue Family Room",
          type: "Family",
          count: 4,
          pricePerNight: 170,
          maxGuests: 4,
          size: 34,
        },
        {
          name: "Blue Lagoon Suite",
          type: "Suite",
          count: 2,
          pricePerNight: 320,
          maxGuests: 5,
          size: 55,
        },
        {
          name: "Pool Deluxe Room",
          type: "Deluxe",
          count: 2,
          pricePerNight: 230,
          maxGuests: 3,
          size: 40,
        },
        {
          name: "Lagoon Business Room",
          type: "Business",
          count: 3,
          pricePerNight: 205,
          maxGuests: 2,
          size: 31,
        },
      ],
    },
    {
      name: "Mountain View Hotel",
      country: "Italy",
      city: "Como",
      stars: 5,
      roomTemplates: [
        {
          name: "Mountain Standard",
          type: "Standard",
          count: 3,
          pricePerNight: 120,
          maxGuests: 2,
          size: 25,
        },
        {
          name: "Family Panorama Room",
          type: "Family",
          count: 3,
          pricePerNight: 210,
          maxGuests: 4,
          size: 40,
        },
        {
          name: "Mountain Suite",
          type: "Suite",
          count: 3,
          pricePerNight: 380,
          maxGuests: 5,
          size: 65,
        },
        {
          name: "Alpine Deluxe Room",
          type: "Deluxe",
          count: 4,
          pricePerNight: 260,
          maxGuests: 3,
          size: 44,
        },
        {
          name: "Como Business Room",
          type: "Business",
          count: 2,
          pricePerNight: 220,
          maxGuests: 2,
          size: 34,
        },
      ],
    },
    {
      name: "Urban Stay Hotel",
      country: "Spain",
      city: "Barcelona",
      stars: 4,
      roomTemplates: [
        {
          name: "City Standard",
          type: "Standard",
          count: 6,
          pricePerNight: 90,
          maxGuests: 2,
          size: 20,
        },
        {
          name: "Family City Room",
          type: "Family",
          count: 3,
          pricePerNight: 160,
          maxGuests: 4,
          size: 33,
        },
        {
          name: "Penthouse Suite",
          type: "Suite",
          count: 1,
          pricePerNight: 400,
          maxGuests: 5,
          size: 70,
        },
        {
          name: "Urban Deluxe Room",
          type: "Deluxe",
          count: 4,
          pricePerNight: 250,
          maxGuests: 3,
          size: 41,
        },
        {
          name: "Business City Room",
          type: "Business",
          count: 5,
          pricePerNight: 200,
          maxGuests: 2,
          size: 30,
        },
      ],
    },
  ];

  const createdRooms = [];

  for (const hotelData of hotels) {
    const hotel = await prisma.hotel.create({
      data: {
        name: hotelData.name,
        country: hotelData.country,
        city: hotelData.city,
        stars: hotelData.stars,
      },
    });

    const roomsToCreate = createRooms(hotel.id, hotelData.roomTemplates);

    for (const roomData of roomsToCreate) {
      const room = await prisma.room.create({
        data: roomData,
      });

      createdRooms.push(room);
    }
  }

  const booking1CheckIn = new Date("2026-07-01T12:00:00");
  const booking1CheckOut = new Date("2026-07-05T12:00:00");

  const booking1Room = createdRooms[0];

  await prisma.booking.create({
    data: {
      userId: user1.id,
      roomId: booking1Room.id,
      checkIn: booking1CheckIn,
      checkOut: booking1CheckOut,
      totalPrice: calculateTotalPrice(
        booking1CheckIn,
        booking1CheckOut,
        booking1Room.pricePerNight,
      ),
    },
  });

  const booking2CheckIn = new Date("2026-07-10T12:00:00");
  const booking2CheckOut = new Date("2026-07-15T12:00:00");

  const booking2Room = createdRooms[15];

  await prisma.booking.create({
    data: {
      userId: user2.id,
      roomId: booking2Room.id,
      checkIn: booking2CheckIn,
      checkOut: booking2CheckOut,
      totalPrice: calculateTotalPrice(
        booking2CheckIn,
        booking2CheckOut,
        booking2Room.pricePerNight,
      ),
    },
  });

  console.log("Seed completed successfully");
  console.log("Admin login: admin / 123456");
  console.log("User login: user1 / 123456");
  console.log("User login: user2 / 123456");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
