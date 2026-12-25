import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ContactLetterContext } from "../contactLetter/ContactLetter";
import {
  ARROW_NOTE,
  CURVED_ARROW_SOURCE,
  DRAPE_BANNER,
  EXPANDABLE_PHOTO,
  EXPANDABLE_TEXT_BOX,
  FLIP_PHOTO,
  NAMEPLATE,
  PAPER_STACK_PHOTO,
  PAGE_LAYOUT_UNITS,
  PAGE_WIDTH_UNITS,
  PAGE_HEIGHT_UNITS,
  STRIP_NOTE,
  PAGE_FONTS,
  FONT_FAMILIES,
  DEFAULT_FONT_SIZE_UNITS,
  DEFAULT_BOX_FONT_SIZE_UNITS,
  DEFAULT_PATH_STROKE_WIDTH_UNITS,
  TAPE_HEIGHT_UNITS,
  TEXT_LINE_HEIGHT,
  TICKET,
  COLORS,
} from "../constants";
import { paperNoiseUrl } from "../shared/paperNoise";
import { insetBox } from "./ticketShape";

// Renders one page as DOM. Sizes use --page-unit (one page unit), defined in
// page.css from the page's container width, so the page scales to any size.

/**
 * A picture's optional hover caption (HOVER_CAPTION in constants/pageArt.js): a handwritten label over the middle
 * of the picture, shown by page.css while its photo is hovered or focused at rest. Nothing when empty.
 * aria-hidden: the photo's own label or alt text already carries it for screen readers.
 */
function HoverCaption({ text }) {
  if (!text) return null;
  return <span className="page-hover-caption" aria-hidden="true">{text}</span>;
}

/** The class that lets a photo show (and lift for) its hover caption, or "" when it has none. */
const hoverCaptionClass = (item) => (item.hoverCaption ? " page-item-has-hover-caption" : "");

// A paper band hanging in a U across the whole page, its text written along the curve.
// One SVG in the file's own units: its viewBox is cropped to x = 0…fileLength (the page
// width), so neither the file's side padding nor its shadow can reach past the page edges.
function DrapeBannerItem({ item }) {
  const centrelineId = useId();
  const { fileViewBox, fileLength, fileSag, fileBandHeight, fontSizeToBandHeight, letterSpacingUnits, baselineShiftEm } = DRAPE_BANNER;
  // A quadratic curve dips halfway to its control point, so the control sits at twice the sag.
  const centrelinePath = `M 0 0 Q ${fileLength / 2} ${2 * fileSag} ${fileLength} 0`;
  return (
    <svg
      className="page-drape-banner"
      style={{ "--item-y": item.y }}
      viewBox={`0 ${fileViewBox.top} ${fileLength} ${fileViewBox.height}`}
      role="img"
      aria-label={item.text}
    >
      <image href={DRAPE_BANNER.source(item.color)} x={fileViewBox.left} y={fileViewBox.top} width={fileViewBox.width} height={fileViewBox.height} />
      <path id={centrelineId} d={centrelinePath} fill="none" />
      <text fontSize={fileBandHeight * fontSizeToBandHeight} letterSpacing={letterSpacingUnits} fill={item.textColor || COLORS.bannerText} dy={`${baselineShiftEm}em`} aria-hidden="true">
        <textPath href={`#${centrelineId}`} startOffset="50%" textAnchor="middle">
          {item.text}
        </textPath>
      </text>
    </svg>
  );
}

// A pen-drawn ribbon folded into a Z (EDUCATION_DOUBLE_BANNER), each band's text centred on it.
// Drawn in a page-sized SVG in page units (the file's units are page units too), so whatever
// reaches past the page edges is cut off.
function DoubleBannerItem({ item }) {
  const { fileViewBox, fileBandHeight, bands, x, y } = item;
  return (
    <svg
      className="page-double-banner"
      viewBox={`0 0 ${PAGE_WIDTH_UNITS} ${PAGE_HEIGHT_UNITS}`}
      role="img"
      aria-label={bands.map((band) => band.text).join(" ")}
      style={item.font ? { "--double-banner-font": FONT_FAMILIES[item.font] } : undefined} // a FONT_FAMILIES key; the title font if unset
    >
      <image href={item.source} x={x + fileViewBox.left} y={y + fileViewBox.top} width={fileViewBox.width} height={fileViewBox.height} />
      {bands.map((band) => (
        <text
          key={band.text}
          x={x + band.left + band.length / 2}
          y={y + band.top + fileBandHeight / 2}
          textAnchor="middle"
          fontSize={item.fontSize}
          fontWeight={item.fontWeight}
          letterSpacing={DRAPE_BANNER.letterSpacingUnits}
          fill={item.textColor || COLORS.bannerText}
          dy={`${DRAPE_BANNER.baselineShiftEm}em`}
          aria-hidden="true"
        >
          {band.text}
        </text>
      ))}
    </svg>
  );
}

// A banner image with its text written along a curve, both in the image file's own units
// (viewBox = fileViewBox), so the text bends with the banner at any size.
function CurvedBannerItem({ item, positionStyle }) {
  const centrelineId = useId();
  const { fileViewBox } = item;
  return (
    <svg
      className="page-item page-curved-banner"
      style={positionStyle}
      viewBox={`${fileViewBox.left} ${fileViewBox.top} ${fileViewBox.width} ${fileViewBox.height}`}
      role="img"
      aria-label={item.text}
    >
      <image href={item.source} x={fileViewBox.left} y={fileViewBox.top} width={fileViewBox.width} height={fileViewBox.height} />
      <path id={centrelineId} d={item.centrelinePath} fill="none" />
      <text fontSize={item.fileFontSize} fill={item.textColor || COLORS.textBoxHeading} dy={`${DRAPE_BANNER.baselineShiftEm}em`} aria-hidden="true">
        <textPath href={`#${centrelineId}`} startOffset="50%" textAnchor="middle">
          {item.text}
        </textPath>
      </text>
    </svg>
  );
}

/**
 * A project ticket (TICKET) with its stub torn off: both cream pieces with their dotted borders,
 * and the stub's writing. The screenshot is a separate flip photo laid over the ticket's photo box
 * (see projectTickets in notebookPages.js), so it opens like the other photos.
 * Drawn in page units: the SVG's viewBox is the slot (geometry.width × geometry.height).
 */
function TicketItem({ item }) {
  const filterIdBase = useId().replace(/[^a-zA-Z0-9_-]/g, ""); // url(#…) needs a plain id
  const shadowId = `${filterIdBase}-shadow`;
  const grainId = `${filterIdBase}-grain`;
  const { geometry, stubTilt, stubNudge, colorName } = item;
  const { shadow } = TICKET;
  const borderColor = COLORS[TICKET.colors[colorName].border];
  const stubCenterX = geometry.stubBox.x + geometry.stubBox.width / 2;
  const stubCenterY = geometry.stubBox.y + geometry.stubBox.height / 2;
  const dottedBorder = (box) => {
    const border = insetBox(box, TICKET.borderInsetUnits);
    return <rect x={border.x} y={border.y} width={border.width} height={border.height} fill="none" stroke={borderColor} strokeWidth={TICKET.borderStrokeUnits} strokeDasharray={TICKET.borderDash} />;
  };
  const piece = (path, box) => (
    <>
      <path d={path} fill={COLORS.ticketPaper} filter={`url(#${shadowId})`} />
      <path d={path} fill="#000" filter={`url(#${grainId})`} opacity={TICKET.grainOpacity} />
      {dottedBorder(box)}
    </>
  );
  const labelBox = insetBox(geometry.stubBox, TICKET.stubPaddingUnits);
  return (
    <div className="page-item page-ticket" style={{ "--item-x": item.x, "--item-y": item.y, "--item-width": geometry.width, "--item-height": geometry.height, "--item-rotation": item.rotation || 0 }}>
      <svg className="page-ticket-paper" viewBox={`0 0 ${geometry.width} ${geometry.height}`} aria-hidden="true">
        <defs>
          <filter id={shadowId} x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx={shadow.offsetXUnits} dy={shadow.offsetYUnits} stdDeviation={shadow.blurUnits} floodColor={COLORS.ink} floodOpacity={shadow.opacity} />
          </filter>
          <filter id={grainId} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0" result="speckle" />
            <feComposite in="speckle" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        {piece(geometry.mainPath, geometry.mainBox)}
        <g transform={`translate(${stubNudge.x} ${stubNudge.y}) rotate(${stubTilt} ${stubCenterX} ${stubCenterY})`}>{piece(geometry.stubPath, geometry.stubBox)}</g>
      </svg>
      <div
        className="page-ticket-stub-label"
        style={{
          "--label-x": labelBox.x,
          "--label-y": labelBox.y,
          "--label-width": labelBox.width,
          "--label-height": labelBox.height,
          "--label-shift-x": stubNudge.x,
          "--label-shift-y": stubNudge.y,
          "--label-rotation": stubTilt,
          "--ticket-name-color": COLORS.ticketName,
          "--ticket-name-font-size": TICKET.nameFontSizeUnits,
        }}
      >
        <span className="page-ticket-name">{item.name}</span>
      </div>
    </div>
  );
}

// Sticky-note paper cut into an arrow, with one line of handwriting between its sticky
// strip and its point. pointsLeft mirrors the paper (its viewBox padding is even on both
// sides, so the note stays in place) and moves the text area to match.
function ArrowNoteItem({ item, positionStyle }) {
  const { fileViewBox, fileNoteWidth, fileNoteHeight, fileAdhesiveWidth, filePointLength, fontSizeToNoteHeight } = ARROW_NOTE;
  const scale = item.width / fileNoteWidth;
  const textLeft = item.pointsLeft ? filePointLength : fileAdhesiveWidth;
  return (
    <div
      className={`page-item page-arrow-note${item.pointsLeft ? " page-arrow-note-points-left" : ""}`}
      style={{
        ...positionStyle,
        "--item-height": fileNoteHeight * scale,
        "--arrow-note-paper-left": fileViewBox.left * scale,
        "--arrow-note-paper-top": fileViewBox.top * scale,
        "--arrow-note-paper-width": fileViewBox.width * scale,
        "--arrow-note-text-left": textLeft * scale,
        "--arrow-note-text-width": (fileNoteWidth - fileAdhesiveWidth - filePointLength) * scale,
        "--arrow-note-font-size": fileNoteHeight * scale * fontSizeToNoteHeight,
      }}
    >
      <img className="page-arrow-note-paper" src={ARROW_NOTE.source(item.color)} alt="" draggable={false} />
      <span className="page-arrow-note-text">{item.text}</span>
    </div>
  );
}

// A plain strip of sticky-note paper, item.width × item.height, with one line of writing
// between its sticky strip and its right end. The art comes in several lengths: the one whose
// proportions are closest to the strip's is used, stretched by the small remainder.
function StripNoteItem({ item, positionStyle }) {
  const { fileLengths, fileNoteHeight, filePadding, fileAdhesiveWidth, fontSizeToNoteHeight } = STRIP_NOTE;
  const wantedLength = (item.width / item.height) * fileNoteHeight;
  const fileLength = fileLengths.reduce((closest, length) =>
    Math.abs(length - wantedLength) < Math.abs(closest - wantedLength) ? length : closest);
  const horizontalScale = item.width / fileLength;
  const verticalScale = item.height / fileNoteHeight;
  return (
    <div
      className="page-item page-strip-note"
      style={{
        ...positionStyle,
        "--item-height": item.height,
        "--strip-note-paper-left": -filePadding * horizontalScale,
        "--strip-note-paper-top": -filePadding * verticalScale,
        "--strip-note-paper-width": (fileLength + 2 * filePadding) * horizontalScale,
        "--strip-note-paper-height": (fileNoteHeight + 2 * filePadding) * verticalScale,
        "--strip-note-text-left": fileAdhesiveWidth * horizontalScale,
        "--strip-note-font-size": item.height * fontSizeToNoteHeight,
      }}
    >
      <img className="page-strip-note-paper" src={STRIP_NOTE.source(item.color, fileLength)} alt="" draggable={false} />
      <span className="page-strip-note-text">{item.text}</span>
    </div>
  );
}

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

// "400 40px 'Fishes Friends', system-ui, sans-serif" → weight / size / family as inline styles, the size in page units.
function fontStyleFor(font, fontSize) {
  const fontText = PAGE_FONTS[font || "text"].replace("{size}", fontSize || DEFAULT_FONT_SIZE_UNITS);
  const [, fontWeight, fontSizeUnits, fontFamily] = fontText.match(/^(?:(\d+) )?(\d+)px (.+)$/);
  return { fontFamily, fontWeight: fontWeight || 400, fontSize: `calc(${fontSizeUnits} * var(--page-unit))` };
}

/**
 * What a text box holds: a title-font heading and body text, a
 * two-column table of label / value rows, or a checklist.
 */
function TextBoxContent({ item }) {
  // headingFontSize (page units) overrides the shared heading size for this box only;
  // headingFont (a PAGE_FONTS key) swaps the title font for another family and weight
  const headingFontStyle = item.headingFont ? fontStyleFor(item.headingFont) : null;
  const headingStyle = {
    ...(item.headingColor && { background: item.headingColor }),
    ...(item.headingFontSize && { "--page-text-box-heading-font-size": item.headingFontSize }),
    ...(headingFontStyle && { fontFamily: headingFontStyle.fontFamily, fontWeight: headingFontStyle.fontWeight }),
  };
  return (
    <>
      {item.heading && (
        // headingColor: the heading is written on a coloured tab, like a subject divider
        <div className={`page-text-box-heading${item.headingColor ? " page-text-box-heading-tab" : ""}`} style={headingStyle}>
          {item.heading}
        </div>
      )}
      {/* glowsTextOnHover: the body text glows while the pointer is over it, like the hoverable rows */}
      {item.text && <div className={`page-text-box-body${item.glowsTextOnHover ? " page-text-box-body-hoverable" : ""}`}>{item.text}</div>}
      {item.checklist?.length > 0 && (
        <table className={`page-text-box-table page-checklist${item.isCompactChecklist ? " page-checklist-compact" : ""}${item.highlightsRowOnHover ? " page-text-box-table-hoverable" : ""}`}>
          <tbody>
            {item.checklist.map((task) => (
              <tr key={task.text} className={task.done ? "page-checklist-done" : undefined}>
                <td className="page-checklist-box-cell">
                  {item.isBulletedList ? (
                    // isBulletedList: a plain inked dot instead of a box, for lists that aren't to-dos
                    <span className="page-checklist-bullet" aria-hidden="true" />
                  ) : (
                    // a hand-drawn box, with a check that pokes out past it when done
                    <span className="page-checklist-box" role="img" aria-label={task.done ? "done" : "not done"}>
                      {task.done && (
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M2.5 8.5 L6.5 13 L17 0" />
                        </svg>
                      )}
                    </span>
                  )}
                </td>
                <td>{task.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {item.hasMoreArrow && (
        // under a shortened list: an arrow pointing on to the rest, with an optional label
        <div className="page-text-box-more">
          {item.moreLabel && <span>{item.moreLabel}</span>}
          <img className="page-text-box-more-arrow" src={CURVED_ARROW_SOURCE} alt="" draggable={false} />
        </div>
      )}
      {item.rows?.length > 0 && (
        <table className={`page-text-box-table${item.isStacked ? " page-text-box-table-stacked" : ""}${item.highlightsRowOnHover ? " page-text-box-table-hoverable" : ""}`}>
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
    </>
  );
}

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
            <img src={item.src} alt={item.hoverCaption || ""} draggable={false} style={imageHeightStyle} />
          ) : (
            // No image yet: a grey placeholder the same size the photo will be.
            <div className="page-photo-placeholder" style={imageHeightStyle}>{item.placeholderLabel || "photo"}</div>
          )}
          <HoverCaption text={item.hoverCaption} />
        </>
      );
      return item.href ? (
        <a className={`page-item page-photo${hoverCaptionClass(item)}`} style={positionStyle} href={item.href} target="_blank" rel="noreferrer" draggable={false}>{photoContent}</a>
      ) : (
        <figure className={`page-item page-photo${hoverCaptionClass(item)}`} style={positionStyle}>{photoContent}</figure>
      );
    }
    case "tape":
      return <div className="page-item page-tape" style={{ ...positionStyle, "--item-height": item.height || TAPE_HEIGHT_UNITS, background: item.color }} />;
    case "note":
      return (
        <div className="page-item page-note" style={{ ...positionStyle, "--item-height": item.height, background: item.color }}>
          {item.text}
        </div>
      );
    case "text": {
      // subtext: an optional second line in its own font (e.g. a date under a role).
      // isVerticallyCentered: y is the middle of the text, so wrapped lines grow up and down evenly
      return (
        <div
          className={`page-item page-text ${item.isVerticallyCentered ? "page-text-vertically-centered" : ""}`}
          style={{
            ...positionStyle,
            ...fontStyleFor(item.font, item.fontSize),
            lineHeight: TEXT_LINE_HEIGHT,
            color: item.color,
            textAlign: item.align || "left",
          }}
        >
          {item.text}
          {item.subtext && <div style={fontStyleFor(item.subtextFont, item.subtextFontSize)}>{item.subtext}</div>}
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
      // A hand-drawn image (arrow, star…). mirrored flips it left-right; flippedVertically flips it upside down; gray tints it pencil grey.
      return (
        <img
          className={`page-item page-doodle${item.mirrored ? " page-doodle-mirrored" : ""}${item.flippedVertically ? " page-doodle-flipped-vertically" : ""}${item.gray ? " page-doodle-gray" : ""}`}
          style={positionStyle}
          src={item.src}
          alt=""
          draggable={false}
        />
      );
    case "textBox":
      // A paper card with a title-font heading and body text, a
      // two-column table of label / value rows, or a checklist.
      return (
        <div className={`page-item page-text-box${item.isRounded ? " page-text-box-rounded" : ""}`} style={{ ...positionStyle, "--item-height": item.height }}>
          <TextBoxContent item={item} />
        </div>
      );
    case "nameplate":
      return <NameplateItem item={item} positionStyle={positionStyle} />;
    case "curvedBanner":
      return <CurvedBannerItem item={item} positionStyle={positionStyle} />;
    case "doubleBanner":
      return <DoubleBannerItem item={item} />;
    case "drapeBanner":
      // Spans the whole page width; only y is used.
      return <DrapeBannerItem item={item} />;
    case "arrowNote":
      return <ArrowNoteItem item={item} positionStyle={positionStyle} />;
    case "stripNote":
      return <StripNoteItem item={item} positionStyle={positionStyle} />;
    case "ticket":
      return <TicketItem item={item} />;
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
// A paper stack closes in two steps, one after the other: the paper shrinks home, then the photo lands on it.
const PAPER_STACK_CLOSE_DURATION_MS = PAPER_STACK_PHOTO.expandDurationMs + PAPER_STACK_PHOTO.liftDurationMs;
const closeDurationFor = (item) => (item?.variant === "paperStack" ? PAPER_STACK_CLOSE_DURATION_MS : FLIP_CLOSE_DURATION_MS);

// Links on the card open without closing it.
const stopEvent = (event) => event.stopPropagation();

/**
 * Tech tags in rows that fit across the card, in order. Widths are estimated
 * from letter counts.
 */
function splitTechIntoRows(tech) {
  const unitsPerLetter = PAGE_LAYOUT_UNITS.flipBackTechFontSize * FLIP_PHOTO.techCharacterWidthEm;
  const tagFrameUnits = 2 * (PAGE_LAYOUT_UNITS.flipBackTechPaddingX + PAGE_LAYOUT_UNITS.flipBackBorderWidth);
  const availableUnits = FLIP_PHOTO.grownWidthUnits - 2 * PAGE_LAYOUT_UNITS.flipBackPadding;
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

const EMPTY_TECH_LINES = { rowLines: [], branches: [] };

/**
 * Where the tech tree's lines go, in pixels, from the rendered tags. Each row's
 * line runs between its outer tags' centres. A row after the first hangs from a
 * branch dropped from between the first two tags of the row above (or from the
 * middle of a lone tag), and its line reaches over to meet that branch.
 */
function measureTechLines(tree) {
  const rows = [...tree.querySelectorAll(".flip-back-tech-row")];
  const firstTag = rows[0]?.firstElementChild;
  if (!firstTag) return EMPTY_TECH_LINES;
  const borderWidth = parseFloat(getComputedStyle(firstTag).borderTopWidth) || 0;
  const tagCentre = (tag) => tag.offsetLeft + tag.offsetWidth / 2;
  const rowLines = [];
  const branches = [];
  rows.forEach((row, rowIndex) => {
    const tags = [...row.children];
    let lineLeft = tagCentre(tags[0]);
    let lineRight = tagCentre(tags[tags.length - 1]);
    if (rowIndex > 0) {
      const rowAbove = rows[rowIndex - 1];
      const tagsAbove = [...rowAbove.children];
      const branchXInRowAbove = tagsAbove.length > 1
        ? (tagsAbove[0].offsetLeft + tagsAbove[0].offsetWidth + tagsAbove[1].offsetLeft) / 2
        : tagCentre(tagsAbove[0]);
      const branchX = rowAbove.offsetLeft + branchXInRowAbove;
      branches.push({ left: branchX, top: rowAbove.offsetTop, height: row.offsetTop - rowAbove.offsetTop + borderWidth });
      const branchXInRow = branchX - row.offsetLeft;
      lineLeft = Math.min(lineLeft, branchXInRow);
      lineRight = Math.max(lineRight, branchXInRow);
    }
    rowLines.push({ left: lineLeft, width: lineRight - lineLeft });
  });
  return { rowLines, branches };
}

/**
 * Tech tags in rows, each tag hanging from its row's line on a short stem with
 * a dot. Lower rows branch off the row above from between its first two tags.
 * The lines depend on how wide the tags render, so they are measured after
 * layout, and again whenever a tag or the tree changes size.
 */
function TechTree({ techRows }) {
  const treeRef = useRef(null);
  const [techLines, setTechLines] = useState(EMPTY_TECH_LINES);
  const rowsKey = techRows.map((row) => row.join()).join("|");

  useLayoutEffect(() => {
    const tree = treeRef.current;
    const updateLines = () => {
      const measuredLines = measureTechLines(tree);
      setTechLines((previousLines) => (JSON.stringify(previousLines) === JSON.stringify(measuredLines) ? previousLines : measuredLines));
    };
    updateLines();
    const resizeObserver = new ResizeObserver(updateLines);
    resizeObserver.observe(tree);
    tree.querySelectorAll(".flip-back-tech-row > li").forEach((tag) => resizeObserver.observe(tag));
    return () => resizeObserver.disconnect();
  }, [rowsKey]);

  return (
    <div ref={treeRef} className="flip-back-tech" role="group" aria-label="Technologies">
      {techRows.map((row, rowIndex) => {
        const rowLine = techLines.rowLines[rowIndex];
        const rowStyle = rowLine && { "--tech-line-left": `${rowLine.left}px`, "--tech-line-width": `${rowLine.width}px` };
        return (
          <ul key={row.join()} className="flip-back-tech-row" style={rowStyle}>
            {row.map((technology) => (
              <li key={technology}>
                <span className="flip-back-tech-dot" aria-hidden="true" />
                {technology}
              </li>
            ))}
          </ul>
        );
      })}
      {techLines.branches.map((branch) => (
        <span
          key={`${branch.left},${branch.top}`}
          className="flip-back-tech-branch"
          aria-hidden="true"
          style={{ left: `${branch.left}px`, top: `${branch.top}px`, height: `${branch.height}px` }}
        />
      ))}
    </div>
  );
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
      {techRows.length > 0 && <TechTree techRows={techRows} />}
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
 * variant "paperStack": no flip; the details are on a sheet under the photo, which
 * lifts away before the sheet grows (see PAPER_STACK_PHOTO).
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
  const isPaperStack = item.variant === "paperStack";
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
  // what's on the photo's face, the same in both layouts
  const frontContent = isSticky ? (
    <div className="sticky-front-title">{item.label}</div>
  ) : item.src ? (
    <img ref={imageElement} className={item.photoFit === "contain" ? "page-flip-photo-image-contain" : undefined} style={item.photoBackground ? { background: item.photoBackground } : undefined} src={item.src} alt="" draggable={false} onLoad={measureImage} />
  ) : (
    <div className="page-photo-placeholder">{item.label}</div>
  );
  return (
    <div
      className={`page-item page-flip-photo page-flip-photo-${stage}${isFramed ? "" : " page-flip-photo-frameless"}${item.collageSlot ? " page-flip-photo-collage" : ""}${isSticky ? " page-flip-photo-sticky" : ""}${item.isOnTicket ? " page-flip-photo-on-ticket" : ""}${isPaperStack ? " page-flip-photo-paper-stack" : ""}${hoverCaptionClass(item)}`}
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
      {isPaperStack ? (
        <>
          {/* the details, on a sheet tucked under the photo; it grows to the middle once the photo has lifted away */}
          <div className="paper-stack-sheet" aria-hidden={!isOpen}>
            <FlipPhotoBack back={item.back} isInteractive={isOpen} />
          </div>
          <div className="page-flip-photo-face page-flip-photo-front paper-stack-photo" aria-hidden={isOpen}>
            {frontContent}
          </div>
        </>
      ) : (
        <div className="page-flip-photo-card">
          <div className="page-flip-photo-face page-flip-photo-front" aria-hidden={isOpen}>
            {frontContent}
          </div>
          <div className="page-flip-photo-face page-flip-photo-back" aria-hidden={!isOpen}>
            {isSticky ? <StickyBack back={item.back} /> : <FlipPhotoBack back={item.back} isInteractive={isOpen} />}
          </div>
        </div>
      )}
      {item.connector && <Connector connector={item.connector} source={item.connector.frontSource || item.connector.source} />}
      <HoverCaption text={item.hoverCaption} />
    </div>
  );
}

/**
 * A text box that, on click, straightens and scales up to the middle of the
 * page; its layout stays the same, only bigger. stage: "rest" | "open" |
 * "closing", as for FlipPhoto, and the page (PageDom) owns it the same way.
 *
 * item.openContent (optional): fields that replace the item's while it is open,
 * such as a longer checklist and a wider layout width. The box is then as tall
 * as that content needs: it is measured before the browser paints, so it can
 * be centred and scaled to fit the page.
 */
function ExpandableTextBox({ item, stage, onOpen, onClose }) {
  const isOpen = stage === "open";
  const boxElement = useRef(null);
  const [openHeightUnits, setOpenHeightUnits] = useState(null);
  const hasOpenContent = isOpen && Boolean(item.openContent);
  const shownItem = hasOpenContent ? { ...item, ...item.openContent } : item;
  useLayoutEffect(() => {
    if (!hasOpenContent) {
      setOpenHeightUnits(null);
      return;
    }
    const element = boxElement.current;
    const pixelsPerUnit = element.offsetWidth / shownItem.width;
    setOpenHeightUnits(element.offsetHeight / pixelsPerUnit);
  }, [hasOpenContent, shownItem.width]);
  const height = hasOpenContent ? openHeightUnits ?? item.height : item.height;
  const scale = Math.min(EXPANDABLE_TEXT_BOX.grownWidthUnits / shownItem.width, EXPANDABLE_TEXT_BOX.maximumGrownHeightUnits / height);
  const style = {
    "--item-x": item.x,
    "--item-y": item.y,
    "--item-width": shownItem.width,
    "--item-height": height,
    "--item-rotation": isOpen ? 0 : item.rotation || 0,
    // open: move the box's centre to the page's centre, then scale it up about that centre
    "--expand-shift-x": isOpen ? PAGE_WIDTH_UNITS / 2 - (item.x + shownItem.width / 2) : 0,
    "--expand-shift-y": isOpen ? PAGE_HEIGHT_UNITS / 2 - (item.y + height / 2) : 0,
    "--expand-scale": isOpen ? scale : 1,
    // open content is as tall as it needs until measured
    height: hasOpenContent && openHeightUnits === null ? "auto" : undefined,
  };
  const activate = (isKeyboard) => (stage === "rest" ? onOpen(isKeyboard) : isOpen && onClose());
  const handleKeyDown = (keyEvent) => {
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      activate(true);
    }
  };
  return (
    <div
      ref={boxElement}
      className={`page-item page-text-box page-text-box-expandable page-text-box-expandable-${stage}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={isOpen ? `${item.heading || item.label}, enlarged. Press Escape or click to shrink` : `${item.heading || item.label}: show larger`}
      onClick={() => activate(false)}
      onKeyDown={handleKeyDown}
    >
      <TextBoxContent item={shownItem} />
    </div>
  );
}

/**
 * A framed photo that, on click, straightens and scales up to the middle of the
 * page, frame and all. stage: "rest" | "open" | "closing", as for FlipPhoto,
 * and the page (PageDom) owns it the same way.
 */
function ExpandablePhoto({ item, stage, onOpen, onClose }) {
  const isOpen = stage === "open";
  // item.height counts only the image; the frame adds its padding above and below
  const outerHeight = item.height + 2 * PAGE_LAYOUT_UNITS.photoPadding;
  const scale = Math.min(EXPANDABLE_PHOTO.grownWidthUnits / item.width, EXPANDABLE_PHOTO.maximumGrownHeightUnits / outerHeight);
  const style = {
    "--item-x": item.x,
    "--item-y": item.y,
    "--item-width": item.width,
    "--item-rotation": isOpen ? 0 : item.rotation || 0,
    // open: move the photo's centre to the page's centre, then scale it up about that centre
    "--expand-shift-x": isOpen ? PAGE_WIDTH_UNITS / 2 - (item.x + item.width / 2) : 0,
    "--expand-shift-y": isOpen ? PAGE_HEIGHT_UNITS / 2 - (item.y + outerHeight / 2) : 0,
    "--expand-scale": isOpen ? scale : 1,
  };
  const activate = (isKeyboard) => (stage === "rest" ? onOpen(isKeyboard) : isOpen && onClose());
  const handleKeyDown = (keyEvent) => {
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      activate(true);
    }
  };
  const label = item.hoverCaption || "Photo";
  const imageHeightStyle = { height: `calc(${item.height} * var(--page-unit))` };
  return (
    <figure
      className={`page-item page-photo page-photo-expandable page-photo-expandable-${stage}${hoverCaptionClass(item)}`}
      style={style}
      role="button"
      tabIndex={0}
      aria-expanded={isOpen}
      aria-label={isOpen ? `${label}, enlarged. Press Escape or click to shrink` : `${label}: show larger`}
      onClick={() => activate(false)}
      onKeyDown={handleKeyDown}
    >
      {item.src ? (
        <img src={item.src} alt={item.hoverCaption || ""} draggable={false} style={imageHeightStyle} />
      ) : (
        // No image yet: a grey placeholder the same size the photo will be.
        <div className="page-photo-placeholder" style={imageHeightStyle}>{item.placeholderLabel || "photo"}</div>
      )}
      <HoverCaption text={item.hoverCaption} />
    </figure>
  );
}

/** The parts of a page that open over it: flip photos, expandable text boxes and expandable photos. */
const OPENABLE_ITEM_COMPONENTS = { flipPhoto: FlipPhoto };
// item types that open only when marked isExpandable
const EXPANDABLE_ITEM_COMPONENTS = { textBox: ExpandableTextBox, photo: ExpandablePhoto };
const openableComponentFor = (item) => (item.isExpandable ? EXPANDABLE_ITEM_COMPONENTS[item.type] : OPENABLE_ITEM_COMPONENTS[item.type]);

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
    closeTimer.current = setTimeout(() => setOpenFlip(null), closeDurationFor(page.items[openFlip.itemIndex]));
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

  // Scale the fixed-size content (.page-content) to the page's width, before the first paint and on every resize.
  useLayoutEffect(() => {
    const page = pageElement.current;
    const updateContentScale = () => page.style.setProperty("--page-content-scale", page.clientWidth / PAGE_WIDTH_UNITS);
    updateContentScale();
    const resizeObserver = new ResizeObserver(updateContentScale);
    resizeObserver.observe(page);
    return () => resizeObserver.disconnect();
  }, []);

  return (
    <div
      ref={pageElement}
      className={`page page-${page.kind}${page.topOverhangs?.length ? " page-overhang-top" : ""}`}
      style={{ aspectRatio: `${PAGE_WIDTH_UNITS} / ${PAGE_HEIGHT_UNITS}`, "--paper-noise": `url(${paperNoiseUrl()})` }}
      inert={!isActive}
    >
      <div className="page-content">
        {page.items.map((item, itemIndex) => {
          const OpenableItem = openableComponentFor(item);
          return OpenableItem ? (
            <OpenableItem
              key={itemIndex}
              item={item}
              stage={openFlip?.itemIndex === itemIndex ? openFlip.stage : "rest"}
              onOpen={(isKeyboardOpened) => openFlipPhoto(itemIndex, isKeyboardOpened)}
              onClose={closeFlipPhoto}
            />
          ) : (
            <PageItem key={itemIndex} item={item} />
          );
        })}
        {isFlipOpen && <div className="page-flip-backdrop" onClick={closeFlipPhoto} />}
        {isDimmed && !isFlipOpen && <div className="page-flip-backdrop" onClick={onDimmedClick} />}
        {page.pageNumber != null && page.showPageNumber && (
          <span className={`page-number page-number-${page.side || "right"}`}>{page.pageNumber}</span>
        )}
      </div>
    </div>
  );
}
