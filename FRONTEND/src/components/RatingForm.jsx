import { useState } from "react";
import { services } from "../services/api";

export default function RatingForm({ request, onSaved }) {
  const [rating, setRating] = useState(request.rating || 0);
  const [review, setReview] = useState(request.review || "");
  const [message, setMessage] = useState("");

  async function save() {
    if (!rating) return setMessage("Select a star rating.");
    try {
      await services.rate(request._id, { rating, review });
      setMessage("Rating saved.");
      onSaved?.();
    } catch (error) {
      setMessage(error.message);
    }
  }

  return <div className="rating-form">
    <b>{request.rating ? "Your rating" : "Rate this service"}</b>
    <div className="stars">{[1, 2, 3, 4, 5].map((star) => <button type="button" className={star <= rating ? "star active" : "star"} key={star} onClick={() => setRating(star)}>★</button>)}</div>
    {!request.rating && <><input value={review} onChange={(event) => setReview(event.target.value)} placeholder="Optional review" maxLength="500" /><button type="button" className="btn" onClick={save}>Save rating</button></>}
    {message && <small>{message}</small>}
  </div>;
}
