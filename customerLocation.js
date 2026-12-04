export const validCoordinate = value => value !== null && value !== undefined &&
  typeof value !== 'boolean' && String(value).trim() !== '' && Number.isFinite(Number(value));

const validPoint = (latitude, longitude) => validCoordinate(latitude) && validCoordinate(longitude) &&
  Math.abs(Number(latitude)) <= 90 && Math.abs(Number(longitude)) <= 180;

export function normalizedDestination(value) {
  if (!value) return null;
  const candidates = [value, value.coordinates, value.location, value.customerLocation,
    value.deliveryLocation, value.destination, value.deliveryDetails?.location, value.deliveryDetails?.coordinates];
  const links = [];
  let shortLink = null;
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (typeof candidate === 'string') { links.push(candidate); continue; }
    const latitude = candidate.latitude ?? candidate.lat;
    const longitude = candidate.longitude ?? candidate.lng ?? candidate.lon;
    if (validPoint(latitude, longitude)) return {
      latitude: Number(latitude), longitude: Number(longitude),
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${Number(latitude)},${Number(longitude)}`,
      address: candidate.address || candidate.label || value.address || null
    };
    links.push(candidate.mapsUrl, candidate.url, candidate.locationUrl, candidate.googleMapsUrl,
      candidate.customerLocationUrl, candidate.deliveryDetails?.mapsUrl);
  }
  for (const link of links.filter(Boolean)) {
    let decoded = String(link).trim();
    // Google Maps often encodes the comma between latitude and longitude.
    try { decoded = decodeURIComponent(decoded); } catch (_) {}
    if (!/^https?:\/\//i.test(decoded)) continue;
    const match = decoded.match(/(?:[?&](?:query|q|destination|daddr)=|@)(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/i);
    if (match && validPoint(match[1], match[2])) return {
      latitude: Number(match[1]), longitude: Number(match[2]), mapsUrl: String(link)
    };
    // A shortened Maps link must be opened by Maps to resolve its destination.
    if (/^https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl|(?:www\.)?google\.[a-z.]+|maps\.google\.[a-z.]+)\//i.test(decoded)) {
      shortLink = shortLink || String(link);
    }
  }
  return shortLink ? {mapsUrl: shortLink} : null;
}

export function customerNavigationUrl(destination) {
  const point = normalizedDestination(destination);
  if (point && validPoint(point.latitude, point.longitude)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${point.latitude},${point.longitude}&travelmode=driving&dir_action=navigate`;
  }
  return point?.mapsUrl || null;
}
