import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/api";
import "./BookingForm.css";

export default function BookingForm() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    hotelId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const roomData = await apiRequest(`/rooms/${roomId}`);
        const hotelsData = await apiRequest("/hotels");
        const roomsData = await apiRequest("/rooms");

        setSelectedRoom(roomData);
        setHotels(hotelsData);
        setRooms(roomsData);

        setFormData((prev) => ({
          ...prev,
          //בהמשך הקובץ מחזיר מספרים כסטרינג, ולכן נהפוך לסטרינג להשוואה select
          hotelId: String(roomData.hotelId),
          roomId: String(roomData.id),
        }));
      } catch (error) {
        setError(error.message);
      }
    };

    fetchData();
  }, [roomId]);

  // אין אפשרות לטעון את הדף
  if (error && !selectedRoom) {
    return <p className="error-message">{error}</p>;
  }

  if (!selectedRoom) {
    return <p className="loading">Loading...</p>;
  }

  // יצירת העתק של מערך החדרים
  const sortedRooms = [...rooms].sort((a, b) => {
    const selectedHotelId = Number(formData.hotelId);
    const selectedRoomType = selectedRoom.type;

    if (a.id === Number(roomId)) return -1;
    if (b.id === Number(roomId)) return 1;

    if (
      a.hotelId === selectedHotelId &&
      a.type === selectedRoomType &&
      !(b.hotelId === selectedHotelId && b.type === selectedRoomType)
    ) {
      return -1;
    }

    if (
      !(a.hotelId === selectedHotelId && a.type === selectedRoomType) &&
      b.hotelId === selectedHotelId &&
      b.type === selectedRoomType
    ) {
      return 1;
    }

    if (a.hotelId === selectedHotelId && b.hotelId !== selectedHotelId) {
      return -1;
    }

    if (a.hotelId !== selectedHotelId && b.hotelId === selectedHotelId) {
      return 1;
    }

    return a.hotelId - b.hotelId;
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setError("");

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const selectedRoomFromList = rooms.find(
      (room) => room.id === Number(formData.roomId),
    );

    if (!selectedRoomFromList) {
      setError("Selected room was not found");
      return;
    }

    if (selectedRoomFromList.hotelId !== Number(formData.hotelId)) {
      setError("The selected room does not belong to the selected hotel");
      return;
    }

    try {
      const data = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          roomId: Number(formData.roomId),
          checkIn: formData.checkIn,
          checkOut: formData.checkOut,
        }),
      });

      navigate("/booking-confirmation", {
        //מעביר את המידע לעמוד הבא state
        state: data,
      });
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <main className="booking-page">
      <section className="booking-card">
        <h1>Booking Form</h1>
        <p className="booking-subtitle">
          Complete your booking details and confirm your stay.
        </p>

        {/* יש בעיה בנתונים */}
        {error && <p className="form-error">{error}</p>}
        <div className="booking-summary">
          <p>
            <strong>Guest name:</strong> {user?.username}
          </p>
          <p>
            <strong>Original hotel:</strong> {selectedRoom.hotel.name}
          </p>
          <p>
            <strong>Original room:</strong> {selectedRoom.name}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="booking-form">
          <label>
            Requested hotel:
            <select
              name="hotelId"
              value={formData.hotelId}
              onChange={handleChange}
            >
              {hotels.map((hotel) => (
                <option key={hotel.id} value={hotel.id}>
                  {hotel.name} - {hotel.city}, {hotel.country}
                </option>
              ))}
            </select>
          </label>

          <label>
            Requested room:
            <select
              name="roomId"
              value={formData.roomId}
              onChange={handleChange}
            >
              {sortedRooms.map((room) => {
                const isDifferentHotel =
                  room.hotelId !== Number(formData.hotelId);

                return (
                  <option
                    key={room.id}
                    value={room.id}
                    className={isDifferentHotel ? "different-hotel-option" : ""}
                  >
                    {room.name} ({room.type}) - {room.hotel.name}
                    {isDifferentHotel ? " - different hotel" : ""}
                  </option>
                );
              })}
            </select>
          </label>

          <label>
            Check in:
            <input
              type="date"
              name="checkIn"
              value={formData.checkIn}
              onChange={handleChange}
            />
          </label>

          <label>
            Check out:
            <input
              type="date"
              name="checkOut"
              value={formData.checkOut}
              onChange={handleChange}
            />
          </label>

          <button type="submit">Submit booking</button>
        </form>
      </section>
    </main>
  );
}
