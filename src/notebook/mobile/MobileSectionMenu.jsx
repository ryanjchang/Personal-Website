import { useEffect, useRef, useState } from "react";
import { MENU_ENTRIES } from "../pages/notebookPages";

// The narrow screen's stand-in for the section tabs: a hamburger button that
// drops down the cover and the sections. Choosing one, tapping outside or pressing
// Escape closes it.

const SECTION_LIST_ID = "notebook-mobile-section-list";

/** Three lines, or an X while the menu is open. */
const HamburgerIcon = ({ isOpen }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d={isOpen ? "M6 6 L18 18 M18 6 L6 18" : "M4 7 H20 M4 12 H20 M4 17 H20"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * currentSectionId: the section the shown page belongs to (highlighted), or null.
 * onSelectSection(section): jump to that section's first page.
 */
export function MobileSectionMenu({ currentSectionId, onSelectSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuElement = useRef(null);
  const toggleButtonElement = useRef(null);

  // While open: a press anywhere outside the menu, or Escape, closes it.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsidePress = (pointerEvent) => {
      if (!menuElement.current.contains(pointerEvent.target)) setIsOpen(false);
    };
    const closeOnEscape = (keyEvent) => {
      if (keyEvent.key !== "Escape") return;
      setIsOpen(false);
      toggleButtonElement.current.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const selectSection = (section) => {
    setIsOpen(false);
    onSelectSection(section);
  };

  return (
    <div ref={menuElement} className="notebook-mobile-menu">
      <button
        ref={toggleButtonElement}
        className="notebook-mobile-menu-button"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        aria-expanded={isOpen}
        aria-controls={SECTION_LIST_ID}
        aria-label={isOpen ? "Close sections menu" : "Open sections menu"}
      >
        <HamburgerIcon isOpen={isOpen} />
      </button>
      {isOpen && (
        <nav id={SECTION_LIST_ID} className="notebook-mobile-menu-list" aria-label="Sections">
          {MENU_ENTRIES.map((section) => (
            <button
              key={section.id}
              className="notebook-mobile-menu-item"
              onClick={() => selectSection(section)}
              aria-current={section.id === currentSectionId ? "page" : undefined}
            >
              {section.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
