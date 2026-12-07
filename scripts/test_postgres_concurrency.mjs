/**
 * Real PostgreSQL Concurrency & Deadlock Stress Test Suite
 * 
 * Usage:
 *   node scripts/test_postgres_concurrency.mjs
 *   OR
 *   TEST_DATABASE_URL="postgres://user:pass@localhost:5432/testdb" node scripts/test_postgres_concurrency.mjs
 * 
 * When TEST_DATABASE_URL is not set, this script boots an isolated, disposable
 * embedded PostgreSQL instance automatically and cleans it up upon completion.
 * DO NOT run against production databases.
 */

import pg from "pg";
import fs from "fs";
import path from "path";
import EmbeddedPostgres from "embedded-postgres";

const { Client } = pg;
const TEST_PORT = 5434;
const TEST_DB_DIR = path.resolve("./.pgdata_concurrency_test");

async function main() {
  console.log("==================================================================");
  console.log("HALO DENTAL — REAL POSTGRESQL CONCURRENCY TEST SUITE");
  console.log("==================================================================\n");

  let embeddedPg = null;
  let connectionString = process.env.TEST_DATABASE_URL;

  if (!connectionString) {
    console.log(`[Database] No TEST_DATABASE_URL specified. Launching isolated embedded PostgreSQL on port ${TEST_PORT}...`);
    if (fs.existsSync(TEST_DB_DIR)) {
      fs.rmSync(TEST_DB_DIR, { recursive: true, force: true });
    }

    embeddedPg = new EmbeddedPostgres({
      port: TEST_PORT,
      databaseDir: TEST_DB_DIR,
      user: "postgres",
      password: "password",
      initdbFlags: ["--encoding=UTF8", "--locale=C"],
    });

    await embeddedPg.initialise();
    await embeddedPg.start();
    connectionString = `postgresql://postgres:password@127.0.0.1:${TEST_PORT}/postgres`;
    console.log(`[Database] Isolated PostgreSQL online at ${connectionString}\n`);
  } else {
    console.log(`[Database] Using isolated database: ${connectionString.replace(/:[^:]+@/, ":****@")}\n`);
  }

  async function createClient() {
    const client = new Client({ connectionString });
    await client.connect();
    return client;
  }

  const adminClient = await createClient();

  try {
    // 1. Inspect PostgreSQL Version
    const { rows: vRows } = await adminClient.query("SELECT version();");
    console.log("PostgreSQL Version:", vRows[0].version);

    // 2. Setup standard Supabase environment stubs in standalone PostgreSQL
    console.log("\n[Setup 1/3] Initializing standard Supabase roles and schema stubs...");
    await adminClient.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";

      DO $$ BEGIN
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'service_role') THEN CREATE ROLE service_role NOLOGIN; END IF;
      END $$;

      CREATE SCHEMA IF NOT EXISTS auth;
      CREATE TABLE IF NOT EXISTS auth.users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE
      );
      CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID LANGUAGE sql STABLE AS $$ SELECT NULL::UUID; $$;

      CREATE SCHEMA IF NOT EXISTS storage;
      CREATE TABLE IF NOT EXISTS storage.buckets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        public BOOLEAN DEFAULT false,
        file_size_limit BIGINT,
        allowed_mime_types TEXT[]
      );
      CREATE TABLE IF NOT EXISTS storage.objects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        bucket_id TEXT REFERENCES storage.buckets(id),
        name TEXT,
        owner UUID,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now(),
        last_accessed_at TIMESTAMPTZ DEFAULT now(),
        metadata JSONB
      );
      ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
    `);
    console.log("  -> Roles ('anon', 'authenticated', 'service_role') and schemas ('auth', 'storage') ready.");

    // 3. Sequentially apply migrations in timestamp order
    console.log("\n[Setup 2/3] Applying migrations in chronological order...");
    const migrations = [
      "supabase/migrations/20260930000001_initial_schema.sql",
      "supabase/migrations/20260930000002_rls_and_policies.sql",
      "supabase/migrations/20260930000003_storage_buckets.sql",
      "supabase/migrations/20261004000001_availability_blocks.sql",
      "supabase/migrations/20261021000001_appointment_concurrency_protection.sql",
    ];

    for (const migPath of migrations) {
      const fullPath = path.resolve(migPath);
      const sql = fs.readFileSync(fullPath, "utf8");
      await adminClient.query(sql);
      console.log(`  -> Applied ${path.basename(migPath)} successfully.`);
    }

    // 4. Catalog Verification
    console.log("\n[Setup 3/3] Inspecting PostgreSQL catalog...");
    const { rows: tableRows } = await adminClient.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name IN ('appointments', 'availability_blocks', 'doctors', 'clinics', 'services', 'patients');
    `);
    console.log("  -> Tables present:", tableRows.map(r => r.table_name).sort().join(", "));

    const { rows: idxRows } = await adminClient.query(`
      SELECT indexname, indexdef FROM pg_indexes 
      WHERE tablename = 'appointments' AND indexname = 'idx_appointments_unique_doctor_slot';
    `);
    if (idxRows.length === 0) throw new Error("Catalog verification failed: idx_appointments_unique_doctor_slot missing");
    console.log("  -> Partial unique index present:", idxRows[0].indexname);
    console.log("     Def:", idxRows[0].indexdef);

    const { rows: funcRows } = await adminClient.query(`
      SELECT proname, prorettype::regtype::text AS return_type FROM pg_proc 
      WHERE proname = 'check_appointment_slot_conflict';
    `);
    if (funcRows.length === 0) throw new Error("Catalog verification failed: check_appointment_slot_conflict function missing");
    console.log("  -> Function present:", funcRows[0].proname, `(returns ${funcRows[0].return_type})`);

    const { rows: trgRows } = await adminClient.query(`
      SELECT tgname, tgenabled FROM pg_trigger 
      WHERE tgname = 'trg_check_appointment_slot_conflict';
    `);
    if (trgRows.length === 0) throw new Error("Catalog verification failed: trg_check_appointment_slot_conflict trigger missing");
    console.log("  -> Trigger present & enabled:", trgRows[0].tgname, `(tgenabled = '${trgRows[0].tgenabled}')`);

    // Clean test data and insert baseline fixtures
    await adminClient.query("DELETE FROM public.appointments;");
    await adminClient.query("DELETE FROM public.availability_blocks;");
    await adminClient.query("DELETE FROM public.doctors;");
    await adminClient.query("DELETE FROM public.clinics;");
    await adminClient.query("DELETE FROM public.patients;");
    await adminClient.query("DELETE FROM public.services;");

    const clinicId = "11111111-1111-1111-1111-111111111111";
    const doctor1Id = "22222222-2222-2222-2222-222222222221"; // Works Mon-Sat (1,2,3,4,5,6)
    const doctor2Id = "22222222-2222-2222-2222-222222222222"; // Works Mon-Wed (1,2,3)
    const serviceId = "33333333-3333-3333-3333-333333333333";
    const patient1Id = "44444444-4444-4444-4444-444444444441";
    const patient2Id = "44444444-4444-4444-4444-444444444442";
    const patient3Id = "44444444-4444-4444-4444-444444444443";

    await adminClient.query(`
      INSERT INTO public.clinics (id, name, slug, phone, whatsapp, email, address_line1, postal_code)
      VALUES ('${clinicId}', 'Halo Dental Test', 'halo-test', '9846012345', '9846012345', 'test@halodental.com', 'Main St', '679322');
    `);

    await adminClient.query(`
      INSERT INTO public.doctors (id, clinic_id, name, slug, qualifications, specialization, working_days, is_active)
      VALUES 
        ('${doctor1Id}', '${clinicId}', 'Dr. FullTime', 'dr-fulltime', 'BDS', 'Dentist', '{1,2,3,4,5,6}', true),
        ('${doctor2Id}', '${clinicId}', 'Dr. PartTime', 'dr-parttime', 'MDS', 'Orthodontist', '{1,2,3}', true);
    `);

    await adminClient.query(`
      INSERT INTO public.services (id, slug, name_en, name_ml, category)
      VALUES ('${serviceId}', 'consultation', 'Consultation', 'Consultation ML', 'general');
    `);

    await adminClient.query(`
      INSERT INTO public.patients (id, full_name, phone)
      VALUES 
        ('${patient1Id}', 'Patient One', '9846000001'),
        ('${patient2Id}', 'Patient Two', '9846000002'),
        ('${patient3Id}', 'Patient Three', '9846000003');
    `);

    console.log("  -> Baseline fixtures ready: 1 clinic, 2 doctors (1 full-time, 1 part-time), 3 patients.");

    // ==========================================================================
    // TEST 1: Two simultaneous requests booking same slot when capacity = 1
    // ==========================================================================
    // Thursday: 2026-11-12 (DOW = 4). Dr. PartTime does not work on Thursday. Capacity = 1.
    console.log("\n--- TEST 1: Concurrent Booking of Same Slot (Capacity = 1) ---");
    const thursDate = "2026-11-12";
    const slotTime = "10:00";

    const c1 = await createClient();
    const c2 = await createClient();

    let startT1;
    const barrier1 = new Promise((resolve) => { startT1 = resolve; });

    const task1 = async () => {
      await barrier1;
      try {
        await c1.query("BEGIN;");
        await c1.query(`
          INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
          VALUES ('TEST-T1-A', '${patient1Id}', '${serviceId}', '${clinicId}', '${thursDate}', '${slotTime}', 'pending');
        `);
        await c1.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c1.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    const task2 = async () => {
      await barrier1;
      try {
        await c2.query("BEGIN;");
        await c2.query(`
          INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
          VALUES ('TEST-T1-B', '${patient2Id}', '${serviceId}', '${clinicId}', '${thursDate}', '${slotTime}', 'pending');
        `);
        await c2.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c2.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    startT1();
    const [res1, res2] = await Promise.all([task1(), task2()]);

    console.log("Client 1 outcome:", res1);
    console.log("Client 2 outcome:", res2);

    const { rows: t1Rows } = await adminClient.query(`
      SELECT reference_code, status FROM appointments
      WHERE appointment_date = '${thursDate}' AND appointment_time = '${slotTime}' AND status != 'cancelled';
    `);
    console.log(`Active appointments committed at ${thursDate} ${slotTime}:`, t1Rows.length);
    const t1Passed = t1Rows.length === 1 && (res1.success !== res2.success) && (res1.code === "23P01" || res2.code === "23P01");
    console.log("TEST 1 RESULT:", t1Passed ? "PASSED (1 committed, 1 rejected with 23P01)" : "FAILED");
    if (!t1Passed) throw new Error("TEST 1 failed!");

    await c1.end();
    await c2.end();

    // ==========================================================================
    // TEST 2: Two concurrent bookings when clinic capacity = 2
    // ==========================================================================
    // Tuesday: 2026-11-10 (DOW = 2). Both Dr. FullTime and Dr. PartTime work. Capacity = 2.
    console.log("\n--- TEST 2: Concurrent Bookings When Capacity = 2 ---");
    const tuesDate = "2026-11-10";
    const tuesTime = "11:00";

    const cT2_1 = await createClient();
    const cT2_2 = await createClient();

    let startT2;
    const barrier2 = new Promise((resolve) => { startT2 = resolve; });

    const taskT2_1 = async () => {
      await barrier2;
      try {
        await cT2_1.query("BEGIN;");
        await cT2_1.query(`
          INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
          VALUES ('TEST-T2-A', '${patient1Id}', '${serviceId}', '${clinicId}', '${tuesDate}', '${tuesTime}', 'pending');
        `);
        await cT2_1.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cT2_1.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    const taskT2_2 = async () => {
      await barrier2;
      try {
        await cT2_2.query("BEGIN;");
        await cT2_2.query(`
          INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
          VALUES ('TEST-T2-B', '${patient2Id}', '${serviceId}', '${clinicId}', '${tuesDate}', '${tuesTime}', 'pending');
        `);
        await cT2_2.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cT2_2.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    startT2();
    const [resT2_1, resT2_2] = await Promise.all([taskT2_1(), taskT2_2()]);
    console.log("Client 1 outcome:", resT2_1);
    console.log("Client 2 outcome:", resT2_2);

    const { rows: t2Rows } = await adminClient.query(`
      SELECT reference_code, status FROM appointments
      WHERE appointment_date = '${tuesDate}' AND appointment_time = '${tuesTime}' AND status != 'cancelled';
    `);
    console.log(`Active appointments committed at ${tuesDate} ${tuesTime}:`, t2Rows.length);
    const t2Passed = t2Rows.length === 2 && resT2_1.success && resT2_2.success;
    console.log("TEST 2 RESULT:", t2Passed ? "PASSED (both committed)" : "FAILED");
    if (!t2Passed) throw new Error("TEST 2 failed!");

    await cT2_1.end();
    await cT2_2.end();

    // ==========================================================================
    // TEST 3: Cancellation vs Concurrent New Booking
    // ==========================================================================
    console.log("\n--- TEST 3: Cancellation vs Concurrent New Booking ---");
    const cancelDate = "2026-11-12"; // Thursday (Capacity = 1)
    const cancelTime = "14:00";
    const apptToCancelId = "55555555-5555-5555-5555-555555555550";

    await adminClient.query(`
      INSERT INTO appointments (id, reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
      VALUES ('${apptToCancelId}', 'TEST-CANCEL-ME', '${patient1Id}', '${serviceId}', '${clinicId}', '${cancelDate}', '${cancelTime}', 'confirmed');
    `);

    const cCancel = await createClient();
    const cBook = await createClient();

    let startT3;
    const barrier3 = new Promise((resolve) => { startT3 = resolve; });

    // Client 1 cancels the appointment
    const cancelTask = async () => {
      await barrier3;
      try {
        await cCancel.query("BEGIN;");
        await cCancel.query(`
          UPDATE appointments SET status = 'cancelled' WHERE id = '${apptToCancelId}';
        `);
        // Hold transaction for 40ms so concurrent booking competes for lock
        await new Promise((r) => setTimeout(r, 40));
        await cCancel.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cCancel.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    // Client 2 books the newly vacated slot
    const bookTask = async () => {
      await barrier3;
      // Slight delay to ensure cancellation transaction has begun and acquired lock
      await new Promise((r) => setTimeout(r, 10));
      try {
        await cBook.query("BEGIN;");
        await cBook.query(`
          INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
          VALUES ('TEST-VACATED-BOOK', '${patient2Id}', '${serviceId}', '${clinicId}', '${cancelDate}', '${cancelTime}', 'pending');
        `);
        await cBook.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cBook.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    startT3();
    const [cancelRes, bookRes] = await Promise.all([cancelTask(), bookTask()]);
    console.log("Cancel outcome:", cancelRes);
    console.log("Book outcome (should succeed without false rejection):", bookRes);

    const { rows: t3Rows } = await adminClient.query(`
      SELECT reference_code, status FROM appointments
      WHERE appointment_date = '${cancelDate}' AND appointment_time = '${cancelTime}' AND status != 'cancelled';
    `);
    console.log(`Active appointment in slot:`, t3Rows.map(r => r.reference_code));
    const t3Passed = cancelRes.success && bookRes.success && t3Rows.length === 1 && t3Rows[0].reference_code === 'TEST-VACATED-BOOK';
    console.log("TEST 3 RESULT:", t3Passed ? "PASSED (cancellation committed, new booking committed without false rejection)" : "FAILED");
    if (!t3Passed) throw new Error("TEST 3 failed!");

    await cCancel.end();
    await cBook.end();

    // ==========================================================================
    // TEST 4A: Normal Reschedule into an Empty Available Slot
    // ==========================================================================
    console.log("\n--- TEST 4A: Normal Reschedule into an Empty Available Slot ---");
    const appt4AId = "55555555-5555-5555-5555-555555555551";
    await adminClient.query(`
      INSERT INTO appointments (id, reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
      VALUES ('${appt4AId}', 'TEST-RESCHED-NORM', '${patient1Id}', '${serviceId}', '${clinicId}', '2026-11-13', '09:00', 'confirmed');
    `);

    const c4A = await createClient();
    try {
      await c4A.query("BEGIN;");
      await c4A.query(`
        UPDATE appointments 
        SET appointment_date = '2026-11-13', appointment_time = '16:00'
        WHERE id = '${appt4AId}';
      `);
      await c4A.query("COMMIT;");
      console.log("Normal reschedule outcome: { success: true }");
    } catch (err) {
      await c4A.query("ROLLBACK;");
      console.error("Normal reschedule failed:", err);
      throw err;
    } finally {
      await c4A.end();
    }

    const { rows: t4AOldRows } = await adminClient.query(`
      SELECT reference_code FROM appointments WHERE appointment_date = '2026-11-13' AND appointment_time = '09:00' AND status != 'cancelled';
    `);
    const { rows: t4ANewRows } = await adminClient.query(`
      SELECT reference_code, appointment_date, appointment_time, status FROM appointments WHERE id = '${appt4AId}';
    `);

    const t4APassed = t4AOldRows.length === 0 && t4ANewRows.length === 1 && t4ANewRows[0].appointment_time === '16:00:00';
    console.log(`Active appointments in old slot (09:00): ${t4AOldRows.length} (Expected: 0)`);
    console.log(`Appointment location in new slot: ${t4ANewRows[0]?.appointment_date.toISOString().slice(0, 10)} ${t4ANewRows[0]?.appointment_time}`);
    console.log("TEST 4A RESULT:", t4APassed ? "PASSED (Appointment moved cleanly into empty slot)" : "FAILED");
    if (!t4APassed) throw new Error("TEST 4A failed!");

    // Clean up 4A
    await adminClient.query(`DELETE FROM appointments WHERE id = '${appt4AId}';`);

    // ==========================================================================
    // TEST 4B: Concurrent Reschedules Competing for the SAME Destination Slot (Capacity = 1)
    // ==========================================================================
    console.log("\n--- TEST 4B: Concurrent Reschedules Competing for SAME Destination Slot (Capacity = 1) ---");
    const appt4B1Id = "55555555-5555-5555-5555-555555555561";
    const appt4B2Id = "55555555-5555-5555-5555-555555555562";
    const friCompeteSlot = { date: "2026-11-13", time: "15:00" }; // Friday: Capacity = 1

    await adminClient.query(`
      INSERT INTO appointments (id, reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
      VALUES 
        ('${appt4B1Id}', 'TEST-COMPETE-1', '${patient1Id}', '${serviceId}', '${clinicId}', '2026-11-13', '09:00', 'confirmed'),
        ('${appt4B2Id}', 'TEST-COMPETE-2', '${patient2Id}', '${serviceId}', '${clinicId}', '2026-11-13', '10:00', 'confirmed');
    `);

    const c4B1 = await createClient();
    const c4B2 = await createClient();

    let start4B;
    const barrier4B = new Promise((resolve) => { start4B = resolve; });

    const move4B1 = async () => {
      await barrier4B;
      try {
        await c4B1.query("BEGIN;");
        await c4B1.query(`
          UPDATE appointments 
          SET appointment_date = '${friCompeteSlot.date}', appointment_time = '${friCompeteSlot.time}'
          WHERE id = '${appt4B1Id}';
        `);
        await c4B1.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c4B1.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    const move4B2 = async () => {
      await barrier4B;
      try {
        await c4B2.query("BEGIN;");
        await c4B2.query(`
          UPDATE appointments 
          SET appointment_date = '${friCompeteSlot.date}', appointment_time = '${friCompeteSlot.time}'
          WHERE id = '${appt4B2Id}';
        `);
        await c4B2.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c4B2.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    start4B();
    const [res4B1, res4B2] = await Promise.all([move4B1(), move4B2()]);
    console.log("Client 1 outcome:", res4B1);
    console.log("Client 2 outcome:", res4B2);

    const { rows: t4BRows } = await adminClient.query(`
      SELECT reference_code, appointment_time FROM appointments
      WHERE appointment_date = '${friCompeteSlot.date}' AND appointment_time = '${friCompeteSlot.time}' AND status != 'cancelled';
    `);
    console.log(`Active appointments committed in destination slot (${friCompeteSlot.time}):`, t4BRows.map(r => r.reference_code));

    // Exactly 1 must have succeeded, 1 rejected with 23P01
    const t4BPassed = t4BRows.length === 1 && (res4B1.success !== res4B2.success) && (res4B1.code === "23P01" || res4B2.code === "23P01");
    console.log("TEST 4B RESULT:", t4BPassed ? "PASSED (1 moved successfully, 1 rejected with 23P01, 0 overbooking)" : "FAILED");
    if (!t4BPassed) throw new Error("TEST 4B failed!");

    await c4B1.end();
    await c4B2.end();
    await adminClient.query(`DELETE FROM appointments WHERE id IN ('${appt4B1Id}', '${appt4B2Id}');`);

    // ==========================================================================
    // TEST 4C: Concurrent Reschedules into Destination Slot when Capacity = 2
    // ==========================================================================
    console.log("\n--- TEST 4C: Concurrent Reschedules into Destination Slot when Capacity = 2 ---");
    const appt4C1Id = "55555555-5555-5555-5555-555555555571";
    const appt4C2Id = "55555555-5555-5555-5555-555555555572";
    const tuesDestSlot = { date: "2026-11-10", time: "14:00" }; // Tuesday: Capacity = 2

    await adminClient.query(`
      INSERT INTO appointments (id, reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
      VALUES 
        ('${appt4C1Id}', 'TEST-CAP2-A', '${patient1Id}', '${serviceId}', '${clinicId}', '2026-11-10', '09:00', 'confirmed'),
        ('${appt4C2Id}', 'TEST-CAP2-B', '${patient2Id}', '${serviceId}', '${clinicId}', '2026-11-10', '10:00', 'confirmed');
    `);

    const c4C1 = await createClient();
    const c4C2 = await createClient();

    let start4C;
    const barrier4C = new Promise((resolve) => { start4C = resolve; });

    const move4C1 = async () => {
      await barrier4C;
      try {
        await c4C1.query("BEGIN;");
        await c4C1.query(`
          UPDATE appointments 
          SET appointment_date = '${tuesDestSlot.date}', appointment_time = '${tuesDestSlot.time}'
          WHERE id = '${appt4C1Id}';
        `);
        await c4C1.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c4C1.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    const move4C2 = async () => {
      await barrier4C;
      try {
        await c4C2.query("BEGIN;");
        await c4C2.query(`
          UPDATE appointments 
          SET appointment_date = '${tuesDestSlot.date}', appointment_time = '${tuesDestSlot.time}'
          WHERE id = '${appt4C2Id}';
        `);
        await c4C2.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await c4C2.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    start4C();
    const [res4C1, res4C2] = await Promise.all([move4C1(), move4C2()]);
    console.log("Client 1 outcome:", res4C1);
    console.log("Client 2 outcome:", res4C2);

    const { rows: t4CRows } = await adminClient.query(`
      SELECT reference_code FROM appointments
      WHERE appointment_date = '${tuesDestSlot.date}' AND appointment_time = '${tuesDestSlot.time}' AND status != 'cancelled';
    `);
    console.log(`Active appointments committed in destination slot (${tuesDestSlot.time}):`, t4CRows.length);
    const t4CPassed = t4CRows.length === 2 && res4C1.success && res4C2.success;
    console.log("TEST 4C RESULT:", t4CPassed ? "PASSED (Both appointments successfully rescheduled into capacity=2 slot)" : "FAILED");
    if (!t4CPassed) throw new Error("TEST 4C failed!");

    await c4C1.end();
    await c4C2.end();
    await adminClient.query(`DELETE FROM appointments WHERE id IN ('${appt4C1Id}', '${appt4C2Id}');`);

    // ==========================================================================
    // TEST 4D: Reverse-Swap Deadlock & Capacity Verification
    // ==========================================================================
    console.log("\n--- TEST 4D: Reverse-Swap Reschedule Analysis (Deadlock & Capacity Checks) ---");
    // Scenario 4D-1: Capacity = 1. Both slots are full. Cross-reschedules must be rejected
    // to prevent overbooking, but must NOT cause a deadlock (40P01).
    const slotA = { date: "2026-11-13", time: "11:00" };
    const slotB = { date: "2026-11-13", time: "14:00" };

    const apptAId = "55555555-5555-5555-5555-555555555551";
    const apptBId = "55555555-5555-5555-5555-555555555552";

    await adminClient.query(`
      INSERT INTO appointments (id, reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
      VALUES 
        ('${apptAId}', 'TEST-SWAP-A', '${patient1Id}', '${serviceId}', '${clinicId}', '${slotA.date}', '${slotA.time}', 'confirmed'),
        ('${apptBId}', 'TEST-SWAP-B', '${patient2Id}', '${serviceId}', '${clinicId}', '${slotB.date}', '${slotB.time}', 'confirmed');
    `);

    const cSwap1 = await createClient();
    const cSwap2 = await createClient();

    let startSwap;
    const swapBarrier = new Promise((resolve) => { startSwap = resolve; });

    const moveAtoB = async () => {
      await swapBarrier;
      try {
        await cSwap1.query("BEGIN;");
        await cSwap1.query(`
          UPDATE appointments 
          SET appointment_date = '${slotB.date}', appointment_time = '${slotB.time}'
          WHERE id = '${apptAId}';
        `);
        await cSwap1.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cSwap1.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    const moveBtoA = async () => {
      await swapBarrier;
      try {
        await cSwap2.query("BEGIN;");
        await cSwap2.query(`
          UPDATE appointments 
          SET appointment_date = '${slotA.date}', appointment_time = '${slotA.time}'
          WHERE id = '${apptBId}';
        `);
        await cSwap2.query("COMMIT;");
        return { success: true };
      } catch (err) {
        await cSwap2.query("ROLLBACK;");
        return { success: false, code: err.code, message: err.message };
      }
    };

    startSwap();
    const [swapRes1, swapRes2] = await Promise.all([moveAtoB(), moveBtoA()]);
    console.log("Move A->B outcome:", swapRes1);
    console.log("Move B->A outcome:", swapRes2);
    const hasDeadlock = swapRes1.code === "40P01" || swapRes2.code === "40P01";
    console.log("Deadlock detected (code 40P01):", hasDeadlock);

    // Both were rejected with 23P01 because both slots were at full capacity.
    // Verify that the database rows were preserved in their original state.
    const { rows: verifyA } = await adminClient.query(`SELECT appointment_time FROM appointments WHERE id = '${apptAId}';`);
    const { rows: verifyB } = await adminClient.query(`SELECT appointment_time FROM appointments WHERE id = '${apptBId}';`);
    const dataPreserved = verifyA[0]?.appointment_time === '11:00:00' && verifyB[0]?.appointment_time === '14:00:00';
    console.log("Original appointment data intact:", dataPreserved);

    const t4DPassed = !hasDeadlock && swapRes1.code === "23P01" && swapRes2.code === "23P01" && dataPreserved;
    console.log("TEST 4D RESULT:", t4DPassed ? "PASSED (Zero deadlocks; both rejected with 23P01 to prevent double-booking; data intact)" : "FAILED");
    if (!t4DPassed) throw new Error("TEST 4D failed!");

    await cSwap1.end();
    await cSwap2.end();
    await adminClient.query(`DELETE FROM appointments WHERE id IN ('${apptAId}', '${apptBId}');`);

    // ==========================================================================
    // TEST 5: Sunday Clinic Closure Constraint
    // ==========================================================================
    console.log("\n--- TEST 5: Sunday Booking Rejection Check ---");
    let sundayPassed = false;
    try {
      await adminClient.query(`
        INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, appointment_date, appointment_time, status)
        VALUES ('SUNDAY-FAIL', '${patient1Id}', '${serviceId}', '${clinicId}', '2026-11-15', '10:00', 'pending');
      `);
    } catch (err) {
      console.log("Sunday rejection code:", err.code, "(Expected: 23514)");
      if (err.code === "23514") {
        sundayPassed = true;
      }
    }
    console.log("TEST 5 RESULT:", sundayPassed ? "PASSED (23514 check_violation)" : "FAILED");
    if (!sundayPassed) throw new Error("TEST 5 failed!");

    // ==========================================================================
    // TEST 6: Doctor Working Day & Availability Block Enforcement
    // ==========================================================================
    console.log("\n--- TEST 6: Doctor Working Day & Availability Block Enforcement ---");
    // Dr. PartTime does not work on Thursday (2026-11-12)
    let partTimeThursdayRejected = false;
    try {
      await adminClient.query(`
        INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, doctor_id, appointment_date, appointment_time, status)
        VALUES ('OFF-DAY-FAIL', '${patient1Id}', '${serviceId}', '${clinicId}', '${doctor2Id}', '${thursDate}', '10:00', 'pending');
      `);
    } catch (err) {
      console.log("Off-day assigned doctor rejection code:", err.code, "(Expected: 23P01)");
      if (err.code === "23P01") partTimeThursdayRejected = true;
    }

    // Availability block test: block Dr. FullTime on Friday 11:00-12:00
    const friDate = "2026-11-13";
    await adminClient.query(`
      INSERT INTO public.availability_blocks (clinic_id, doctor_id, block_date, start_time, end_time, reason)
      VALUES ('${clinicId}', '${doctor1Id}', '${friDate}', '11:00', '12:00', 'Surgery');
    `);

    let doctorBlockRejected = false;
    try {
      await adminClient.query(`
        INSERT INTO appointments (reference_code, patient_id, service_id, clinic_id, doctor_id, appointment_date, appointment_time, status)
        VALUES ('BLOCKED-DOC-FAIL', '${patient1Id}', '${serviceId}', '${clinicId}', '${doctor1Id}', '${friDate}', '11:00', 'pending');
      `);
    } catch (err) {
      console.log("Doctor availability block rejection code:", err.code, "(Expected: 23P01)");
      if (err.code === "23P01") doctorBlockRejected = true;
    }

    const t6Passed = partTimeThursdayRejected && doctorBlockRejected;
    console.log("TEST 6 RESULT:", t6Passed ? "PASSED (Schedule & block enforcement active)" : "FAILED");
    if (!t6Passed) throw new Error("TEST 6 failed!");

    console.log("\n==================================================================");
    console.log("ALL REAL POSTGRESQL CONCURRENCY TESTS COMPLETED SUCCESSFULLY!");
    console.log("==================================================================");
  } finally {
    await adminClient.end();
    if (embeddedPg) {
      console.log("\n[Cleanup] Stopping isolated PostgreSQL instance and removing temp directory...");
      await embeddedPg.stop();
      if (fs.existsSync(TEST_DB_DIR)) {
        fs.rmSync(TEST_DB_DIR, { recursive: true, force: true });
      }
      console.log("[Cleanup] Isolated PostgreSQL instance stopped and storage cleaned.");
    }
  }
  process.exit(0);
}

main().catch((err) => {
  console.error("Test harness execution failed:", err);
  process.exit(1);
});
