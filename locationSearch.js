export const MIN_LOCATION_QUERY_LENGTH = 2;

function clean(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

function validNumber(value, min, max) {
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : null;
}

export function locationZoom(kind, fallback) {
  const provided = Number(fallback);
  if (Number.isFinite(provided) && provided >= 4 && provided <= 19) return provided;
  const value = clean(kind).toLowerCase();
  if (/country|país/.test(value)) return 5;
  if (/state|province|província|region/.test(value)) return 8;
  if (/county|municipality|município|district/.test(value)) return 11;
  if (/city|town|village|locality|cidade|bairro|suburb/.test(value)) return 13;
  return 16;
}

export function normalizeLocationSearchResults(value, fallback = '') {
  const rows = Array.isArray(value?.results) ? value.results : Array.isArray(value) ? value : [];
  return rows.map((item, index) => {
    const latitude = validNumber(item?.latitude ?? item?.lat, -90, 90);
    const longitude = validNumber(item?.longitude ?? item?.lon ?? item?.lng, -180, 180);
    if (latitude === null || longitude === null) return null;
    const label = clean(item?.label || item?.display_name || fallback || 'Local encontrado');
    const context = clean(item?.context || [item?.municipality, item?.province, item?.country].filter(Boolean).join(' · '));
    const kind = clean(item?.kind || item?.type || 'local');
    return {
      id: clean(item?.id || `local-${index}-${latitude}-${longitude}`),
      label,
      context,
      latitude,
      longitude,
      kind,
      province: clean(item?.province),
      municipality: clean(item?.municipality),
      country: clean(item?.country || 'Angola'),
      zoom: locationZoom(kind, item?.zoom),
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
    };
  }).filter(Boolean);
}

export async function searchTerritory({api, token, query, signal, fetchImpl = globalThis.fetch}) {
  const q = clean(query);
  if (q.length < MIN_LOCATION_QUERY_LENGTH) throw new Error('Escreva pelo menos duas letras do local.');
  const response = await fetchImpl(`${String(api || '').replace(/\/$/, '')}/api/location/search?q=${encodeURIComponent(q)}&limit=12`, {
    signal,
    headers: {
      Accept: 'application/json',
      ...(token ? {Authorization: `Bearer ${token}`} : {})
    }
  });
  let data;
  try {
    data = await response.json();
  } catch (_) {
    throw new Error('O serviço de localização não respondeu corretamente.');
  }
  if (!response.ok) throw new Error(data?.error || 'Não foi possível pesquisar este local.');
  return normalizeLocationSearchResults(data, q);
}

