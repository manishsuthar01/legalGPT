import { supabaseAdmin } from "@/utils/supabase/admin";

export async function guestAnalysisUsed(userId: string) {
  const { data, error } = await supabaseAdmin.from("guest_usage")
    .select("user_id").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function reserveGuestAnalysis(userId: string, contractId: string) {
  const { error } = await supabaseAdmin.from("guest_usage")
    .insert({ user_id: userId, contract_id: contractId });
  if (error?.code === "23505") return false;
  if (error) throw error;
  return true;
}

export async function releaseGuestAnalysis(userId: string, contractId: string) {
  const { error } = await supabaseAdmin.from("guest_usage")
    .delete().eq("user_id", userId).eq("contract_id", contractId);
  if (error) console.error("Guest reservation release failed", error.code);
}

export async function reserveGuestQuestion(userId: string, contractId: string) {
  const { data, error } = await supabaseAdmin.rpc("reserve_guest_question", {
    guest_id: userId,
    document_id: contractId,
  });
  if (error) throw error;
  return data === true;
}
