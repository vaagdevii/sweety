const env = require('../../config/env');
const AppError = require('../../utils/AppError');
const { todayIn, addDays } = require('../../utils/dates');
const reports = require('../reports/reports.service');
const repo = require('./doctor.repository');

const listPatients = (doctorId) => repo.listPatients(doctorId, addDays(todayIn(env.APP_TIMEZONE), -6));

/** Doctors may only read reports of patients assigned to them; anyone else looks "not found". */
async function assertAssigned(doctorId, patientId) {
  const patient = await repo.findAssignedPatient(doctorId, patientId);
  if (!patient) throw AppError.notFound('Patient not found.');
  return patient;
}

async function patientReport(doctorId, patientId, date) {
  const patient = await assertAssigned(doctorId, patientId);
  return { patient, ...(await reports.getReport(patientId, date)) };
}

async function patientTrend(doctorId, patientId, month) {
  const patient = await assertAssigned(doctorId, patientId);
  return { patient, ...(await reports.getTrend(patientId, month)) };
}

async function patientInsights(doctorId, patientId, date) {
  await assertAssigned(doctorId, patientId);
  return reports.getInsights(patientId, date);
}

module.exports = { listPatients, patientReport, patientTrend, patientInsights };
