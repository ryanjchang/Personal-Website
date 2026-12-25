import { useCallback, useEffect, useRef, useState } from "react";
import { PageDom } from "./pages/PageDom";
import { ContactLetter, ContactLetterContext } from "./contactLetter/ContactLetter";
import { Chevron } from "./shared/Chevron";
import { MobileNotebook } from "./mobile/MobileNotebook";
import { useIsNarrowScreen } from "./mobile/useIsNarrowScreen";
import { playNotebookSound, preloadNotebookSounds } from "./shared/notebookSounds";
import { SectionMenu } from "./shared/SectionMenu";
import { pages, SECTIONS, PAGE_COUNT, leftPageIndexForPageNumber, pageNumberForLeftPageIndex, sectionIdForPageIndex } from "./pages/notebookPages";
import {
  SPRING_STIFFNESS,
  SPRING_DAMPING,
  MAX_FRAME_SECONDS,
  REST_ANGLE_TOLERANCE_DEGREES,
  REST_VELOCITY_TOLERANCE_DEGREES_PER_SECOND,
  MOVING_SHEET_Z_INDEX_BASE,
  LIFT_SHADE_MAX_OPACITY,
  RIFFLE_DELAY_MS,
  RIFFLE_SETTLE_MS,
  SHEET_TURN_DURATION_MS,
  CLOSED_BOOK_SHIFT_PERCENT,
  EDGE_CLICK_ZONE_WIDTH_PX,
  EDGE_SWIPE_ZONE_WIDTH_PX,
  PAPER_HOVER_LIFT_DEGREES,
  COVER_HOVER_LIFT_DEGREES,
  DRAG_START_DISTANCE_PX,
  DRAG_VELOCITY_SAMPLE_COUNT,
  DRAG_VELOCITY_PROJECTION_SECONDS,
  PAGE_NUMBER_INPUT_MAX_DIGITS,
  PAGE_TURN_HINT_TEXT,
  PAGE_TURN_KEYS,
  COVER_JUMP_KEYS,
  ENLARGED_ITEM_SELECTOR,
  PAGE_WIDTH_UNITS,
  NOTEBOOK_CSS_VARIABLES,
  SIMPLE_MODE_LINK_TEXT,
} from "./constants";
import { SIMPLE_ROUTE_PATH } from "../simple/constants";
import "./styles/fonts.css";
import "./pages/page.css";
import "./styles/notebook.css";

// The notebook: a CSS 3D "stiff hinge" book. Each sheet is one 3D element with a
// front face (a right-hand page) and a back face (the left-hand page once
// turned), rotated around the spine. Nothing is clipped, so anything that hangs
// off a sheet (tabs, a paper clip) simply turns with it.
//
// The cover boards are larger than the paper (COVER_OVERHANG_UNITS), so a closed
// book shows only its cover and an open one shows a thin board border; the paper
// draws no stack edges, so both open sides are always the same height.
//
// Performance: the animation loop only runs while a sheet is moving and writes
// only the sheets that moved.

const SHEET_COUNT = pages.length / 2;
const OPEN_ANGLE_DEGREES = 180;
const HALF_OPEN_ANGLE_DEGREES = OPEN_ANGLE_DEGREES / 2;

const isCoverSheet = (sheetIndex) => sheetIndex === 0 || sheetIndex === SHEET_COUNT - 1;

/** The sound for a sheet setting off toward restingAngle: paper flips, a cover thuds shut, a cover opening is silent. */
const playSheetTurnSound = (sheetIndex, restingAngle) => {
  if (!isCoverSheet(sheetIndex)) {
    playNotebookSound("pageFlip");
    return;
  }
  const isFrontCoverClosing = sheetIndex === 0 && restingAngle === 0;
  const isBackCoverClosing = sheetIndex === SHEET_COUNT - 1 && restingAngle === OPEN_ANGLE_DEGREES;
  if (isFrontCoverClosing || isBackCoverClosing) playNotebookSound("coverClose");
};

// A section's tab rides on the back of the sheet you turn to reach that section.
const tabsBySheetIndex = {};
SECTIONS.forEach((section, tabSlot) => {
  (tabsBySheetIndex[(section.leftPageIndex - 1) / 2] ||= []).push({ ...section, tabSlot });
});

// A closed book slides over so it sits centred; an open one doesn't.
const closedShiftPercent = (closedSide) =>
  closedSide === "front" ? -CLOSED_BOOK_SHIFT_PERCENT : closedSide === "back" ? CLOSED_BOOK_SHIFT_PERCENT : 0;

const leftPageIndexForTurnedCount = (turnedSheetCount) => (turnedSheetCount === 0 ? 0 : 2 * turnedSheetCount - 1);
const turnedCountForLeftPageIndex = (leftPageIndex) => (leftPageIndex === 0 ? 0 : Math.ceil(leftPageIndex / 2));
/** How many sheets are turned to show any page: its spread's left page decides (the front cover: none). */
const turnedCountForPageIndex = (pageIndex) =>
  pageIndex === 0 ? 0 : turnedCountForLeftPageIndex(pageIndex % 2 === 1 ? pageIndex : pageIndex - 1);

/**
 * A section tab is like a sticky stuck to the back of its sheet, poking out past
 * the outer edge. On the back face (the left page it's stuck to) it sits on top
 * of the page edge; on the front face it's rendered before the page, so the
 * tucked part hides under the page and only the part sticking out shows.
 */
/**
 * The connectors that stick up over the top of the other side's page (its
 * topOverhangs), seen from this side: mirrored, and drawn before this face's
 * page so the paper hides everything but the part above the top edge.
 */
function MirroredOverhangs({ overhangs }) {
  return overhangs.map((overhang, overhangIndex) => (
    <img
      key={overhangIndex}
      className="notebook-mirrored-overhang"
      style={{
        "--overhang-x": PAGE_WIDTH_UNITS - overhang.centerX - overhang.width / 2,
        "--overhang-y": overhang.centerY - overhang.height / 2,
        "--overhang-width": overhang.width,
        "--overhang-rotation": overhang.rotation,
      }}
      src={overhang.source}
      alt=""
      draggable={false}
    />
  ));
}

function SectionTabs({ sections, face, onSelect }) {
  return sections.map((section) => (
    <button
      key={section.id}
      className={`notebook-tab notebook-tab-${face}`}
      style={{ "--tab-slot": section.tabSlot, "--tab-color": section.color }}
      onClick={() => onSelect(section)}
      tabIndex={-1}
    >
      <span>{section.label}</span>
    </button>
  ));
}

/**
 * The site: the two-page book on wide screens, one page at a time on narrow ones.
 * The page last shown is remembered, so crossing the breakpoint keeps your place.
 */
export function Notebook() {
  const isNarrowScreen = useIsNarrowScreen();
  const shownPageIndex = useRef(0); // only read when a view mounts, so a ref (no re-render per page turn)
  const rememberShownPage = (pageIndex) => {
    shownPageIndex.current = pageIndex;
  };
  // The contact letter, opened from the inside cover's nameplate (through ContactLetterContext).
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const openLetter = useCallback(() => setIsLetterOpen(true), []);
  const closeLetter = useCallback(() => setIsLetterOpen(false), []);
  const viewProps = { initialPageIndex: shownPageIndex.current, onShownPageChange: rememberShownPage, isLetterOpen, onCloseLetter: closeLetter };
  return (
    <ContactLetterContext.Provider value={openLetter}>
      {isNarrowScreen ? <MobileNotebook {...viewProps} /> : <BookNotebook {...viewProps} />}
    </ContactLetterContext.Provider>
  );
}

/**
 * The open book, starting on the spread that holds initialPageIndex; reports the
 * left page of each spread it shows (0 while closed on the front) to onShownPageChange.
 * While isLetterOpen, the contact letter lies over the right-hand page; turning the page puts it away.
 */
function BookNotebook({ initialPageIndex, onShownPageChange, isLetterOpen, onCloseLetter }) {
  const [turnedSheetCount, setTurnedSheetCount] = useState(() => turnedCountForPageIndex(initialPageIndex)); // 0 = closed on the front, SHEET_COUNT = closed on the back
  const [closeShiftDelayMs, setCloseShiftDelayMs] = useState(0); // lets the cover land before the book slides
  const [pageInput, setPageInput] = useState("");
  const turnedSheetCountRef = useRef(turnedSheetCount);
  const bookElement = useRef(null);
  const sheetElements = useRef([]);
  // Sheets before the starting spread begin already turned (only the first render's value is kept).
  const sheetStates = useRef(Array.from({ length: SHEET_COUNT }, (_, sheetIndex) => {
    const restingAngle = sheetIndex < turnedSheetCount ? OPEN_ANGLE_DEGREES : 0;
    return { angle: restingAngle, velocity: 0, restingAngle, hoverLift: 0 };
  }));
  const renderedAngles = useRef([]); // last angle written per sheet, so resting sheets aren't rewritten
  const animationFrameId = useRef(0);
  const dragState = useRef(null);
  const riffleTimers = useRef([]);
  const riffleEndTime = useRef(0); // no hover lift while sheets are still riffling
  const [openPhotoPageIndex, setOpenPhotoPageIndex] = useState(null); // the page with an enlarged photo, so the facing page greys out too
  const closeOpenPhoto = useRef(null);

  // ------------------------------------------------------------ rendering one sheet
  const renderSheet = (sheetIndex) => {
    const sheetElement = sheetElements.current[sheetIndex];
    const angle = sheetStates.current[sheetIndex].angle;
    if (!sheetElement || renderedAngles.current[sheetIndex] === angle) return;
    renderedAngles.current[sheetIndex] = angle;
    const isResting = angle === 0 || angle === OPEN_ANGLE_DEGREES;
    // Stacking: right stack top = lowest sheet, left stack top = highest sheet,
    // moving sheets above both, the most upright one in front. Ties break by
    // real stack order, so a settling sheet never pops above the page on top.
    const stackOrder = angle < HALF_OPEN_ANGLE_DEGREES ? SHEET_COUNT - sheetIndex : sheetIndex;
    const uprightness = Math.round(HALF_OPEN_ANGLE_DEGREES - Math.abs(angle - HALF_OPEN_ANGLE_DEGREES));
    sheetElement.style.zIndex = isResting ? stackOrder : MOVING_SHEET_Z_INDEX_BASE + uprightness * (SHEET_COUNT + 1) + stackOrder;
    sheetElement.style.transform = `rotateY(${(-angle).toFixed(3)}deg)`; // fixed decimals: never exponent notation
    sheetElement.dataset.side = angle < HALF_OPEN_ANGLE_DEGREES ? "front" : "back";
    // Lift shade, set directly on the shade layers (not an inherited CSS variable,
    // which would restyle everything inside the sheet).
    const shadeOpacity = (Math.sin((angle * Math.PI) / OPEN_ANGLE_DEGREES) * LIFT_SHADE_MAX_OPACITY).toFixed(3);
    for (const shadeElement of sheetElement.querySelectorAll(".notebook-lift-shade")) shadeElement.style.opacity = shadeOpacity;
  };

  // ------------------------------------------------------------ animation loop
  // Runs only while something moves; stops itself once every sheet is at rest.
  const previousFrameTime = useRef(0);
  const animateFrame = (now) => {
    const deltaSeconds = Math.min(MAX_FRAME_SECONDS, (now - previousFrameTime.current) / 1000);
    previousFrameTime.current = now;
    let isAnythingMoving = false;
    sheetStates.current.forEach((sheetState, sheetIndex) => {
      if (dragState.current?.sheetIndex === sheetIndex) {
        isAnythingMoving = true; // the dragged sheet follows the pointer
      } else {
        const targetAngle = sheetState.restingAngle === 0 ? sheetState.hoverLift : OPEN_ANGLE_DEGREES - sheetState.hoverLift;
        sheetState.velocity += (SPRING_STIFFNESS * (targetAngle - sheetState.angle) - SPRING_DAMPING * sheetState.velocity) * deltaSeconds;
        sheetState.angle = Math.max(0, Math.min(OPEN_ANGLE_DEGREES, sheetState.angle + sheetState.velocity * deltaSeconds));
        const isAtRest =
          Math.abs(targetAngle - sheetState.angle) < REST_ANGLE_TOLERANCE_DEGREES &&
          Math.abs(sheetState.velocity) < REST_VELOCITY_TOLERANCE_DEGREES_PER_SECOND;
        if (isAtRest) {
          sheetState.angle = targetAngle;
          sheetState.velocity = 0;
        } else {
          isAnythingMoving = true;
        }
      }
      renderSheet(sheetIndex);
    });
    animationFrameId.current = isAnythingMoving ? requestAnimationFrame(animateFrame) : 0;
  };

  const startAnimation = () => {
    if (animationFrameId.current) return;
    previousFrameTime.current = performance.now();
    animationFrameId.current = requestAnimationFrame(animateFrame);
  };

  // First paint: place every sheet once, then stop the loop on unmount.
  useEffect(() => {
    sheetStates.current.forEach((_, sheetIndex) => renderSheet(sheetIndex));
    preloadNotebookSounds();
    return () => {
      cancelAnimationFrame(animationFrameId.current);
      riffleTimers.current.forEach(clearTimeout);
    };
  }, []); // mount-only: the helpers read refs

  // ------------------------------------------------------------ navigation
  const goToTurnedCount = (requestedCount) => {
    const targetCount = Math.max(0, Math.min(SHEET_COUNT, requestedCount));
    riffleTimers.current.forEach(clearTimeout);
    riffleTimers.current = [];
    const states = sheetStates.current;
    states.forEach((sheetState) => (sheetState.hoverLift = 0));
    // Plan from where each sheet is actually headed, not the last target: a riffle cut short
    // leaves sheets that never set off, and they still need to turn (and sound) here.
    const sheetsTurningForward = [];
    const sheetsTurningBack = [];
    states.forEach((sheetState, sheetIndex) => {
      const restingAngle = sheetIndex < targetCount ? OPEN_ANGLE_DEGREES : 0;
      if (sheetState.restingAngle === restingAngle) return; // already on the correct side: stays put, silent
      (restingAngle === OPEN_ANGLE_DEGREES ? sheetsTurningForward : sheetsTurningBack).push(sheetIndex);
    });
    sheetsTurningBack.reverse(); // turning back, the top of the left stack (highest sheet) goes first
    // Sheets start one after another, like riffling through a book; each plays its own sound as
    // it sets off, so a riffle layers several flips.
    const setRestingAngleLater = (sheetIndex, restingAngle, delayMs) =>
      riffleTimers.current.push(setTimeout(() => {
        states[sheetIndex].restingAngle = restingAngle;
        playSheetTurnSound(sheetIndex, restingAngle);
        startAnimation();
      }, delayMs));
    sheetsTurningForward.forEach((sheetIndex, riffleOrder) => setRestingAngleLater(sheetIndex, OPEN_ANGLE_DEGREES, riffleOrder * RIFFLE_DELAY_MS));
    sheetsTurningBack.forEach((sheetIndex, riffleOrder) => setRestingAngleLater(sheetIndex, 0, riffleOrder * RIFFLE_DELAY_MS));
    const riffleDurationMs = Math.max(sheetsTurningForward.length, sheetsTurningBack.length) * RIFFLE_DELAY_MS;
    riffleEndTime.current = performance.now() + riffleDurationMs + RIFFLE_SETTLE_MS;
    // Closing: the book slides to centre only after the last sheet has turned.
    const isClosing = targetCount === 0 || targetCount === SHEET_COUNT;
    setCloseShiftDelayMs(isClosing ? Math.max(0, riffleDurationMs - RIFFLE_DELAY_MS) + SHEET_TURN_DURATION_MS : 0);
    turnedSheetCountRef.current = targetCount;
    setTurnedSheetCount(targetCount);
    startAnimation();
  };

  useEffect(() => {
    onShownPageChange(leftPageIndexForTurnedCount(turnedSheetCount)); // braces: an effect may only return a clean-up function
  }, [turnedSheetCount, onShownPageChange]);

  const currentPageNumber = pageNumberForLeftPageIndex(leftPageIndexForTurnedCount(turnedSheetCount));
  useEffect(() => setPageInput(currentPageNumber != null ? String(currentPageNumber) : ""), [currentPageNumber]);

  const submitPageInput = () => {
    const requestedPageNumber = parseInt(pageInput, 10);
    if (Number.isFinite(requestedPageNumber) && requestedPageNumber >= 0 && requestedPageNumber <= PAGE_COUNT) {
      goToTurnedCount(turnedCountForLeftPageIndex(leftPageIndexForPageNumber(requestedPageNumber)));
    } else {
      setPageInput(currentPageNumber != null ? String(currentPageNumber) : "");
    }
  };

  const goToSection = (section) => goToTurnedCount(turnedCountForLeftPageIndex(section.leftPageIndex));

  // ------------------------------------------------------------ keyboard: left/right turn one page, up/down jump to a cover
  // Re-subscribed each render so the handler always calls the current goToTurnedCount.
  useEffect(() => {
    const handleKeyDown = (keyEvent) => {
      const targetTurnedCount = {
        [PAGE_TURN_KEYS.previous]: turnedSheetCountRef.current - 1,
        [PAGE_TURN_KEYS.next]: turnedSheetCountRef.current + 1,
        [COVER_JUMP_KEYS.frontCover]: 0,
        [COVER_JUMP_KEYS.backCover]: SHEET_COUNT,
      }[keyEvent.key];
      if (targetTurnedCount === undefined) return;
      if (keyEvent.altKey || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.shiftKey) return; // Alt+Left is browser Back
      const focusedElement = keyEvent.target;
      if (focusedElement.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(focusedElement.tagName)) return; // let text fields move the caret
      if (document.querySelector(ENLARGED_ITEM_SELECTOR)) return; // don't turn the page under an enlarged photo or card
      if (isLetterOpen) return; // nor under the contact letter
      keyEvent.preventDefault(); // no page scroll
      goToTurnedCount(targetTurnedCount);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Turning the page (the arrows beside the book, a tab, the page number) puts the letter away.
  useEffect(() => onCloseLetter(), [turnedSheetCount, onCloseLetter]);

  // ------------------------------------------------------------ pointer: hover, drag, edge click
  // Two bands along the outer edge of each page: a drag anywhere in the wider
  // swipe band turns the page; only the narrower click band also lifts on hover
  // and turns on a plain click.
  const edgeZoneAt = (pointerEvent) => {
    const bookRect = bookElement.current.getBoundingClientRect();
    const spineX = bookRect.left + bookRect.width / 2;
    const pageWidth = bookRect.width / 2;
    if (pointerEvent.clientY < bookRect.top || pointerEvent.clientY > bookRect.bottom) return null;
    const turnedCount = turnedSheetCountRef.current;
    const rightEdgeX = spineX + pageWidth;
    const leftEdgeX = spineX - pageWidth;
    // grabRadius: how far from the spine the sheet was grabbed, so a drag starts from the sheet lying flat.
    const zoneFor = (sheetIndex, turnDirection, distanceFromEdge) => ({
      sheetIndex,
      turnDirection,
      spineX,
      grabRadius: pageWidth - distanceFromEdge,
      isInClickZone: distanceFromEdge < EDGE_CLICK_ZONE_WIDTH_PX,
    });
    const distanceFromRightEdge = rightEdgeX - pointerEvent.clientX;
    if (turnedCount < SHEET_COUNT && distanceFromRightEdge >= 0 && distanceFromRightEdge < EDGE_SWIPE_ZONE_WIDTH_PX) {
      return zoneFor(turnedCount, 1, distanceFromRightEdge);
    }
    const distanceFromLeftEdge = pointerEvent.clientX - leftEdgeX;
    if (turnedCount > 0 && distanceFromLeftEdge >= 0 && distanceFromLeftEdge < EDGE_SWIPE_ZONE_WIDTH_PX) {
      return zoneFor(turnedCount - 1, -1, distanceFromLeftEdge);
    }
    return null;
  };

  // Pointer x → sheet angle, treating the sheet as a rigid board seen from above, held at grabRadius from the spine.
  const angleForPointerX = (clientX, { spineX, grabRadius }) =>
    (Math.acos(Math.max(-1, Math.min(1, (clientX - spineX) / grabRadius))) * OPEN_ANGLE_DEGREES) / Math.PI;

  const setHoveredSheet = (hoveredSheetIndex) => {
    let hasChanged = false;
    sheetStates.current.forEach((sheetState, sheetIndex) => {
      const hoverLift = sheetIndex !== hoveredSheetIndex ? 0 : isCoverSheet(sheetIndex) ? COVER_HOVER_LIFT_DEGREES : PAPER_HOVER_LIFT_DEGREES;
      if (sheetState.hoverLift !== hoverLift) {
        sheetState.hoverLift = hoverLift;
        hasChanged = true;
      }
    });
    if (hasChanged) startAnimation();
  };

  const handlePointerMove = (pointerEvent) => {
    const drag = dragState.current;
    if (drag) {
      if (!drag.hasMoved && Math.abs(pointerEvent.clientX - drag.startX) > DRAG_START_DISTANCE_PX) {
        drag.hasMoved = true;
        // Held back on a press outside the click band, so a plain click there still reaches the photo or link under it.
        if (!bookElement.current.hasPointerCapture(pointerEvent.pointerId)) bookElement.current.setPointerCapture(pointerEvent.pointerId);
      }
      if (!drag.hasMoved) return;
      const sheetState = sheetStates.current[drag.sheetIndex];
      sheetState.angle = angleForPointerX(pointerEvent.clientX, drag);
      drag.samples.push({ time: performance.now(), angle: sheetState.angle });
      if (drag.samples.length > DRAG_VELOCITY_SAMPLE_COUNT) drag.samples.shift();
      startAnimation();
      return;
    }
    const zone = edgeZoneAt(pointerEvent);
    bookElement.current.style.cursor = zone ? "grab" : "";
    setHoveredSheet(zone?.isInClickZone && performance.now() > riffleEndTime.current ? zone.sheetIndex : null);
  };

  const handlePointerDown = (pointerEvent) => {
    if (pointerEvent.target.closest(".notebook-tab")) return;
    const zone = edgeZoneAt(pointerEvent);
    if (!zone) return;
    if (zone.isInClickZone) {
      pointerEvent.preventDefault();
      bookElement.current.setPointerCapture(pointerEvent.pointerId);
    }
    dragState.current = { ...zone, startX: pointerEvent.clientX, hasMoved: false, samples: [] };
  };

  const handlePointerUp = () => {
    const drag = dragState.current;
    if (!drag) return;
    dragState.current = null;
    const sheetState = sheetStates.current[drag.sheetIndex];
    sheetState.hoverLift = 0;
    if (!drag.hasMoved) {
      if (drag.isInClickZone) goToTurnedCount(turnedSheetCountRef.current + drag.turnDirection); // a click on the very edge turns the page
      return;
    }
    // Velocity from the last few samples (degrees per second), projected a short way ahead.
    const firstSample = drag.samples[0];
    const lastSample = drag.samples[drag.samples.length - 1];
    const velocity = firstSample && lastSample && lastSample.time > firstSample.time
      ? ((lastSample.angle - firstSample.angle) / (lastSample.time - firstSample.time)) * 1000
      : 0;
    sheetState.velocity = velocity;
    const isTurned = sheetState.angle + velocity * DRAG_VELOCITY_PROJECTION_SECONDS > HALF_OPEN_ANGLE_DEGREES;
    const targetCount = drag.sheetIndex + (isTurned ? 1 : 0);
    riffleTimers.current.forEach(clearTimeout);
    riffleTimers.current = [];
    const restingAngle = isTurned ? OPEN_ANGLE_DEGREES : 0;
    if (restingAngle !== sheetState.restingAngle) playSheetTurnSound(drag.sheetIndex, restingAngle); // silent when it falls back
    sheetState.restingAngle = restingAngle;
    const isClosing = targetCount === 0 || targetCount === SHEET_COUNT;
    setCloseShiftDelayMs(isClosing ? SHEET_TURN_DURATION_MS : 0);
    turnedSheetCountRef.current = targetCount;
    setTurnedSheetCount(targetCount);
    startAnimation();
  };

  const handlePointerLeave = () => {
    // A press outside the click band isn't captured until it moves, so its release may land off the book.
    if (dragState.current && !dragState.current.hasMoved) dragState.current = null;
    if (!dragState.current) setHoveredSheet(null);
  };

  // Pages on the spread being shown (just the cover when closed on the front).
  const shownLeftPageIndex = leftPageIndexForTurnedCount(turnedSheetCount);
  const activePageIndices = new Set(turnedSheetCount === 0 ? [0] : [shownLeftPageIndex, shownLeftPageIndex + 1]);

  // ------------------------------------------------------------ an enlarged photo greys out the whole spread
  // Each page draws its own backdrop, so the page facing the photo is dimmed
  // separately; a click on it closes the photo, like a click on the photo's own page.
  const handleFlipOpenChange = (pageIndex, closePhoto) => {
    if (closePhoto) {
      closeOpenPhoto.current = closePhoto;
      setOpenPhotoPageIndex(pageIndex);
    } else {
      setOpenPhotoPageIndex((currentPageIndex) => (currentPageIndex === pageIndex ? null : currentPageIndex));
    }
  };
  const isFacingOpenPhoto = (pageIndex) =>
    openPhotoPageIndex != null && pageIndex !== openPhotoPageIndex && activePageIndices.has(pageIndex);
  const pageDomProps = (page) => ({
    page,
    isActive: activePageIndices.has(page.index),
    onFlipOpenChange: (closePhoto) => handleFlipOpenChange(page.index, closePhoto),
    isDimmed: isFacingOpenPhoto(page.index),
    onDimmedClick: () => closeOpenPhoto.current?.(),
  });

  const closedSide = turnedSheetCount === 0 ? "front" : turnedSheetCount === SHEET_COUNT ? "back" : null;

  return (
    <main className="notebook" style={NOTEBOOK_CSS_VARIABLES}>
      {/* Above the book: a link to the simple page centred (front cover only, like the page-turn
          hint), the sections menu over the open book's top-right corner (hidden while the book is closed on either cover). */}
      <header className="notebook-header">
        {closedSide === "front" && (
          <a className="notebook-simple-mode-link" href={SIMPLE_ROUTE_PATH}>
            {SIMPLE_MODE_LINK_TEXT}
          </a>
        )}
        <SectionMenu
          currentSectionId={sectionIdForPageIndex(shownLeftPageIndex)}
          onSelectSection={goToSection}
          isHidden={closedSide !== null}
        />
      </header>

      <div className="notebook-stage">
        <button className="notebook-arrow notebook-arrow-left" onClick={() => goToTurnedCount(turnedSheetCount - 1)} disabled={turnedSheetCount === 0} aria-label="Previous page">
          <Chevron direction="left" />
        </button>

        {/* Opening slides at once; closing waits (transition-delay) for the cover to land. */}
        <div
          className="notebook-shift"
          style={{ transform: `translateX(${closedShiftPercent(closedSide)}%)`, transitionDelay: `${closedSide ? closeShiftDelayMs : 0}ms` }}
        >
          <div
            ref={bookElement}
            className="notebook-book"
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerLeave}
          >
            <div className="notebook-sheets">
              {Array.from({ length: SHEET_COUNT }, (_, sheetIndex) => {
                const frontPage = pages[2 * sheetIndex];
                const backPage = pages[2 * sheetIndex + 1];
                const sheetTabs = tabsBySheetIndex[sheetIndex] || [];
                const isCover = isCoverSheet(sheetIndex);
                // A cover's inside face (back of the front cover, front of the back cover) shows the board around its endpaper.
                const insideCoverFace = !isCover ? null : sheetIndex === 0 ? "back" : "front";
                const faceClassName = (face) => `notebook-face notebook-face-${face}${insideCoverFace === face ? " notebook-face-inside-cover" : ""}`;
                return (
                  <div
                    key={sheetIndex}
                    ref={(element) => (sheetElements.current[sheetIndex] = element)}
                    className={`notebook-sheet${isCover ? " notebook-sheet-cover" : ""}`}
                  >
                    <div className={faceClassName("front")}>
                      <SectionTabs sections={sheetTabs} face="front" onSelect={goToSection} />
                      <MirroredOverhangs overhangs={backPage.topOverhangs} />
                      <PageDom {...pageDomProps(frontPage)} />
                      <div className="notebook-lift-shade" />
                    </div>
                    <div className={faceClassName("back")}>
                      <MirroredOverhangs overhangs={frontPage.topOverhangs} />
                      <PageDom {...pageDomProps(backPage)} />
                      <div className="notebook-lift-shade" />
                      <SectionTabs sections={sheetTabs} face="back" onSelect={goToSection} />
                    </div>
                  </div>
                );
              })}
            </div>
            {isLetterOpen && <ContactLetter layoutClassName="contact-letter-layer-spread" onClose={onCloseLetter} />}
          </div>
        </div>

        <button className="notebook-arrow notebook-arrow-right" onClick={() => goToTurnedCount(turnedSheetCount + 1)} disabled={turnedSheetCount === SHEET_COUNT} aria-label="Next page">
          <Chevron direction="right" />
        </button>
      </div>

      {/* Open: the page numbers. Front cover: the "click or swipe" hint in their place. */}
      <div className="notebook-pager">
        {closedSide === "front" && <p className="notebook-page-turn-hint">{PAGE_TURN_HINT_TEXT}</p>}
        {!closedSide && (
          <>
            <label>
              <span className="visually-hidden">Page number</span>
              <input
                className="notebook-page-input"
                inputMode="numeric"
                value={pageInput}
                onChange={(changeEvent) => setPageInput(changeEvent.target.value.replace(/\D/g, "").slice(0, PAGE_NUMBER_INPUT_MAX_DIGITS))}
                onKeyDown={(keyEvent) => keyEvent.key === "Enter" && submitPageInput()}
                onBlur={submitPageInput}
                size={2}
              />
            </label>
            <span>/ {PAGE_COUNT}</span>
          </>
        )}
      </div>
    </main>
  );
}
