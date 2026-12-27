"use client";

import { IndependenceNote } from "../../components/IndependenceNote";
import { PersonIcon } from "../../components/icons";
import { ProfileBio } from "../../components/ProfileBio";
import { Screen, TabHeader } from "../../components/Screen";
import { useTraining } from "../../components/TrainingProvider";
import { WeeklyVolumeChart } from "../../components/WeeklyVolumeChart";
import { WorkoutCalendar } from "../../components/WorkoutCalendar";
import { Stat } from "../../components/WorkoutStats";
import { weeklyVolumes } from "../../lib/training/weeks";

const WEEKS_SHOWN = 12;

export default function ProfileScreen() {
  const { username, profilePicture, workouts } = useTraining();
  const today = new Date();
  return (
    <Screen>
      <TabHeader title={username || "Profile"} />
      <main className="space-y-8 px-4 pb-28">
        <div>
          <div className="flex items-center gap-4">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt="Your profile picture"
                referrerPolicy="no-referrer"
                className="size-16 rounded-full bg-control object-cover"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-full bg-control text-muted">
                <PersonIcon className="size-8" />
              </span>
            )}
            <dl><Stat label="Workouts">{workouts.length}</Stat></dl>
          </div>
          <ProfileBio username={username} />
        </div>
        <WeeklyVolumeChart weeks={weeklyVolumes(workouts, today, WEEKS_SHOWN)} />
        <WorkoutCalendar workouts={workouts} today={today} />
        <form action="/logout" method="post">
          <button type="submit" className="w-full rounded-xl bg-card py-3 text-red-400">Log out</button>
        </form>
        <IndependenceNote />
      </main>
    </Screen>
  );
}
