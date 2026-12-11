/**
 * Put API field errors (`error.fields`) onto react-hook-form fields; return the message for a
 * form-level banner when no field matches.
 */
export function applyServerErrors(error, setError, knownFields) {
  let placed = false
  for (const [field, message] of Object.entries(error?.fields ?? {})) {
    if (knownFields.includes(field)) {
      setError(field, { type: 'server', message })
      placed = true
    }
  }
  return placed ? null : error?.message
}
