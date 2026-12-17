// helper für watchlist (nur auktions-ids, keine weiteren daten)

// id hinzufügen, wenn sie fehlt, sonst entfernen
export function toggleId(ids: string[], id: string): string[] {
  if (ids.includes(id)) {
    return ids.filter((savedId) => savedId !== id);
  }
  return [...ids, id];
}

// mehrere ids auf einmal entfernen (auktionen, die es nicht mehr gibt)
export function removeIds(ids: string[], idsToRemove: string[]): string[] {
  return ids.filter((id) => !idsToRemove.includes(id));
}
