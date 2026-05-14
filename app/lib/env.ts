// Environment variable validation
// Best practice: Validate env vars at startup, fail fast

type RequiredEnv = "NEXT_PUBLIC_API_URL" | "NEXT_BASE_URL";

/**
 * Get environment variable with type safety
 * Throws if the variable is not set
 */
export function getEnv(key: RequiredEnv): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

/**
 * Get optional environment variable
 */
export function getOptionalEnv(key: string): string | undefined {
  return process.env[key];
}
