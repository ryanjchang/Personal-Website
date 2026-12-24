// How the book moves and responds: the page-turn spring, sounds, pointer and
// keyboard handling, the narrow-screen switch and the cover's shadow.

// ---------------------------------------------------------------- page turning
export const SPRING_STIFFNESS = 110;
export const SPRING_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS); // critical: no overshoot past the stacks
export const MAX_FRAME_SECONDS = 0.034; // clamp so a stalled tab doesn't fling the sheets
export const REST_ANGLE_TOLERANCE_DEGREES = 0.05; // a sheet this close to its target, and slow enough, snaps to rest
export const REST_VELOCITY_TOLERANCE_DEGREES_PER_SECOND = 1;
export const MOVING_SHEET_Z_INDEX_BASE = 100; // sheets in the air stack above both piles
export const RIFFLE_DELAY_MS = 85; // between sheets when jumping several spreads
export const RIFFLE_SETTLE_MS = 500; // after the last riffled sheet starts, before hover lifts resume
export const CLOSED_BOOK_SHIFT_PERCENT = 25; // a closed book slides to sit centred
export const SHEET_TURN_DURATION_MS = 650; // roughly how long one sheet takes to land (spring settle time)
export const LIFT_SHADE_MAX_OPACITY = 0.32; // shade on a sheet standing upright

// ---------------------------------------------------------------- sounds (public/sounds/)
// Each play is a fresh copy, so sheets riffling together layer their sounds rather than restart one.
export const NOTEBOOK_SOUNDS = {
  pageFlip: { source: "/sounds/page-flip.mp3", volume: 0.6 }, // any paper sheet, either direction
  coverClose: { source: "/sounds/book-cover-close.mp3", volume: 0.8 }, // a cover turning shut
};

// ---------------------------------------------------------------- pointer
export const EDGE_CLICK_ZONE_WIDTH_PX = 26; // band along the outer page edge where hover lifts the page and a click turns it
export const EDGE_SWIPE_ZONE_WIDTH_PX = 52; // wider band along the outer page edge where a drag turns the page
export const PAPER_HOVER_LIFT_DEGREES = 16; // stiff and seen head-on, paper needs a lot to read as lifted
export const COVER_HOVER_LIFT_DEGREES = 35; // hard covers lift as one rigid board, much further
export const DRAG_START_DISTANCE_PX = 4; // less movement than this is a click
export const DRAG_VELOCITY_SAMPLE_COUNT = 6;
export const DRAG_VELOCITY_PROJECTION_SECONDS = 0.15; // how far ahead a release is projected
export const PAGE_NUMBER_INPUT_MAX_DIGITS = 3;
export const PAGE_TURN_ARROW_STROKE_WIDTH = 3; // the chevrons beside the book (in their 20 × 60 viewBox)
// ---------------------------------------------------------------- keyboard
export const PAGE_TURN_KEYS = { previous: "ArrowLeft", next: "ArrowRight" };
export const COVER_JUMP_KEYS = {
  frontCover: "ArrowUp",
  backCover: "ArrowDown",
}; // desktop only
// Anything enlarged over a page (a flip photo, an expandable photo, the Skills card): while one
// matches, keys and swipes don't turn the page under it.
export const ENLARGED_ITEM_SELECTOR =
  ".page-flip-photo-open, .page-photo-expandable-open, .page-text-box-expandable-open";

// ---------------------------------------------------------------- narrow screens
// At or below this width the notebook shows one page at a time instead of the book.
export const MOBILE_BREAKPOINT_PX = 700;
export const MOBILE_SWIPE_MIN_DISTANCE_PX = 50; // a shorter horizontal swipe doesn't turn the page

// ---------------------------------------------------------------- cover shadow
// A soft shadow under each cover board, so the book sits on the desk.
export const COVER_CONTACT_SHADOW = { offsetYPx: 3, blurPx: 10, opacity: 0.16 };
