// GeoJSON coordinates must be [longitude, latitude] (not latitude, longitude).
export function toGeoJSON({ latitude, longitude }) {
  return {
    type: "Point",
    coordinates: [Number(longitude), Number(latitude)]
  };
}
