import { NextResponse, type NextRequest } from "next/server";
import { getAllWorkouts, HevyError } from "../../../lib/hevy";
import { ACCESS_TOKEN_COOKIE, PROFILE_PICTURE_COOKIE, USERNAME_COOKIE } from "../../../lib/settings";
import type { Workout } from "../../../lib/training/types";

export type WorkoutsReply = { username: string; profilePicture: string; workouts: Workout[] };

const NO_STORE = { headers: { "Cache-Control": "no-store" } };
const fail = (status: number, message: string) => NextResponse.json({ message }, { status, ...NO_STORE });

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) return fail(401, "Not logged in");

  try {
    const reply: WorkoutsReply = {
      username: request.cookies.get(USERNAME_COOKIE)?.value ?? "",
      profilePicture: request.cookies.get(PROFILE_PICTURE_COOKIE)?.value ?? "",
      workouts: await getAllWorkouts(accessToken),
    };
    return NextResponse.json(reply, NO_STORE);
  } catch (error) {
    if (error instanceof HevyError && error.status === 401) return fail(401, "Login expired");
    return fail(502, error instanceof HevyError ? error.message : "Could not reach Hevy");
  }
}
