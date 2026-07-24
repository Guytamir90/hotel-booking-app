import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/api";
import "./RoomDetails.css";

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

export default function RoomDetails() {
  const { id } = useParams();

  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const data = await apiRequest(`/rooms/${id}`);
        setRoom(data);
      } catch (error) {
        setError(error.message);
      }
    };

    fetchRoom();
  }, [id]);

  if (error) return <p className="error-message">{error}</p>;
  if (!room) return <p className="loading">Loading...</p>;

  return (
    <main className="room-details-page">
      <section className="room-details-card">
        <img
          className="room-main-image"
          src={roomImages[room.type]}
          alt={room.name}
        />

        <h1>{room.name}</h1>

        <p className="hotel-name">{room.hotel.name}</p>

        <div className="room-info-grid">
          <p>
            <strong>Room serial number:</strong> {room.id}
          </p>

          <p>
            <strong>Type:</strong> {room.type}
          </p>

          <p>
            <strong>Max guests:</strong> {room.maxGuests}
          </p>

          <p>
            <strong>Price per night:</strong> ${room.pricePerNight}
          </p>

          <p>
            <strong>Size:</strong> {room.size} sqm
          </p>
        </div>

        <Link className="book-button" to={`/booking/${room.id}`}>
          Book now
        </Link>
      </section>
    </main>
  );
}
