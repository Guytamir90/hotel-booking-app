import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/api";
import "./HotelDetails.css";

import standardRoom from "../assets/rooms/standard.avif";
import familyRoom from "../assets/rooms/family.avif";
import suiteRoom from "../assets/rooms/suite.avif";
import deluxeRoom from "../assets/rooms/deluxe.jpg";
import businessRoom from "../assets/rooms/business.jpg";

const roomImages = {
  Standard: standardRoom,
  Family: familyRoom,
  Suite: suiteRoom,
  Deluxe: deluxeRoom,
  Business: businessRoom,
};

export default function HotelDetails() {
  const { id } = useParams();

  const [hotel, setHotel] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const data = await apiRequest(`/hotels/${id}`);
        setHotel(data);
      } catch (error) {
        setError(error.message);
      }
    };

    fetchHotel();
  }, [id]);

  if (error) return <p className="error-message">{error}</p>;
  if (!hotel) return <p className="loading">Loading...</p>;

  //הופך אובייקט למערך
  const roomTypes = Object.values(
    //מבצע סיכום של כל האובייקטים reduce
    //אובייקט חדש שנבנה acc
    hotel.rooms.reduce((acc, room) => {
      if (!acc[room.type]) {
        acc[room.type] = {
          type: room.type,
          count: 0,
          exampleRoom: room,
        };
      }

      acc[room.type].count += 1;
      return acc;
    }, {}),
  );

  return (
    <main className="hotel-details-page">
      <section className="hotel-header-card">
        <h1>{hotel.name}</h1>

        <p className="hotel-location">
          {hotel.city}, {hotel.country}
        </p>

        <div className="hotel-info-grid">
          <p>
            <strong>Hotel serial number:</strong> {hotel.id}
          </p>
          <p>
            <strong>Stars:</strong> {"⭐".repeat(hotel.stars)}
          </p>
          <p>
            <strong>Number of rooms:</strong> {hotel.rooms.length}
          </p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Room Types</h2>

        <div className="rooms-grid">
          {roomTypes.map((roomType) => (
            <div className="room-card" key={roomType.type}>
              <img
                className="room-image"
                src={roomImages[roomType.type]}
                alt={roomType.type}
              />

              <h3>{roomType.type}</h3>

              <p>
                <strong>Rooms of this type:</strong> {roomType.count}
              </p>

              <p>
                <strong>Price from:</strong> $
                {roomType.exampleRoom.pricePerNight}
              </p>

              <p>
                <strong>Max guests:</strong> {roomType.exampleRoom.maxGuests}
              </p>

              <Link
                className="card-button"
                to={`/rooms/${roomType.exampleRoom.id}`}
              >
                View example room
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
