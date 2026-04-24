import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getServerEnv, hasRequiredPublicEnv } from "@/lib/env";

export async function createSupabaseServerClient() {
  if (!hasRequiredPublicEnv()) {
    return null;
  }

  const cookieStore = await cookies();
  const env = getServerEnv();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

export async function createSupabaseAdminClient() {
  if (!hasRequiredPublicEnv()) {
    return null;
  }

  const env = getServerEnv();
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      cookies: {
        getAll() {
          return [];
        },
        setAll() {
          // service-role client is stateless
        },
      },
    }
  );
}
