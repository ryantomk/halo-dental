import { requireAdminSession } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import AvailabilityClient from "@/components/admin/AvailabilityClient";
import type { AppointmentRecord } from "@/components/admin/BookingDetailModal";
import type { AvailabilityBlock } from "@/lib/booking/availability";
import { getTodayIST, getOffsetDateIST } from "@/lib/utils/date";

export const metadata = {
  title: "Availability & Schedule | Halo Dental Staff Portal",
};

export const dynamic = "force-dynamic";

export default async function AdminAvailabilityPage() {
  await requireAdminSession();
  const adminClient = createAdminClient();

  const today = getTodayIST();
  const pastDateStr = getOffsetDateIST(-3, today);
  const futureDateStr = getOffsetDateIST(30, today);

  // 1. Fetch appointments around today
  const { data: rawAppointments } = await adminClient
    .from("appointments")
    .select(
      `id, reference_code, appointment_date, appointment_time, duration_minutes, status, source, patient_notes, admin_notes, created_at,
       patient:patients(id, full_name, phone, email),
       service:services(id, name_en, name_ml, category),
       doctor:doctors(id, name, specialization)`
    )
    .gte("appointment_date", pastDateStr)
    .lte("appointment_date", futureDateStr)
    .neq("status", "cancelled");

  // 2. Fetch all availability blocks
  let allBlocks: AvailabilityBlock[] = [];
  const { data: rawBlocks, error: blockErr } = await adminClient
    .from("availability_blocks" as any)
    .select("*")
    .order("block_date", { ascending: true });

  if (!blockErr && Array.isArray(rawBlocks)) {
    allBlocks = rawBlocks as unknown as AvailabilityBlock[];
  } else {
    // Fallback to site_settings store
    const { data: settingData } = await adminClient
      .from("site_settings")
      .select("value")
      .eq("key", "availability_blocks")
      .maybeSingle();

    if (settingData && Array.isArray(settingData.value)) {
      allBlocks = settingData.value as unknown as AvailabilityBlock[];
    }
  }

  // Ensure blocks are strictly sorted chronologically
  allBlocks.sort(
    (a, b) =>
      a.block_date.localeCompare(b.block_date) ||
      a.start_time.localeCompare(b.start_time)
  );

  // 3. Preload doctors
  const { data: doctors } = await adminClient
    .from("doctors")
    .select("id, name")
    .eq("is_active", true);

  return (
    <AvailabilityClient
      initialDate={today}
      appointments={(rawAppointments as unknown as AppointmentRecord[]) || []}
      allBlocks={allBlocks}
      doctors={doctors || []}
    />
  );
}
