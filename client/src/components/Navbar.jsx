import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  return (
    <nav
      style={{
        background: "#003580",
        padding: "15px 30px",
        display: "flex",
        gap: "20px",
        alignItems: "center",
      }}
    >
      <Link
        to="/"
        style={{ color: "white", textDecoration: "none", fontWeight: "bold" }}
      >
        Booking Project
      </Link>

      {token && (
        <Link to="/hotels" style={{ color: "white", textDecoration: "none" }}>
          Hotels
        </Link>
      )}

      {!token && (
        <>
          <Link
            to="/register"
            style={{ color: "white", textDecoration: "none" }}
          >
            Register
          </Link>

          <Link to="/login" style={{ color: "white", textDecoration: "none" }}>
            Login
          </Link>
        </>
      )}

      {token && (
        <button
          onClick={logout}
          style={{
            marginLeft: "auto",
            padding: "8px 15px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      )}
    </nav>
  );
}
