-- Users -----------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('patient', 'doctor');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash TEXT         NOT NULL,
  role          user_role    NOT NULL DEFAULT 'patient',
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Case-insensitive uniqueness; also the index used by login lookups.
CREATE UNIQUE INDEX users_email_lower_key ON users (lower(email));

-- Readings --------------------------------------------------------------------
-- Declaration order is the natural order of the day, so ORDER BY slot sorts correctly.
CREATE TYPE reading_slot AS ENUM ('morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner');

CREATE TABLE readings (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reading_date DATE         NOT NULL,
  slot         reading_slot NOT NULL,
  value_mgdl   SMALLINT     NOT NULL CHECK (value_mgdl BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  -- Enforces "one reading per slot per day" and, because user_id and reading_date lead,
  -- doubles as the index for every per-user date lookup, range report and paginated list.
  CONSTRAINT readings_user_date_slot_key UNIQUE (user_id, reading_date, slot)
);

-- Doctor ↔ patient assignments (bonus: doctor role) --------------------------------
CREATE TABLE doctor_patients (
  doctor_id  INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, patient_id),
  CHECK (doctor_id <> patient_id)
);
CREATE INDEX doctor_patients_patient_idx ON doctor_patients (patient_id);

-- Daily reminder log written by the BullMQ job (bonus) ------------------------------
CREATE TABLE reminder_logs (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  log_date       DATE        NOT NULL,
  readings_count SMALLINT    NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT reminder_logs_user_date_key UNIQUE (user_id, log_date)
);
