-- ============================================================================
-- Migration: 20261021000001_appointment_concurrency_protection.sql
-- Description: Enforces database-level concurrency protection against appointment
--              double-booking, supporting multi-doctor scheduling, deadlock-free
--              rescheduling, Sunday closure, doctor working day schedules,
--              availability block enforcement, and dynamic clinic capacity limits.
-- Prerequisite: 20261004000001_availability_blocks.sql
-- ============================================================================

-- 1. Partial unique index for assigned doctor appointments:
-- Guarantees that a specific doctor can NEVER be double-booked at the same date and time.
-- Does not restrict different doctors from having simultaneous appointments.
-- Only 'cancelled' appointments release the slot; 'pending', 'confirmed', 'completed',
-- and 'no_show' remain on the provider's clinical schedule.
CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_unique_doctor_slot
ON public.appointments (doctor_id, appointment_date, appointment_time)
WHERE doctor_id IS NOT NULL AND status != 'cancelled';

-- 2. Concurrency-safe slot collision & clinic capacity trigger function:
-- Handles assigned, unassigned (doctor_id IS NULL), and rescheduled bookings.
-- Uses pg_advisory_xact_lock in strict ascending numerical order to prevent deadlocks.
-- Guarantees zero phantom rows or race conditions under PostgreSQL READ COMMITTED.
CREATE OR REPLACE FUNCTION public.check_appointment_slot_conflict()
RETURNS TRIGGER AS $$
DECLARE
  target_dow INTEGER;
  eligible_doctor_count INTEGER;
  existing_active_count INTEGER;
  lock_key_old INTEGER;
  lock_key_new INTEGER;
BEGIN
  -- 1. If appointment is being cancelled, coordinate locks on the vacated slot
  IF NEW.status = 'cancelled' THEN
    -- If vacating an active slot, serialize concurrent bookings until this cancellation transaction commits
    IF TG_OP = 'UPDATE' AND OLD.status != 'cancelled' THEN
      lock_key_old := hashtext(to_char(OLD.appointment_date, 'YYYY-MM-DD') || ' ' || to_char(OLD.appointment_time, 'HH24:MI'));
      PERFORM pg_advisory_xact_lock(141021, lock_key_old);
    END IF;
    RETURN NEW;
  END IF;

  -- 2. Enforce Sunday clinic closure at the database constraint level
  -- (0 represents Sunday in PostgreSQL EXTRACT(DOW FROM ...))
  target_dow := EXTRACT(DOW FROM NEW.appointment_date)::integer;
  IF target_dow = 0 THEN
    RAISE EXCEPTION 'Halo Dental is closed on Sundays. Please select a date from Monday to Saturday.'
      USING ERRCODE = '23514'; -- check_violation SQLSTATE
  END IF;

  -- 3. Acquire transaction-scoped advisory locks on target slot(s).
  -- When rescheduling across time slots from an active appointment, lock BOTH the old (vacated)
  -- and new (target) slots in strictly sorted numerical order (LEAST then GREATEST) to completely prevent deadlocks.
  -- Uses dedicated application namespace 141021 for Halo Dental appointment slots.
  IF TG_OP = 'UPDATE' AND OLD.status != 'cancelled' AND (OLD.appointment_date != NEW.appointment_date OR OLD.appointment_time != NEW.appointment_time) THEN
    lock_key_old := hashtext(to_char(OLD.appointment_date, 'YYYY-MM-DD') || ' ' || to_char(OLD.appointment_time, 'HH24:MI'));
    lock_key_new := hashtext(to_char(NEW.appointment_date, 'YYYY-MM-DD') || ' ' || to_char(NEW.appointment_time, 'HH24:MI'));

    PERFORM pg_advisory_xact_lock(141021, LEAST(lock_key_old, lock_key_new));
    IF lock_key_old != lock_key_new THEN
      PERFORM pg_advisory_xact_lock(141021, GREATEST(lock_key_old, lock_key_new));
    END IF;
  ELSE
    lock_key_new := hashtext(to_char(NEW.appointment_date, 'YYYY-MM-DD') || ' ' || to_char(NEW.appointment_time, 'HH24:MI'));
    PERFORM pg_advisory_xact_lock(141021, lock_key_new);
  END IF;

  -- 4. Check clinic-wide availability blocks (where doctor_id IS NULL)
  IF EXISTS (
    SELECT 1 FROM public.availability_blocks ab
    WHERE ab.doctor_id IS NULL
      AND (NEW.clinic_id IS NULL OR ab.clinic_id IS NULL OR ab.clinic_id = NEW.clinic_id)
      AND ab.block_date = NEW.appointment_date
      AND NEW.appointment_time >= ab.start_time
      AND NEW.appointment_time < ab.end_time
  ) THEN
    RAISE EXCEPTION 'The clinic is closed for bookings during this time period. Please select another time.'
      USING ERRCODE = '23P01'; -- exclusion_violation SQLSTATE
  END IF;

  -- 5. If this appointment is assigned to a specific doctor, validate eligibility and schedule
  IF NEW.doctor_id IS NOT NULL THEN
    -- Verify assigned doctor is active and working on this day of week
    IF NOT EXISTS (
      SELECT 1 FROM public.doctors d
      WHERE d.id = NEW.doctor_id
        AND d.is_active = true
        AND (NEW.clinic_id IS NULL OR d.clinic_id IS NULL OR d.clinic_id = NEW.clinic_id)
        AND target_dow = ANY(d.working_days)
    ) THEN
      RAISE EXCEPTION 'The assigned doctor is not scheduled to work on this day.'
        USING ERRCODE = '23P01'; -- exclusion_violation SQLSTATE
    END IF;

    -- Verify assigned doctor is not blocked by a doctor-specific availability block
    IF EXISTS (
      SELECT 1 FROM public.availability_blocks ab
      WHERE ab.doctor_id = NEW.doctor_id
        AND ab.block_date = NEW.appointment_date
        AND NEW.appointment_time >= ab.start_time
        AND NEW.appointment_time < ab.end_time
    ) THEN
      RAISE EXCEPTION 'The assigned doctor is unavailable during this time period.'
        USING ERRCODE = '23P01'; -- exclusion_violation SQLSTATE
    END IF;

    -- Ensure assigned doctor does not already have an active appointment at this date and time
    IF EXISTS (
      SELECT 1 FROM public.appointments
      WHERE doctor_id = NEW.doctor_id
        AND appointment_date = NEW.appointment_date
        AND appointment_time = NEW.appointment_time
        AND status != 'cancelled'
        AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    ) THEN
      RAISE EXCEPTION 'Assigned doctor already has an appointment at this date and time.'
        USING ERRCODE = '23505'; -- unique_violation SQLSTATE
    END IF;
  END IF;

  -- 6. Calculate total concurrent clinic capacity based on active, eligible doctors for this date/time.
  -- Uses a Common Table Expression (CTE) with FOR SHARE to safely lock matching doctor rows,
  -- which avoids the PostgreSQL error: "ERROR: SELECT FOR UPDATE/SHARE cannot be applied to a subquery in FROM".
  WITH eligible_docs AS (
    SELECT d.id
    FROM public.doctors d
    WHERE d.is_active = true
      AND (NEW.clinic_id IS NULL OR d.clinic_id IS NULL OR d.clinic_id = NEW.clinic_id)
      AND target_dow = ANY(d.working_days)
      AND NOT EXISTS (
        SELECT 1 FROM public.availability_blocks ab
        WHERE ab.doctor_id = d.id
          AND ab.block_date = NEW.appointment_date
          AND NEW.appointment_time >= ab.start_time
          AND NEW.appointment_time < ab.end_time
      )
    FOR SHARE
  )
  SELECT COUNT(*) INTO eligible_doctor_count
  FROM eligible_docs;

  -- If no doctors are eligible to work on this date, reject the booking
  IF eligible_doctor_count < 1 THEN
    RAISE EXCEPTION 'No doctors are available for appointments on this date. Please choose another date.'
      USING ERRCODE = '23P01'; -- exclusion_violation SQLSTATE
  END IF;

  -- 7. Count existing active appointments at this exact date and time (excluding this appointment if updating).
  -- Considers pending, confirmed, completed, and no_show as holding clinic capacity.
  SELECT COUNT(*) INTO existing_active_count
  FROM public.appointments
  WHERE appointment_date = NEW.appointment_date
    AND appointment_time = NEW.appointment_time
    AND status != 'cancelled'
    AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
    AND (NEW.clinic_id IS NULL OR clinic_id IS NULL OR clinic_id = NEW.clinic_id);

  -- If total active appointments reach or exceed the number of eligible doctors, reject the booking
  IF existing_active_count >= eligible_doctor_count THEN
    RAISE EXCEPTION 'This appointment slot is at maximum clinic capacity. Please choose another time.'
      USING ERRCODE = '23P01'; -- exclusion_violation SQLSTATE
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Trigger on INSERT or UPDATE (handles new bookings, rescheduling, and reinstatements)
DROP TRIGGER IF EXISTS trg_check_appointment_slot_conflict ON public.appointments;

CREATE TRIGGER trg_check_appointment_slot_conflict
BEFORE INSERT OR UPDATE OF appointment_date, appointment_time, doctor_id, status
ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.check_appointment_slot_conflict();
