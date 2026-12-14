import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
// Read the legacy deployment setting only on the server, including CLI scripts.
const legacySecretName = "NEXT_PUBLIC_SUPABASE_SECRET_KEY";
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY ?? process.env[legacySecretName]!;

export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey);
