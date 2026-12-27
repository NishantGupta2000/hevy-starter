import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookieOptions, requireSetting, STATE_COOKIE } from "../../lib/settings";

const LOGIN_WINDOW_SECONDS = 600;

export function GET() {
  const state = randomBytes(24).toString("base64url");
  const authorizeUrl = new URL("https://hevy.com/oauth/authorize");
  authorizeUrl.search = new URLSearchParams({
    client_id: requireSetting("HEVY_CLIENT_ID"),
    redirect_uri: `${requireSetting("APP_URL")}/oauth/callback`,
    state,
  }).toString();

  const response = NextResponse.redirect(authorizeUrl);
  response.cookies.set(STATE_COOKIE, state, cookieOptions(LOGIN_WINDOW_SECONDS));
  return response;
}
