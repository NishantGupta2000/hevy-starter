# Product idea (draft)

Still being refined, and nothing here is final. All numbers in the examples are
made up.

## In one line

**Know what to expect, get credit for it, keep your streak, and look back on your
year.** A companion app for people who lift, use Hevy and have a menstrual cycle.

Other apps tell you what the average woman should do. This one learns from your
own lifts.

## The problem

- Hevy compares you with your all-time best. If your strength changes through your
  cycle, a good day can look like a bad one.
- Period trackers know your cycle but not your lifts. Hevy knows your lifts but not
  your cycle.
- Missing a week because of your period, travel or an injury can break a streak,
  and that makes it easier to stop going.

## What it is not

- Not a period tracker: no fertility, ovulation or symptom diary.
- Not a replacement for Hevy: you still log your workouts there.
- Not medical advice.

## Newer suggestions, not agreed yet

These came after the first draft, on 28 and 29 December 2026. Where they differ from the
text below, these are the newer version, but **none of them is agreed yet**.

**Rules**

- **Past period dates:** as many as the person wants to enter, ideally 6 to 12. Covering all
  of 2026 for Wrapped takes about 12 or 13. Workouts before the first date get no phase.
- **Period medal:** given for beating one earlier period session with that lift, not three.
  Many people rotate leg, chest and back days, so three could take six months or more. The
  very first one could be labelled "First period best".

**Where each feature fits on Hevy-style screens**

| Feature | Place |
|---|---|
| Today sheet | Slides up on Start Routine, for that routine's lifts |
| "Same phase" numbers | A column beside Previous in the workout table |
| Phase medals | Under the set, where Hevy shows records. A different colour for each phase |
| Phases and paused weeks | On the calendar, in soft colours |
| Cycle Wrapped | One idea and one big number per slide, like Hevy's Year in Review |

**Wrapped slides:** "Here's what showing up looked like" with period days highlighted,
"You kept beating your best" counting phase medals, and "Every. Single. Week." with a streak
that survives a planned break.

**Build order**

1. Period dates kept in the browser, phases on the calendar, phase medals on past workouts,
   and an off switch. Then ask: do the medals feel good on real workouts, or silly?
2. Cycle Wrapped 2026. It needs the phases and medals first. It comes second because the
   competition closes in January, and slides are easy for judges to understand.
3. Today sheet
4. Streak pauses

**Why Wrapped is not in the base app:** the base is kept bare on purpose, and a plain copy
of Hevy's own Year in Review would add nothing new.

## The features

### 1. Today

A sheet that slides up when you open the app, before you train. It shows your
likely phase, your focus, and what you lifted at this point in past cycles.

> **Probably luteal, day 20**
> Your focus: more reps
> Squat, last luteal phase: 40 kg x 8
> Try for 9 today. Matching 8 is a good day too.

You choose your focus once, and can change it at any time:

- **Heavier in follicular, more reps in luteal** (a popular approach)
- **Same all month**
- **Set my own**

After about three cycles, your own history starts to refine it, for example: "Your
squat reps hold up well in luteal. Your bench doesn't change." Short, sourced
Insights explain each phase in plain language.

### 2. Phase medals

Medals for beating your best **in the same phase**, alongside your all-time PRs.

- Three phases: **period**, **follicular** and **luteal**.
- The same kinds Hevy already rewards: weight, reps and set volume.
- Shown only when Hevy would not already celebrate it as an all-time best.
- At most one per lift per workout, so they stay special.
- Period medals need about three earlier period workouts with that lift.

> You lifted 20 kg in your follicular phase. In luteal you did 17.5 kg x 10, and
> your luteal best was 8 reps. That earns a luteal medal.

### 3. Flexible streaks

A weekly goal you set, with room for real life.

- **Period week:** you can choose a lighter goal, such as 2 workouts instead of 3.
- **Travel, illness or injury:** pause the streak for set dates.
- **Honest count:** "14 weeks, 2 paused".
- Later: a comeback mode, where medals count from your return after a long break.

### 4. Cycle Wrapped 2026

A year-end recap that Hevy's own version does not give you.

- "You trained on 20 period days this year."
- Your strongest phase for each main lift, or "no clear difference".
- Phase medals earned and your longest streak.

Sharing is optional, with a preview first, because it reveals health information.

## Look and feel

A web app you can add to your home screen, designed to feel like Hevy with these
features built in, so people can picture them in real life.

- **Similar:** dark theme, bottom tabs, workout cards and medals, showing your real
  Hevy workouts.
- **Our own:** name, logo, icons and artwork, with a note that it is independent.
- **Only the screens we need:** home, workout list and details, lift history, Wrapped.
- **Start workout** shows the Today sheet, then sends you to Hevy to log. Full logging
  would make this a replacement for Hevy, which their terms do not allow.

## Setup

1. Log in with Hevy, so past workouts are there from the start.
2. Enter your last 3 to 6 period start dates, and how long your period usually lasts.
3. Choose your focus and weekly goal.

One date is not enough. If the real cycle is 2 days off our guess, we would be about
12 days out after six cycles. Past medals are only given between known dates.

## Principles

- **Private by default.** Period dates stay on your device. They are never sent to
  our server, shown to other users or written back to Hevy.
- **Everything can be turned off,** including all cycle features.
- **Works without a cycle.** On hormonal birth control, or with very irregular
  cycles, phases are hidden. Streaks and the yearly recap still work.
- **Honest.** We say "probably", and we say when there is no pattern.
- **Inclusive without stereotypes.** A few colour themes, not a "girly" mode.

## What the research says

- WHOOP reports that recovery tends to be better in the early and middle follicular
  phase. That is about recovery, not how much you can lift.
  ([WHOOP](https://support.whoop.com/hc/en-us/articles/4409896164891-Menstrual-Cycle-Coaching-))
- A 2023 review found no effect of phase on strength or training results.
  ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10076834/))
- A 2024 review found small to medium effects, with the early follicular phase, which
  includes the period, the weakest. ([review](https://pubmed.ncbi.nlm.nih.gov/38251305/))
- A trial of 24 women found the same gains whichever phase they trained harder in.
  ([trial](https://pubmed.ncbi.nlm.nih.gov/42160459/))

So we can say "this is your pattern", but not "training this way works better".
These come from summaries. Read the papers before quoting them in the app.

## Limits from Hevy

- We cannot add tabs, pop-ups or medals inside Hevy. This is a separate web app.
- Hevy tells us when a workout is saved, not when it starts.
- We cannot combine data across users, so no "how you compare with other women".
- Apple Health needs a native iPhone app, so it is not in the first version.

## Hevy Labs

- Best fit: **Best Niche Solution**. Best Insight is the other option.
- Entries close 16 January 2027, 23:59 PST.
- Hevy's app review takes 5 to 7 days, so aim to apply by 6 January.

## Still to decide

- [ ] The app's name
- [ ] Are these four features the right set? Is anything missing?
- [ ] Is "Heavier in follicular, more reps in luteal" one of three choices, or the default?
- [ ] Do people see this as motivating or patronising? Ask 5 people who lift and menstruate.
- [ ] Is leaving workout logging to Hevy OK?
- [ ] Where do themes fit, if there is time?
- [ ] Can we enter more than one project, and does the entry form also start the review?
