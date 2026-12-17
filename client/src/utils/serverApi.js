// Data fetching that runs on the SERVER (not in the visitor's browser).
// Pages that use it arrive with real numbers already in the HTML, so search
// engines see them and visitors never see a number change after loading.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";

// Re-checks the API at most once a minute; if the API is down, returns null
// and the page quietly falls back to its built-in defaults.
export async function fetchImpactServer() {
  try {
    const res = await fetch(`${API_URL}/impact`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

// Gallery photos, fetched on the server. Returns the list (it may be empty),
// or null if the API could not be reached.
export async function fetchGalleryServer() {
  try {
    const res = await fetch(`${API_URL}/gallery`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
