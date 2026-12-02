import { Suspense, lazy, useState } from "react";

import { currentProfile, loadProfiles } from "./api";
import { Login, Otp, Profiles, Signup, Welcome } from "./pages/Auth";
import { About, Home, Progress, Settings, Stickers, Treasure } from "./pages/Student";
import { go, usePath } from "./router";

// The lesson screen holds livekit-client, the largest part of the app.
// Load it only when a lesson opens, so the first page is fast on a phone.
const Lesson = lazy(() => import("./pages/Lesson").then((m) => ({ default: m.Lesson })));

const PUBLIC = new Set(["", "signup", "login", "otp", "profiles"]);

export default function App() {
  const path = usePath();
  // The parent's number, from the sign up or login form to the OTP screen
  const [phone, setPhone] = useState("");
  const [page = "", ...rest] = path;

  // Screens for a logged-in student need a current profile
  if (!PUBLIC.has(page) && !currentProfile()) {
    go(loadProfiles().length ? "profiles" : "", true);
    return null;
  }
  if (page === "" && currentProfile()) {
    go("home", true);
    return null;
  }

  switch (page) {
    case "":
      return <Welcome />;
    case "signup":
      return <Signup onCodeSent={setPhone} />;
    case "login":
      return <Login onCodeSent={setPhone} />;
    case "otp":
      return <Otp phone={phone} />;
    case "profiles":
      return <Profiles />;
    case "home":
      return <Home />;
    case "progress":
      return <Progress />;
    case "settings":
      return <Settings />;
    case "stickers":
      return <Stickers />;
    case "about":
      return <About />;
    case "treasure":
      return <Treasure />;
    case "lesson": {
      const [topicId, mode] = rest;
      if (!topicId) break;
      // key: a new topic or mode starts a fresh session
      return (
        <Suspense fallback={null}>
          <Lesson key={`${topicId}/${mode}`} topicId={topicId} mode={mode === "quiz" ? "quiz" : "lesson"} />
        </Suspense>
      );
    }
  }
  go("home", true);
  return null;
}
