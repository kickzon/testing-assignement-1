const statuses = new Set(['Want to listen', 'Listening', 'Listened', 'Dropped'])

const validators: Record<string, (value: unknown) => boolean> = {
  title: (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 100,
  subtitle: (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 100,
  category: (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 40,
  status: (value) => typeof value === 'string' && statuses.has(value),
  rating: (value) => value === null || (typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5),
  imageUrl: (value) => typeof value === 'string',
  notes: (value) => typeof value === 'string',
  tags: (value) => Array.isArray(value) && value.every((tag) => typeof tag === 'string'),
  date: (value) => value === null || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)),
}

export function invalidAlbumField(fields: unknown, { partial = false } = {}) {
  if (fields === null || typeof fields !== 'object' || Array.isArray(fields)) {
    return 'Expected an album object'
  }

  const values = fields as Record<string, unknown>

  for (const key of Object.keys(values)) {
    if (!Object.hasOwn(validators, key)) {
      return `Unknown album field: ${key}`
    }
  }

  for (const [key, isValid] of Object.entries(validators)) {
    if ((!partial || Object.hasOwn(values, key)) && !isValid(values[key])) {
      return `Invalid album field: ${key}`
    }
  }

  return null
}
