import { useEffect, useState } from "react";
import { MOBILE_BREAKPOINT_PX } from "../constants";

const NARROW_SCREEN_QUERY = `(max-width: ${MOBILE_BREAKPOINT_PX}px)`;

/** True while the window is at or below MOBILE_BREAKPOINT_PX wide; follows resizes and rotation. */
export function useIsNarrowScreen() {
  const [isNarrowScreen, setIsNarrowScreen] = useState(() => window.matchMedia(NARROW_SCREEN_QUERY).matches);
  useEffect(() => {
    const mediaQueryList = window.matchMedia(NARROW_SCREEN_QUERY);
    const handleChange = (changeEvent) => setIsNarrowScreen(changeEvent.matches);
    setIsNarrowScreen(mediaQueryList.matches); // in case it changed before the listener was attached
    mediaQueryList.addEventListener("change", handleChange);
    return () => mediaQueryList.removeEventListener("change", handleChange);
  }, []);
  return isNarrowScreen;
}
