/** Where each role lands after signing in. */
export const homeFor = (role) => (role === 'doctor' ? '/patients' : '/')
