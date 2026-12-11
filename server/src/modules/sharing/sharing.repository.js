const { query } = require('../../config/db');

/** Doctors this patient has shared their reports with, newest first. */
async function listDoctors(patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email, dp.created_at AS "sharedAt"
       FROM doctor_patients dp JOIN users u ON u.id = dp.doctor_id
      WHERE dp.patient_id = $1
      ORDER BY dp.created_at DESC`,
    [patientId],
  );
  return rows;
}

async function findDoctorByEmail(email) {
  const { rows } = await query(`SELECT id, name, email FROM users WHERE lower(email) = lower($1) AND role = 'doctor'`, [email]);
  return rows[0] || null;
}

/** Returns the new link, or null if this doctor already had access. */
async function share(doctorId, patientId) {
  const { rows } = await query(
    `INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING RETURNING created_at AS "sharedAt"`,
    [doctorId, patientId],
  );
  return rows[0] || null;
}

async function unshare(doctorId, patientId) {
  const { rowCount } = await query('DELETE FROM doctor_patients WHERE doctor_id = $1 AND patient_id = $2', [doctorId, patientId]);
  return rowCount > 0;
}

module.exports = { listDoctors, findDoctorByEmail, share, unshare };
