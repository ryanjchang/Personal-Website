import { useEffect, useRef, useState } from "react";
import { MENU_ENTRIES } from "../pages/notebookPages";

// A hamburger button that drops down the cover and the sections, on both the
// open book and the narrow screen. Choosing one, pressing outside or pressing
// Escape closes it. Styled in notebook.css (.notebook-menu-*).

const SECTION_LIST_ID = "notebook-section-list";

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
 * isHidden: keeps the button's space in the layout but hides it (and can't be clicked or tabbed to).
 */
export function SectionMenu({ currentSectionId, onSelectSection, isHidden = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuElement = useRef(null);
  const toggleButtonElement = useRef(null);

  // Hiding the menu closes it, so it doesn't reappear already open.
  useEffect(() => {
    if (isHidden) setIsOpen(false);
  }, [isHidden]);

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
    <div ref={menuElement} className={`notebook-menu${isHidden ? " notebook-menu-hidden" : ""}`}>
      <button
        ref={toggleButtonElement}
        className="notebook-menu-button"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        aria-expanded={isOpen}
        aria-controls={SECTION_LIST_ID}
        aria-label={isOpen ? "Close sections menu" : "Open sections menu"}
      >
        <HamburgerIcon isOpen={isOpen} />
      </button>
      {isOpen && (
        <nav id={SECTION_LIST_ID} className="notebook-menu-list" aria-label="Sections">
          {MENU_ENTRIES.map((section) => (
            <button
              key={section.id}
              className="notebook-menu-item"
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
