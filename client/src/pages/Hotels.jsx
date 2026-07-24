import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/api";
import "./Hotels.css";

import hotel1 from "../assets/hotels/hotel1.jpg";
import hotel2 from "../assets/hotels/hotel2.jpg";
import hotel3 from "../assets/hotels/hotel3.jpg";
import hotel4 from "../assets/hotels/hotel4.jpg";

const hotelImages = [hotel1, hotel2, hotel3, hotel4];

export default function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const data = await apiRequest("/hotels");
        setHotels(data);
      } catch (error) {
        setError(error.message);
      }
    };

    fetchHotels();
  }, []);

  return (
    <main className="hotels-page">
      <h1>Available Hotels</h1>
      <p className="hotels-subtitle">
        Choose a hotel and view its available rooms.
      </p>

      {error && <p className="error-message">{error}</p>}

      <div className="hotels-grid">
        {hotels.map((hotel, index) => (
          <div className="hotel-card" key={hotel.id}>
            <img
              className="hotel-image"
              //מיחזור תמונות אם אני מוסיף עוד מלונות
              src={hotelImages[index % hotelImages.length]}
              //הצגת מלל במקום תמונה כאשר היא לא נטענת
              alt={hotel.name}
            />
            <h2>{hotel.name}</h2>

            <p className="hotel-location">
              {hotel.city}, {hotel.country}
            </p>

            <p>Stars: {"⭐".repeat(hotel.stars)}</p>
            <p>Rooms: {hotel.rooms.length}</p>

            <Link className="card-button" to={`/hotels/${hotel.id}`}>
              View hotel
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}
