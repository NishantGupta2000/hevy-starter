import { NextResponse } from "next/server";
import { ACCESS_TOKEN_COOKIE, PROFILE_PICTURE_COOKIE, requireSetting, USERNAME_COOKIE } from "../../lib/settings";

export function POST() {
  const response = NextResponse.redirect(new URL("/", requireSetting("APP_URL")), 303);
  response.cookies.delete(ACCESS_TOKEN_COOKIE);
  response.cookies.delete(USERNAME_COOKIE);
  response.cookies.delete(PROFILE_PICTURE_COOKIE);
  return response;
}
