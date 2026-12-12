import { useEffect, useMemo, useState } from "react";
import { api, list, services } from "../services/api";

const emptyProfile = { name: "", email: "", phone: "", serviceCategories: [] };

export default function MechanicModule() {
  const [profile, setProfile] = useState(emptyProfile);
  const [available, setAvailable] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [isAvailable, setIsAvailable] = useState(false);
  const [categories, setCategories] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [profileResponse, availableResponse, jobsResponse] = await Promise.all([
        api.get("/api/mechanics/profile"),
        services.available(),
        api.get("/api/requests/my")
      ]);
      const mechanic = profileResponse.data.mechanic || profileResponse.data.user;
      setProfile(mechanic || emptyProfile);
      setIsAvailable(Boolean(mechanic?.isAvailable));
      setCategories((mechanic?.serviceCategories || []).join(", "));
      setAvailable(list(availableResponse.data, ["requests", "data"]));
      setMyJobs(list(jobsResponse.data, ["requests", "data"]));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function updateAvailability() {
    try {
      const next = !isAvailable;
      let coordinates = {};
      if (next) {
        if (!navigator.geolocation) throw new Error("Location is not supported by this browser.");
        const position = await new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 }));
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        coordinates = { latitude, longitude };
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
          const place = await response.json();
          setProfile((current) => ({ ...current, locationLabel: place.address?.suburb || place.address?.city_district || place.address?.city || place.display_name }));
        } catch {
          setProfile((current) => ({ ...current, locationLabel: "Current location" }));
        }
      }
      await services.availability({ isAvailable: next, ...coordinates });
      setIsAvailable(next);
      setMessage(`You are now ${next ? "available" : "unavailable"}.`);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    try {
      const response = await api.put("/api/mechanics/profile", {
        serviceCategories: categories.split(",").map((item) => item.trim()).filter(Boolean)
      });
      setProfile(response.data.mechanic || profile);
      setMessage("Mechanic profile updated.");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function accept(id) {
    try {
      await services.accept(id);
      setMessage("Request accepted.");
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function advance(id, status) {
    try {
      await services.status(id, status);
      setMessage("Request status updated.");
      await load();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const accepted = useMemo(() => myJobs.filter((job) => ["accepted", "on_the_way", "in_progress"].includes(job.status)).length, [myJobs]);
  const completed = useMemo(() => myJobs.filter((job) => job.status === "completed").length, [myJobs]);

  if (loading) return <p className="center">Loading mechanic workspace…</p>;

  return <>
    <div className="mechanic-heading">
      <div>
        <h1>Welcome, {profile.name || "Mechanic"}</h1>
        <p className="muted">{isAvailable ? `Available near ${profile.locationLabel || "your current location"}` : "You are currently unavailable"}</p>
      </div>
      <button className={`btn availability ${isAvailable ? "on" : "off"}`} onClick={updateAvailability}>
        {isAvailable ? "Available" : "Set available"}
      </button>
    </div>
    {message && <p className="notice">{message}</p>}
    <div className="mechanic-metrics">
      <div className="metric"><strong>{available.length}</strong><span>Available requests</span></div>
      <div className="metric"><strong>{accepted}</strong><span>Active jobs</span></div>
      <div className="metric"><strong>{completed}</strong><span>Completed jobs</span></div>
    </div>
    <div className="columns"><div className="panel">
        <h2>My active jobs</h2>
        {myJobs.filter((job) => job.status !== "completed" && job.status !== "cancelled").length === 0
          ? <p className="muted">No active jobs.</p>
          : myJobs.filter((job) => job.status !== "completed" && job.status !== "cancelled").map((job) => <JobCard key={job._id} job={job} onAdvance={advance} />)}
      </div>
    </div>
    <h2>Available assistance</h2>
    {available.length === 0 ? <div className="panel">No requests are waiting right now.</div> : available.map((request) => <article className="panel request" key={request._id}>
      <div>
        <b>{(request.issueType || "Assistance").replaceAll("_", " ")}</b>
        <p>{request.description || "No description provided."}</p>
        <small>{request.vehicle?.brand} {request.vehicle?.model} · {request.vehicle?.registrationNumber}</small>
        <br /><small>{request.customer?.name} · {request.address || "Location coordinates available"}</small>
      </div>
      <button className="btn" onClick={() => accept(request._id)}>Accept request</button>
    </article>)}
  </>;
}

function JobCard({ job, onAdvance }) {
  const next = { accepted: ["on_the_way", "On the way"], on_the_way: ["in_progress", "Start service"], in_progress: ["completed", "Complete service"] }[job.status];
  return <article className="job-row"><div><b>{job.issueType?.replaceAll("_", " ")}</b><small>Status: {job.status}</small></div>{next && <button className="btn" onClick={() => onAdvance(job._id, next[0])}>{next[1]}</button>}</article>;
}
