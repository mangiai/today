import { z } from "zod";

const sharedEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

const serverEnvSchema = sharedEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_MODEL: z.string().min(1).default("gpt-4.1-mini"),
  SEARCH_API_KEY: z.string().min(1).optional(),
  SEARCH_PROVIDER: z.enum(["tavily", "serper"]).default("tavily"),
  SCHEDULER_SECRET: z.string().min(1).optional(),
  DEMO_USER_ID: z.string().min(1).default("00000000-0000-0000-0000-000000000001"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment variables: ${parsed.error.issues
        .map((issue) => issue.path.join("."))
        .join(", ")}`
    );
  }

  return parsed.data;
}

export function hasRequiredPublicEnv(): boolean {
  return sharedEnvSchema.safeParse(process.env).success;
}
