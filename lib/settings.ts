export function requireSetting(name: "APP_URL" | "HEVY_CLIENT_ID" | "HEVY_CLIENT_SECRET"): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing setting: ${name}`);
  return value;
}

export const STATE_COOKIE = "hevy_login_state";
export const ACCESS_TOKEN_COOKIE = "hevy_access_token";
export const USERNAME_COOKIE = "hevy_username";
export const PROFILE_PICTURE_COOKIE = "hevy_profile_picture";

export function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    // Safari drops Secure cookies on http://localhost.
    secure: requireSetting("APP_URL").startsWith("https://"),
    path: "/",
    maxAge,
  };
}
