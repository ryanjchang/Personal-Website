import { PAGE_TURN_ARROW_STROKE_WIDTH } from "../constants";

/** A hand-drawn chevron for the page-turn buttons. direction: "left" | "right". */
export const Chevron = ({ direction }) => (
  <svg viewBox="0 0 20 60" aria-hidden="true">
    <path
      d={direction === "left" ? "M15 4 L5 30 L15 56" : "M5 4 L15 30 L5 56"}
      fill="none"
      stroke="currentColor"
      strokeWidth={PAGE_TURN_ARROW_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
