import { Link, useLocation } from "react-router-dom";
//state: מקבל נתונים מהעמוד הקודם ע"י useLocation

import "./BookingConfirmation.css";

export default function BookingConfirmation() {
  const location = useLocation();
  const data = location.state;

  if (!data) {
    return (
      <main className="confirmation-page">
        <section className="confirmation-card">
          <h1>No booking data</h1>
          <Link className="confirmation-link" to="/hotels">
            Back to hotels
          </Link>
        </section>
      </main>
    );
  }

  const booking = data.booking;
  const priceDetails = data.priceDetails;
  const formatPrice = (price) => Number(price).toFixed(2);
  // פורמט שתי ספרות אחרי הנקודה

  return (
    <main className="confirmation-page">
      <section className="confirmation-card">
        <h1>Booking Confirmed</h1>

        <p>
          <strong>Booking ID:</strong> {booking.id}
        </p>
        <p>
          <strong>Guest:</strong> {booking.user.username}
        </p>
        <p>
          <strong>Hotel:</strong> {booking.room.hotel.name}
        </p>
        <p>
          <strong>Room:</strong> {booking.room.name}
        </p>
        <p>
          <strong>Check in:</strong>{" "}
          {new Date(booking.checkIn).toLocaleDateString()}
          {/* יוצר אובייקט תאריך וממיר אותו לתאריך קריא */}
        </p>
        <p>
          <strong>Check out:</strong>{" "}
          {new Date(booking.checkOut).toLocaleDateString()}
        </p>

        <h2>Price Details</h2>

        <p>
          <strong>Number of nights:</strong> {priceDetails.numberOfNights}
        </p>
        <p>
          <strong>Price per night:</strong> $
          {formatPrice(priceDetails.pricePerNight)}
        </p>
        <p>
          <strong>Price before VAT:</strong> $
          {formatPrice(priceDetails.priceBeforeVat)}
        </p>
        <p>
          <strong>VAT 18%:</strong> ${formatPrice(priceDetails.vat)}
        </p>
        <p>
          <strong>Total price:</strong> ${formatPrice(priceDetails.totalPrice)}
        </p>

        <Link className="confirmation-link" to="/hotels">
          Back to hotels
        </Link>
      </section>
    </main>
  );
}
