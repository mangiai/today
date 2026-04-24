import { createBrowserClient } from "@supabase/ssr";

import { getServerEnv, hasRequiredPublicEnv } from "@/lib/env";

export function createSupabaseBrowserClient() {
  if (!hasRequiredPublicEnv()) {
    return null;
  }

  const env = getServerEnv();
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
