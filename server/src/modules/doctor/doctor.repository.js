const { query } = require('../../config/db');

/** Patients assigned to a doctor, each with their latest reading and last-7-days activity. */
async function listPatients(doctorId, since) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email,
            last.date  AS "lastReadingDate",
            last.slot  AS "lastReadingSlot",
            last.value AS "lastReadingValue",
            (SELECT COUNT(*)::int FROM readings r
              WHERE r.user_id = u.id AND r.reading_date >= $2) AS "readingsLast7Days"
       FROM doctor_patients dp
       JOIN users u ON u.id = dp.patient_id
       LEFT JOIN LATERAL (
         SELECT reading_date AS date, slot, value_mgdl AS value
           FROM readings r
          WHERE r.user_id = u.id
          ORDER BY reading_date DESC, slot DESC
          LIMIT 1
       ) last ON true
      WHERE dp.doctor_id = $1
      ORDER BY u.name`,
    [doctorId, since],
  );
  return rows;
}

async function findAssignedPatient(doctorId, patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email
       FROM doctor_patients dp JOIN users u ON u.id = dp.patient_id
      WHERE dp.doctor_id = $1 AND dp.patient_id = $2`,
    [doctorId, patientId],
  );
  return rows[0] || null;
}

module.exports = { listPatients, findAssignedPatient };
