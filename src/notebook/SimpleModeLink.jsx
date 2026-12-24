import { SIMPLE_MODE_LINK_TEXT } from "./constants";
import { SIMPLE_ROUTE_PATH } from "../simple/constants";
import "./simpleModeLink.css";

// "Simple mode": an underlined link above the front cover to the simple page (/simple).
//
// isVisible: false fades it out and makes it unclickable, but it keeps its space
// so the book doesn't move when the cover opens.
export function SimpleModeLink({ isVisible }) {
  return (
    <a
      className={`simple-mode-link${isVisible ? "" : " simple-mode-link-hidden"}`}
      href={SIMPLE_ROUTE_PATH}
      inert={!isVisible}
    >
      {SIMPLE_MODE_LINK_TEXT}
    </a>
  );
}
