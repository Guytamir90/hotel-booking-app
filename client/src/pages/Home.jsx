import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const token = localStorage.getItem("token");

  return (
    <main className="home">
      <div className="hero">
        <div className="overlay">
          <h1>Booking Project</h1>

          <p>
            Discover amazing hotels around the world and book your perfect stay.
          </p>

          <div className="hero-buttons">
            {!token && (
              <>
                <Link to="/register" className="btn">
                  Register
                </Link>

                <Link to="/login" className="btn">
                  Login
                </Link>
              </>
            )}

            {token && (
              <Link to="/hotels" className="btn">
                View Hotels
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
