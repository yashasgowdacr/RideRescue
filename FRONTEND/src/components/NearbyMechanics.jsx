import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function NearbyMechanics({ refreshKey = 0 }) {
  const [mechanics, setMechanics] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) {
      setMessage("Location is not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const response = await api.get("/api/mechanics/nearby", {
          params: { latitude: coords.latitude, longitude: coords.longitude, maxDistance: 20000 }
        });
        setMechanics(response.data.mechanics || []);
      } catch (error) {
        setMessage(error.message);
      }
    }, () => setMessage("Allow location access to find nearby mechanics."), { enableHighAccuracy: true, timeout: 10000 });
  }, [refreshKey]);

  return <section className="nearby-section">
    <h2>Mechanics nearby</h2>
    {message && <p className="muted">{message}</p>}
    {!message && mechanics.length === 0 && <div className="panel">No available mechanics found within 20 km.</div>}
    <div className="mechanic-cards">{mechanics.map((mechanic) => <article className="mechanic-card" key={mechanic._id}>
      <button className="mechanic-avatar" onClick={() => setSelected(mechanic)} aria-label={`View ${mechanic.name} profile`}>{mechanic.name?.charAt(0)?.toUpperCase() || "M"}</button>
      <button className="mechanic-card-name" onClick={() => setSelected(mechanic)}>{mechanic.name}</button>
      <p>{mechanic.serviceCategories?.join(", ") || "General roadside assistance"}</p>
      <small>{mechanic.averageRating ? `${mechanic.averageRating.toFixed(1)} rating` : "New mechanic"}</small>
    </article>)}</div>
    {selected && <div className="mechanic-detail panel">
      <button className="detail-close" onClick={() => setSelected(null)}>×</button>
      <div className="mechanic-avatar large">{selected.name?.charAt(0)?.toUpperCase() || "M"}</div>
      <h3>{selected.name}</h3>
      <p>{selected.phone || "Phone available after request acceptance"}</p>
      <p><b>Services:</b> {selected.serviceCategories?.join(", ") || "General roadside assistance"}</p>
      <p><b>Rating:</b> {selected.averageRating ? selected.averageRating.toFixed(1) : "Not rated yet"}</p>
    </div>}
  </section>;
}
