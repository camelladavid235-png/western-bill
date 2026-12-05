import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  "https://mfmijbcfuiyuowqkdvte.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_zA1hIqT2NXZoQJ47D2CTHA_o9wYrGPJ";

    export const supabase = createClient(
      SUPABASE_URL,
        SUPABASE_KEY
        );