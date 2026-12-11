-- Patients now grant doctors access themselves; remember when each share was made.
ALTER TABLE doctor_patients ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT now();
