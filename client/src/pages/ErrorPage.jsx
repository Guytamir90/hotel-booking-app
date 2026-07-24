import { Link, useLocation } from "react-router-dom";
//קבלת נתונים מהדף הקודם
import "./ErrorPage.css";

export default function ErrorPage() {
  const location = useLocation();

  return (
    <main className="error-page">
      <section className="error-card">
        <h1>Booking Error</h1>

        <p>{location.state?.message || "Something went wrong"}</p>

        <Link className="error-link" to="/hotels">
          Back to hotels
        </Link>
      </section>
    </main>
  );
}
