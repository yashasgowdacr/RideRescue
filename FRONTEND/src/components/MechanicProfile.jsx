import { useEffect, useState } from "react";
import { api } from "../services/api";

const categories = ["flat_tire", "engine", "battery", "fuel", "electrical", "towing", "accident", "general"];

export default function MechanicProfile() {
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", serviceCategories: [], yearsExperience: 0 });
  const [selected, setSelected] = useState([]);
  const [experience, setExperience] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/api/mechanics/profile")
      .then(({ data }) => {
        const mechanic = data.mechanic || data.user;
        setProfile(mechanic);
        setSelected(mechanic.serviceCategories || []);
        setExperience(mechanic.yearsExperience || 0);
      })
      .catch((error) => setMessage(error.message));
  }, []);

  function toggleCategory(category) {
    setSelected((current) => current.includes(category)
      ? current.filter((item) => item !== category)
      : [...current, category]);
  }

  async function save(event) {
    event.preventDefault();
    try {
      await api.put("/api/mechanics/profile", {
        serviceCategories: selected,
        yearsExperience: Number(experience)
      });
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return <>
    <h1>My profile</h1>
    {message && <p className="notice">{message}</p>}
    <form className="panel profile-form" onSubmit={save}>
      <label>Name<input value={profile.name || ""} readOnly /></label>
      <label>Email<input value={profile.email || ""} readOnly /></label>
      <label>Phone<input value={profile.phone || ""} readOnly /></label>
      <label>Years of experience<input type="number" min="0" max="80" value={experience} onChange={(event) => setExperience(event.target.value)} /></label>
      <fieldset className="category-picker">
        <legend>Service categories</legend>
        <div className="category-options">{categories.map((category) => <button type="button" className={`category-chip ${selected.includes(category) ? "selected" : ""}`} key={category} onClick={() => toggleCategory(category)}>{category.replaceAll("_", " ")}</button>)}</div>
      </fieldset>
      <button className="btn" type="submit">Save profile</button>
    </form>
  </>;
}
