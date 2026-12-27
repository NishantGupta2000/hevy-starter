const $ = (id) => document.getElementById(id);

const MESSAGES = {
  setup: "The Hevy keys are missing. Add them in Vercel and redeploy.",
  expired: "That login took too long or was opened in another browser. Try again.",
  declined: "You declined access, so nothing was connected.",
  login: "Hevy did not complete the login. Try again.",
  permission: "This app does not have permission to read workouts. Turn on read-workout for it in Hevy, then connect again.",
  busy: "Hevy is receiving too many requests. Wait five minutes and refresh.",
  hevy: "Hevy did not respond properly. Refresh to try again.",
  offline: "The workouts could not be loaded. Check your connection and refresh.",
};

function notice(code) {
  $("notice").textContent = MESSAGES[code] || MESSAGES.login;
  $("notice").hidden = false;
}

function showWorkouts({ username, workouts }) {
  $("who").textContent = username ? "Signed in as " + username : "Signed in";
  if (!workouts.length) {
    const li = document.createElement("li");
    li.textContent = "No workouts yet. Log one in Hevy and refresh this page.";
    $("workouts").append(li);
  }
  for (const w of workouts) {
    const li = document.createElement("li");
    const title = document.createElement("h2");
    title.textContent = w.title || "Workout";
    const when = document.createElement("p");
    when.className = "when";
    when.textContent = new Date(w.start).toLocaleDateString(undefined, {
      weekday: "short", day: "numeric", month: "short", year: "numeric",
    });
    const list = document.createElement("ul");
    for (const x of w.exercises) {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = x.title;
      const sets = document.createElement("span");
      sets.className = "sets";
      sets.textContent = x.sets + (x.sets === 1 ? " set" : " sets");
      row.append(name, sets);
      list.append(row);
    }
    li.append(title, when, list);
    $("workouts").append(li);
  }
  $("signed-in").hidden = false;
}

async function start() {
  const error = new URLSearchParams(location.search).get("error");
  if (error) {
    notice(error);
    history.replaceState(null, "", "/");
  }
  try {
    const r = await fetch("/api/workouts", { cache: "no-store" });
    const data = await r.json();
    if (r.ok) {
      showWorkouts(data);
    } else {
      if (data.error !== "signed_out") notice(data.error);
      $("signed-out").hidden = false;
    }
  } catch {
    notice("offline");
  }
  $("loading").hidden = true;
}

$("logout").addEventListener("click", async () => {
  try {
    const r = await fetch("/api/logout", { method: "POST" });
    if (!r.ok) throw new Error();
    location.replace("/");
  } catch {
    notice("offline");
  }
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
start();
