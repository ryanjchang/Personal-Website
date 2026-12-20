import { useContext, useEffect, useId, useRef, useState } from "react";
import { ContactLetterContext } from "./ContactLetter";
import {
  FLIP_PHOTO,
  NAMEPLATE,
  PAGE_LAYOUT_UNITS,
  PAGE_WIDTH_UNITS,
  PAGE_HEIGHT_UNITS,
  PAGE_FONTS,
  DEFAULT_FONT_SIZE_UNITS,
  DEFAULT_BOX_FONT_SIZE_UNITS,
  DEFAULT_PATH_STROKE_WIDTH_UNITS,
  TAPE_HEIGHT_UNITS,
  TEXT_LINE_HEIGHT,
  COLORS,
} from "./constants";
import { paperNoiseUrl } from "./paperNoise";

// Renders one page as DOM. Sizes use --page-unit (one page unit), defined in
// page.css from the page's container width, so the page scales to any size.

// The inside cover's ownership plate: an arced heading, the owner's name in
// black marker, and one ruled line per link (plus blank lines under them). A
// link with opensLetter is a button that opens the contact letter instead.
// Both SVGs use page units as their coordinates, so their text scales with the page.
function NameplateItem({ item, positionStyle }) {
  const headingArcId = useId();
  const openContactLetter = useContext(ContactLetterContext);
  const links = item.links || [];
  const blankRuleCount = item.blankRuleCount ?? NAMEPLATE.blankRuleCount;

  const headingHeight = PAGE_LAYOUT_UNITS.nameplateHeadingHeight;
  const headingBaselineY = headingHeight - PAGE_LAYOUT_UNITS.nameplateHeadingFontSize / 2;
  // A quadratic curve peaks halfway to its control point, so the control sits at twice the sag.
  const headingArcPath = `M 0 ${headingBaselineY} Q ${item.width / 2} ${headingBaselineY - 2 * NAMEPLATE.headingArcSagUnits} ${item.width} ${headingBaselineY}`;

  const nameFontSize = PAGE_LAYOUT_UNITS.nameplateNameFontSize;
  const nameHeight = nameFontSize * NAMEPLATE.nameBoxHeightRatio;
  const nameText = (
    <text
      x={item.width / 2}
      y={nameHeight / 2}
      fontSize={nameFontSize}
      textAnchor="middle"
      dominantBaseline="central"
      transform={`rotate(${PAGE_LAYOUT_UNITS.nameplateNameRotation} ${item.width / 2} ${nameHeight / 2})`}
    >
      {item.ownerName}
    </text>
  );

  return (
    <div className="page-item page-nameplate" style={positionStyle}>
      <svg className="page-nameplate-heading" viewBox={`0 0 ${item.width} ${headingHeight}`} role="img" aria-label={item.heading}>
        <path id={headingArcId} d={headingArcPath} fill="none" />
        <text fontSize={PAGE_LAYOUT_UNITS.nameplateHeadingFontSize} letterSpacing={PAGE_LAYOUT_UNITS.nameplateHeadingLetterSpacing} aria-hidden="true">
          <textPath href={`#${headingArcId}`} startOffset="50%" textAnchor="middle">
            {`•  ${item.heading.toUpperCase()}  •`}
          </textPath>
        </text>
      </svg>

      <svg className="page-nameplate-name" viewBox={`0 0 ${item.width} ${nameHeight}`} role="img" aria-label={item.ownerName}>
        {nameText}
      </svg>

      <ul className="page-nameplate-rules">
        {links.map((link) => {
          if (link.opensLetter) {
            return (
              <li key={link.label} className="page-nameplate-rule">
                <button type="button" className="page-nameplate-link page-nameplate-letter-button" onClick={openContactLetter}>
                  <i className={`page-nameplate-link-icon ${link.iconClassName}`} aria-hidden="true" />
                  <span>{link.label}</span>
                </button>
              </li>
            );
          }
          const isWebLink = link.href.startsWith("http");
          return (
            <li key={link.href} className="page-nameplate-rule">
              <a
                className="page-nameplate-link"
                href={link.href}
                aria-label={`${link.accessibleName}: ${link.label}`}
                draggable={false}
                {...(isWebLink ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                <i className={`page-nameplate-link-icon ${link.iconClassName}`} aria-hidden="true" />
                <span>{link.label}</span>
              </a>
            </li>
          );
        })}
        {Array.from({ length: blankRuleCount }, (_, blankRuleIndex) => (
          <li key={`blank-${blankRuleIndex}`} className="page-nameplate-rule" aria-hidden="true" />
        ))}
      </ul>
    </div>
  );
}

const fontForItem = (item) => PAGE_FONTS[item.font || "hand"].replace("{size}", item.fontSize || DEFAULT_FONT_SIZE_UNITS);

function PageItem({ item }) {
  const positionStyle = {
    "--item-x": item.x,
    "--item-y": item.y,
    "--item-width": item.width,
    "--item-rotation": item.rotation || 0,
  };
  switch (item.type) {
    case "photo": {
      const imageHeightStyle = { height: `calc(${item.height} * var(--page-unit))` };
      const photoContent = (
        <>
          {item.src ? (
            <img src={item.src} alt={item.caption || ""} draggable={false} style={imageHeightStyle} />
          ) : (
            // No image yet: a grey placeholder the same size the photo will be.
            <div className="page-photo-placeholder" style={imageHeightStyle}>{item.placeholderLabel || "photo"}</div>
          )}
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </>
      );
      return item.href ? (
        <a className="page-item page-photo" style={positionStyle} href={item.href} target="_blank" rel="noreferrer" draggable={false}>{photoContent}</a>
      ) : (
        <figure className="page-item page-photo" style={positionStyle}>{photoContent}</figure>
      );
    }
    case "tape":
      return <div className="page-item page-tape" style={{ ...positionStyle, "--item-height": TAPE_HEIGHT_UNITS, background: item.color }} />;
    case "note":
      return (
        <div className="page-item page-note" style={{ ...positionStyle, "--item-height": item.height, background: item.color }}>
          {item.text}
        </div>
      );
    case "text": {
      // "600 40px Caveat" → weight / size / family, re-expressed in page units.
      const [, fontWeight, fontSize, fontFamily] = fontForItem(item).match(/^(?:(\d+) )?(\d+)px (.+)$/);
      return (
        <div
          className="page-item page-text"
          style={{
            ...positionStyle,
            fontFamily,
            fontWeight: fontWeight || 400,
            fontSize: `calc(${fontSize} * var(--page-unit))`,
            lineHeight: TEXT_LINE_HEIGHT,
            color: item.color,
            textAlign: item.align || "left",
          }}
        >
          {item.text}
        </div>
      );
    }
    case "box":
      // Placeholder block: a labelled rectangle or circle (shape: "circle").
      return (
        <div
          className={`page-item page-box ${item.shape === "circle" ? "page-box-circle" : ""}`}
          style={{
            ...positionStyle,
            "--item-height": item.height,
            "--item-font-size": item.fontSize || DEFAULT_BOX_FONT_SIZE_UNITS,
            background: item.color || COLORS.placeholderBox,
            color: item.textColor || COLORS.darkInk,
            textAlign: item.align || "center",
          }}
        >
          {item.label}
        </div>
      );
    case "doodle":
      // A hand-drawn image (arrow, star…). mirrored flips it left-right; gray tints it pencil grey.
      return (
        <img
          className={`page-item page-doodle${item.mirrored ? " page-doodle-mirrored" : ""}${item.gray ? " page-doodle-gray" : ""}`}
          style={positionStyle}
          src={item.src}
          alt=""
          draggable={false}
        />
      );
    case "textBox":
      // A paper card with a marker heading and handwritten body text, a
      // two-column table of label / value rows, or a checklist.
      return (
        <div className="page-item page-text-box" style={{ ...positionStyle, "--item-height": item.height }}>
          {item.heading && <div className="page-text-box-heading">{item.heading}</div>}
          {item.text && <div className="page-text-box-body">{item.text}</div>}
          {item.checklist?.length > 0 && (
            <table className="page-text-box-table page-checklist">
              <tbody>
                {item.checklist.map((task) => (
                  <tr key={task.text} className={task.done ? "page-checklist-done" : undefined}>
                    <td className="page-checklist-box-cell">
                      {/* a hand-drawn box, with a check that pokes out past it when done */}
                      <span className="page-checklist-box" role="img" aria-label={task.done ? "done" : "not done"}>
                        {task.done && (
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M2.5 8.5 L6.5 13 L17 0" />
                          </svg>
                        )}
                      </span>
                    </td>
                    <td>{task.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {item.rows?.length > 0 && (
            <table className="page-text-box-table">
              <tbody>
                {item.rows.map((row) => (
                  <tr key={row.label} className={row.color ? "page-text-box-table-row-colored" : undefined} style={row.color ? { background: row.color } : undefined}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      );
    case "nameplate":
      return <NameplateItem item={item} positionStyle={positionStyle} />;
    case "path":
      // Free-form line (e.g. a curvy timeline), in page units.
      return (
        <svg className="page-path" viewBox={`0 0 ${PAGE_WIDTH_UNITS} ${PAGE_HEIGHT_UNITS}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={item.pathData} fill="none" stroke={item.color || COLORS.darkInk} strokeWidth={item.strokeWidth || DEFAULT_PATH_STROKE_WIDTH_UNITS} strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

// The grown box is centred on the page; its size can be set per photo (grownWidthUnits, grownHeightUnits).
const FLIP_CLOSE_DURATION_MS = Math.max(FLIP_PHOTO.growDurationMs, FLIP_PHOTO.flipDurationMs);

// Links on the card open without closing it.
const stopEvent = (event) => event.stopPropagation();

/**
 * Tech tags in rows that fit across the card, in order. Widths are estimated
 * from letter counts, leaving room for the trunk a multi-row list draws.
 */
function splitTechIntoRows(tech) {
  const unitsPerLetter = PAGE_LAYOUT_UNITS.flipBackTechFontSize * FLIP_PHOTO.techCharacterWidthEm;
  const tagFrameUnits = 2 * (PAGE_LAYOUT_UNITS.flipBackTechPaddingX + PAGE_LAYOUT_UNITS.flipBackBorderWidth);
  const availableUnits = FLIP_PHOTO.grownWidthUnits - 2 * PAGE_LAYOUT_UNITS.flipBackPadding - PAGE_LAYOUT_UNITS.flipBackTechIndent;
  const rows = [];
  let rowWidthUnits = 0;
  for (const technology of tech) {
    const tagWidthUnits = technology.length * unitsPerLetter + tagFrameUnits;
    const widthIfAdded = rowWidthUnits + (rowWidthUnits > 0 ? PAGE_LAYOUT_UNITS.flipBackTechGap : 0) + tagWidthUnits;
    if (rows.length === 0 || (rowWidthUnits > 0 && widthIfAdded > availableUnits)) {
      rows.push([technology]);
      rowWidthUnits = tagWidthUnits;
    } else {
      rows[rows.length - 1].push(technology);
      rowWidthUnits = widthIfAdded;
    }
  }
  return rows;
}

/**
 * The back of a flip photo: header, role line, picture and links, bullets, then
 * tech tags. Each part is left out when it has nothing to show.
 */
function FlipPhotoBack({ back, isInteractive }) {
  const linkTabIndex = isInteractive ? 0 : -1;
  const hasLinks = back.links?.length > 0;
  const techRows = splitTechIntoRows(back.tech || []);
  return (
    <div className="flip-back-content">
      <div className="flip-back-header">{[back.title, back.date].filter(Boolean).join(" • ")}</div>
      {back.subtitle && <div className="flip-back-subtitle">{back.subtitle}</div>}
      {(back.showPicture || hasLinks) && (
      <div className="flip-back-media">
        {back.showPicture && (
          <div className="flip-back-picture">
            {back.photoSource ? <img src={back.photoSource} alt="" draggable={false} /> : <div className="page-photo-placeholder">picture</div>}
          </div>
        )}
        {hasLinks && (
          <ul className="flip-back-links">
            {back.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer" tabIndex={linkTabIndex} onClick={stopEvent} onKeyDown={stopEvent} draggable={false}>
                  {link.label} →
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}
      {back.bullets?.length > 0 && (
        <ul className="flip-back-bullets">
          {back.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
        </ul>
      )}
      {techRows.length > 0 && (
        // Tags hang from a line along the top, each on a short stem with a dot.
        // More than one row: a trunk down the left, each row branching off it.
        <div className={`flip-back-tech${techRows.length > 1 ? " flip-back-tech-branched" : ""}`} role="group" aria-label="Technologies">
          {techRows.map((row) => (
            <ul key={row.join()} className="flip-back-tech-row">
              {row.map((technology) => (
                <li key={technology}>
                  <span className="flip-back-tech-dot" aria-hidden="true" />
                  {technology}
                </li>
              ))}
            </ul>
          ))}
        </div>
      )}
    </div>
  );
}

/** The back of a sticky note: a few sentences about the hobby. */
const StickyBack = ({ back }) => (
  <div className="flip-back-content sticky-back-content">
    <p className="sticky-back-description">{back.description}</p>
  </div>
);

/**
 * Where a collage photo rests: centred on its slot, its long side slot.longSide
 * (image only, not the frame), landscape or portrait to match the image.
 */
function collageRestBox(slot, imageAspect, isFramed) {
  const aspect = Math.min(FLIP_PHOTO.maximumImageAspect, Math.max(FLIP_PHOTO.minimumImageAspect, imageAspect));
  const imageWidth = aspect >= 1 ? slot.longSide : slot.longSide * aspect;
  const imageHeight = aspect >= 1 ? slot.longSide / aspect : slot.longSide;
  const frameUnits = isFramed ? 2 * PAGE_LAYOUT_UNITS.photoPadding : 0;
  return {
    x: slot.centerX - (imageWidth + frameUnits) / 2,
    y: slot.centerY - (imageHeight + frameUnits) / 2,
    width: imageWidth + frameUnits,
    imageHeight,
  };
}

/** Tape, a pin or a paper clip holding a photo down. Fades out while the photo is lifted. */
const Connector = ({ connector, source }) => (
  <img
    className="page-flip-photo-connector"
    style={{ "--connector-x": connector.x, "--connector-y": connector.y, "--connector-width": connector.width, "--connector-rotation": connector.rotation }}
    src={source}
    alt=""
    draggable={false}
  />
);

/** A doodled border around a photo, drawn behind it; placed like a connector. */
const PhotoBorder = ({ border }) => (
  <img
    className="page-flip-photo-border"
    style={{ "--border-x": border.x, "--border-y": border.y, "--border-width": border.width }}
    src={border.source}
    alt=""
    draggable={false}
  />
);

/**
 * A photo that, on click, grows to the middle of the page and flips over to
 * its back in one motion. stage: "rest" | "open" | "closing" (flipping face-up
 * and shrinking home, still drawn above the page). The page (PageDom) owns it.
 */
function FlipPhoto({ item, stage, onOpen, onClose }) {
  const isOpen = stage === "open";
  const isFramed = item.isFramed !== false;
  const [imageAspect, setImageAspect] = useState(FLIP_PHOTO.defaultImageAspect);
  const imageElement = useRef(null);
  const measureImage = () => {
    const image = imageElement.current;
    if (item.collageSlot && image?.naturalWidth) setImageAspect(image.naturalWidth / image.naturalHeight);
  };
  // an already-cached image may have loaded before React was listening
  useEffect(() => {
    const image = imageElement.current;
    if (item.collageSlot && image?.naturalWidth) setImageAspect(image.naturalWidth / image.naturalHeight);
  }, [item.collageSlot]);
  const rest = item.collageSlot
    ? collageRestBox(item.collageSlot, imageAspect, isFramed)
    : { x: item.x, y: item.y, width: item.width, imageHeight: item.height };
  const restHeightUnits = isFramed ? rest.imageHeight + 2 * PAGE_LAYOUT_UNITS.photoPadding : rest.imageHeight;
  const grownWidthUnits = item.grownWidthUnits ?? FLIP_PHOTO.grownWidthUnits;
  const grownHeightUnits = item.grownHeightUnits ?? FLIP_PHOTO.grownHeightUnits;
  const isSticky = item.variant === "sticky";
  const style = {
    "--flip-photo-grown-width": grownWidthUnits, // these two size the back's content box
    "--flip-photo-grown-height": grownHeightUnits,
    "--sticky-source": isSticky ? `url("${item.stickySource}")` : undefined,
    "--item-x": isOpen ? (PAGE_WIDTH_UNITS - grownWidthUnits) / 2 : rest.x,
    "--item-y": isOpen ? (PAGE_HEIGHT_UNITS - grownHeightUnits) / 2 : rest.y,
    "--item-width": isOpen ? grownWidthUnits : rest.width,
    "--item-height": isOpen ? grownHeightUnits : restHeightUnits,
    "--item-rotation": isOpen ? 0 : item.rotation || 0,
  };
  const activate = (isKeyboard) => (stage === "rest" ? onOpen(isKeyboard) : isOpen && onClose());
  const handleKeyDown = (keyEvent) => {
    if (keyEvent.target !== keyEvent.currentTarget) return;
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      activate(true);
    }
  };
  return (
    <div
      className={`page-item page-flip-photo page-flip-photo-${stage}${isFramed ? "" : " page-flip-photo-frameless"}${item.collageSlot ? " page-flip-photo-collage" : ""}${isSticky ? " page-flip-photo-sticky" : ""}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={isOpen ? `${item.label} details. Press Escape or click to close` : `${item.label}: show details`}
      onClick={() => activate(false)}
      onKeyDown={handleKeyDown}
    >
      {item.border && <PhotoBorder border={item.border} />}
      {/* a paper clip's whole clip goes behind the photo; its front loop, tape and pins go on top */}
      {item.connector?.frontSource && <Connector connector={item.connector} source={item.connector.source} />}
      <div className="page-flip-photo-card">
        <div className="page-flip-photo-face page-flip-photo-front" aria-hidden={isOpen}>
          {isSticky ? (
            <div className="sticky-front-title">{item.label}</div>
          ) : item.src ? (
            <img ref={imageElement} className={item.photoFit === "contain" ? "page-flip-photo-image-contain" : undefined} style={item.photoBackground ? { background: item.photoBackground } : undefined} src={item.src} alt="" draggable={false} onLoad={measureImage} />
          ) : (
            <div className="page-photo-placeholder">{item.label}</div>
          )}
        </div>
        <div className="page-flip-photo-face page-flip-photo-back" aria-hidden={!isOpen}>
          {isSticky ? <StickyBack back={item.back} /> : <FlipPhotoBack back={item.back} isInteractive={isOpen} />}
        </div>
      </div>
      {item.connector && <Connector connector={item.connector} source={item.connector.frontSource || item.connector.source} />}
    </div>
  );
}

/**
 * isActive: the page is on the spread being shown. Hidden pages are inert (no
 * focus, no clicks), and an open photo snaps shut when its page is turned away.
 *
 * For a two-page spread, so the facing page greys out too (all optional):
 * onFlipOpenChange(closePhoto | null): called with a function that closes the
 *   photo when one opens here, and with null once it starts closing.
 * isDimmed: draw the backdrop over this page (a photo is open on the facing page).
 * onDimmedClick: a click on that backdrop (close the facing page's photo).
 */
export function PageDom({ page, isActive = true, onFlipOpenChange, isDimmed = false, onDimmedClick }) {
  // At most one flip photo is open per page: { itemIndex, stage, isKeyboardOpened }.
  const [openFlip, setOpenFlip] = useState(null);
  const closeTimer = useRef(0);
  const pageElement = useRef(null);
  const latestCloseFlipPhoto = useRef(null); // the facing page closes the photo through this, so it never holds a stale closer

  const openFlipPhoto = (itemIndex, isKeyboardOpened) => {
    if (openFlip) return; // another photo is still open or closing
    setOpenFlip({ itemIndex, stage: "open", isKeyboardOpened });
  };

  const closeFlipPhoto = () => {
    if (openFlip?.stage !== "open") return;
    // Opened with the mouse: let go of focus so the photo comes home looking
    // normal (a key press, Esc included, would otherwise show its focus glow).
    // Opened with the keyboard: keep focus on it so the reader keeps their place.
    const focusedElement = document.activeElement;
    if (!openFlip.isKeyboardOpened && pageElement.current?.contains(focusedElement)) focusedElement.blur();
    setOpenFlip({ ...openFlip, stage: "closing" });
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenFlip(null), FLIP_CLOSE_DURATION_MS);
  };

  const isFlipOpen = openFlip?.stage === "open";

  useEffect(() => {
    latestCloseFlipPhoto.current = closeFlipPhoto;
  });

  // Tell the spread when a photo opens or starts closing (not on first paint).
  const hasReportedOpen = useRef(false);
  useEffect(() => {
    if (!onFlipOpenChange || isFlipOpen === hasReportedOpen.current) return;
    hasReportedOpen.current = isFlipOpen;
    onFlipOpenChange(isFlipOpen ? () => latestCloseFlipPhoto.current() : null);
  }, [isFlipOpen, onFlipOpenChange]);

  // Esc closes from anywhere while a photo is open.
  useEffect(() => {
    if (!isFlipOpen) return undefined;
    const handleKeyDown = (keyEvent) => keyEvent.key === "Escape" && closeFlipPhoto();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Turned away: snap shut, no animation.
  useEffect(() => {
    if (isActive) return;
    clearTimeout(closeTimer.current);
    setOpenFlip(null);
  }, [isActive]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <div
      ref={pageElement}
      className={`page page-${page.kind}${page.topOverhangs?.length ? " page-overhang-top" : ""}`}
      style={{ aspectRatio: `${PAGE_WIDTH_UNITS} / ${PAGE_HEIGHT_UNITS}`, "--paper-noise": `url(${paperNoiseUrl()})` }}
      inert={!isActive}
    >
      {page.items.map((item, itemIndex) =>
        item.type === "flipPhoto" ? (
          <FlipPhoto
            key={itemIndex}
            item={item}
            stage={openFlip?.itemIndex === itemIndex ? openFlip.stage : "rest"}
            onOpen={(isKeyboardOpened) => openFlipPhoto(itemIndex, isKeyboardOpened)}
            onClose={closeFlipPhoto}
          />
        ) : (
          <PageItem key={itemIndex} item={item} />
        )
      )}
      {isFlipOpen && <div className="page-flip-backdrop" onClick={closeFlipPhoto} />}
      {isDimmed && !isFlipOpen && <div className="page-flip-backdrop" onClick={onDimmedClick} />}
      {page.pageNumber != null && page.showPageNumber && (
        <span className={`page-number page-number-${page.side || "right"}`}>{page.pageNumber}</span>
      )}
    </div>
  );
}
