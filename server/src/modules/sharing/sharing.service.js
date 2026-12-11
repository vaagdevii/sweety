const AppError = require('../../utils/AppError');
const repo = require('./sharing.repository');

/**
 * Patients decide who sees their data: they share with a doctor by email and can revoke it
 * at any time. Doctors get read-only access to reports (see the doctor module).
 */
const listDoctors = (patientId) => repo.listDoctors(patientId);

async function shareWith(patientId, email) {
  const doctor = await repo.findDoctorByEmail(email);
  if (!doctor) throw AppError.notFound('We couldn’t find a doctor with that email. Check the address with your doctor.');

  const created = await repo.share(doctor.id, patientId);
  if (!created) throw AppError.conflict(`${doctor.name} can already see your reports.`, 'email');
  return { ...doctor, sharedAt: created.sharedAt };
}

async function stopSharing(patientId, doctorId) {
  if (!(await repo.unshare(doctorId, patientId))) throw AppError.notFound('This doctor doesn’t have access.');
}

module.exports = { listDoctors, shareWith, stopSharing };
