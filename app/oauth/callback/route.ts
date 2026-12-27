import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, HevyError } from "../../../lib/hevy";
import {
  ACCESS_TOKEN_COOKIE,
  cookieOptions,
  PROFILE_PICTURE_COOKIE,
  requireSetting,
  STATE_COOKIE,
  USERNAME_COOKIE,
} from "../../../lib/settings";

const fail = (reason: string) => new NextResponse(`Login failed: ${reason}`, { status: 400 });

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const expectedState = request.cookies.get(STATE_COOKIE)?.value;
  if (!expectedState || query.get("state") !== expectedState) {
    return fail("the reply did not match a login started in this browser. Start again from the home page.");
  }
  if (query.get("error") === "access_denied") return fail("access was declined on Hevy.");
  const code = query.get("code");
  if (!code) return fail("Hevy sent no login code.");

  try {
    const { accessToken, expiresIn, username, profilePicture } = await exchangeCode(code);
    const response = NextResponse.redirect(new URL("/", requireSetting("APP_URL")));
    response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, cookieOptions(expiresIn));
    response.cookies.set(USERNAME_COOKIE, username, cookieOptions(expiresIn));
    response.cookies.set(PROFILE_PICTURE_COOKIE, profilePicture, cookieOptions(expiresIn));
    response.cookies.delete(STATE_COOKIE);
    return response;
  } catch (error) {
    return fail(error instanceof HevyError ? error.message : "could not complete the login with Hevy.");
  }
}
