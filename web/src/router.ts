// A small hash router: #/home, #/lesson/<topic id>/<lesson|quiz>, ...
// The hash keeps every screen on index.html, and the back button still works.

import { useEffect, useState } from "react";

export function usePath(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const [path, setPath] = useState(read);
  useEffect(() => {
    const onChange = () => setPath(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export function go(path: string, replace = false): void {
  const hash = `#/${path}`;
  if (replace) window.location.replace(hash);
  else window.location.hash = hash;
}
