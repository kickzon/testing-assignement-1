export const ITEMS_URL = '/api/albums'

export function getItemUrl(id: string) {
  return `${ITEMS_URL}/${encodeURIComponent(id)}`
}
