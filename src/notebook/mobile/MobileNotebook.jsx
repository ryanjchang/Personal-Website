import { useEffect, useRef, useState } from "react";
import { PageDom } from "../pages/PageDom";
import { ContactLetter } from "../contactLetter/ContactLetter";
import { Chevron } from "../shared/Chevron";
import { MobileSectionMenu } from "./MobileSectionMenu";
import { pages, MENU_ENTRIES, PAGE_COUNT } from "../pages/notebookPages";
import { MOBILE_SWIPE_MIN_DISTANCE_PX, PAGE_TURN_HINT_TEXT, PAGE_TURN_KEYS, NOTEBOOK_CSS_VARIABLES, ENLARGED_ITEM_SELECTOR, SIMPLE_MODE_LINK_TEXT } from "../constants";
import { SIMPLE_ROUTE_PATH } from "../../simple/constants";
import "../styles/fonts.css";
import "../pages/page.css";
import "../styles/notebook.css";
import "./mobileNotebook.css";

// The notebook on a narrow screen: one page at a time, every page in order from
// the front cover to the back cover. Turn pages with the buttons under the page,
// a horizontal swipe or the arrow keys; each new page slides in from the side it
// came from. The hamburger menu above the page jumps to a section.

const LAST_POSITION = pages.length - 1;

/** Where a page sits in the run of pages (its index), kept within the book. */
const positionForPageIndex = (pageIndex) => Math.max(0, Math.min(LAST_POSITION, pageIndex));

/** The menu entry a page belongs to: the last one starting at or before it (the front cover is its own). */
const sectionIdForPageIndex = (pageIndex) =>
  MENU_ENTRIES.findLast((section) => section.leftPageIndex <= pageIndex)?.id ?? null;

const isItemEnlarged = () => Boolean(document.querySelector(ENLARGED_ITEM_SELECTOR));

/**
 * Starts on initialPageIndex; reports each page it shows to onShownPageChange.
 * While isLetterOpen, the contact letter covers the page; turning the page puts it away.
 */
export function MobileNotebook({ initialPageIndex, onShownPageChange, isLetterOpen, onCloseLetter }) {
  const [shownPosition, setShownPosition] = useState(() => positionForPageIndex(initialPageIndex)); // index into pages
  const [turnDirection, setTurnDirection] = useState(0); // 1 forward, -1 back, 0 first paint (no slide)
  const swipeStart = useRef(null);
  const didSwipe = useRef(false); // swallows the click that ends a swipe, so it doesn't open a photo

  const goToPosition = (requestedPosition) => {
    const targetPosition = Math.max(0, Math.min(LAST_POSITION, requestedPosition));
    if (targetPosition === shownPosition) return;
    setTurnDirection(Math.sign(targetPosition - shownPosition));
    setShownPosition(targetPosition);
  };

  const goToSection = (section) => goToPosition(positionForPageIndex(section.leftPageIndex));

  const shownPage = pages[shownPosition];
  useEffect(() => {
    onShownPageChange(shownPage.index); // braces: an effect may only return a clean-up function
  }, [shownPage, onShownPageChange]);

  // Turning the page (the buttons under it, the menu) puts the letter away.
  useEffect(() => onCloseLetter(), [shownPosition, onCloseLetter]);

  // ------------------------------------------------------------ keyboard: arrow keys turn one page
  // Re-subscribed each render so the handler always sees the current page.
  useEffect(() => {
    const handleKeyDown = (keyEvent) => {
      const keyDirection = { [PAGE_TURN_KEYS.previous]: -1, [PAGE_TURN_KEYS.next]: 1 }[keyEvent.key];
      if (!keyDirection) return;
      if (keyEvent.altKey || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.shiftKey) return; // Alt+Left is browser Back
      const focusedElement = keyEvent.target;
      if (focusedElement.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(focusedElement.tagName)) return;
      if (isItemEnlarged() || isLetterOpen) return; // don't turn the page under an enlarged photo or card, or the letter
      keyEvent.preventDefault();
      goToPosition(shownPosition + keyDirection);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // ------------------------------------------------------------ swipe
  // Anywhere on the screen. touch-action: pan-y (CSS) leaves vertical scrolling
  // to the browser and hands horizontal movement to us.
  const handlePointerDown = (pointerEvent) => {
    if (!pointerEvent.isPrimary) return;
    if (pointerEvent.target.closest(".notebook-mobile-menu")) return; // dragging over the open menu isn't a swipe
    swipeStart.current = { x: pointerEvent.clientX, y: pointerEvent.clientY };
    didSwipe.current = false;
  };

  const handlePointerUp = (pointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || isItemEnlarged()) return;
    const deltaX = pointerEvent.clientX - start.x;
    const deltaY = pointerEvent.clientY - start.y;
    if (Math.abs(deltaX) < MOBILE_SWIPE_MIN_DISTANCE_PX || Math.abs(deltaX) < Math.abs(deltaY)) return;
    didSwipe.current = true;
    goToPosition(shownPosition + (deltaX < 0 ? 1 : -1)); // swipe left: next page
  };

  const swallowClickAfterSwipe = (clickEvent) => {
    if (!didSwipe.current) return;
    didSwipe.current = false;
    clickEvent.stopPropagation();
    clickEvent.preventDefault();
  };

  const slideClassName = turnDirection > 0 ? " notebook-mobile-page-enter-forward" : turnDirection < 0 ? " notebook-mobile-page-enter-backward" : "";

  return (
    <main
      className="notebook notebook-mobile"
      style={NOTEBOOK_CSS_VARIABLES}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (swipeStart.current = null)}
      onClickCapture={swallowClickAfterSwipe}
    >
      <div className="notebook-mobile-column">
        <header className="notebook-mobile-header">
          {/* Front cover only: a link to the simple page, on the left of the menu row (kept in place, hidden, on other pages). */}
          <a className="notebook-simple-mode-link" href={SIMPLE_ROUTE_PATH} inert={shownPosition !== 0}>
            {SIMPLE_MODE_LINK_TEXT}
          </a>
          <MobileSectionMenu currentSectionId={sectionIdForPageIndex(shownPage.index)} onSelectSection={goToSection} />
        </header>

        <div className="notebook-mobile-page-frame">
          {/* Keyed by page, so each new page mounts fresh and plays its slide-in. */}
          <div key={shownPage.index} className={`notebook-mobile-page${slideClassName}`}>
            <PageDom page={shownPage} />
          </div>
          {isLetterOpen && <ContactLetter layoutClassName="contact-letter-layer-single" onClose={onCloseLetter} />}
        </div>

        <div className="notebook-mobile-controls">
          <button className="notebook-mobile-arrow" onClick={() => goToPosition(shownPosition - 1)} disabled={shownPosition === 0} aria-label="Previous page">
            <Chevron direction="left" />
          </button>
          {/* Read-only "# / #"; the "click or swipe" hint on the front cover, empty on the back
              cover (the span keeps the arrows in place). */}
          <span className="notebook-mobile-pager" aria-live="polite">
            {shownPosition === 0 ? (
              <span className="notebook-page-turn-hint">{PAGE_TURN_HINT_TEXT}</span>
            ) : (
              shownPage.showPageNumber && `${shownPage.pageNumber} / ${PAGE_COUNT}`
            )}
          </span>
          <button className="notebook-mobile-arrow" onClick={() => goToPosition(shownPosition + 1)} disabled={shownPosition === LAST_POSITION} aria-label="Next page">
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </main>
  );
}
