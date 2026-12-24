// The shape of a project ticket (TICKET in constants/pageArt.js): a ticket with its stub torn off, the
// two pieces sitting a gap apart with matching ragged edges where they tore.
//
// A ticket is laid out in its own frame first: length along x, height along y, the stub at the
// x = 0 end. orientation then turns that frame into the slot on the page:
//   "stubLeft"   across the page, stub on the left
//   "stubRight"  across the page, stub on the right
//   "stubTop"    down the page, stub at the top
//   "stubBottom" down the page, stub at the bottom
// Every number is in page units.

import { TICKET } from "../constants";

/** A repeatable random number generator: the same seed gives the same tear every time. */
function seededRandom(seed) {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/**
 * A ragged tear across height, top to bottom: how far it wanders left of a straight line at each
 * step. Each step moves a little from the last, between 0 and TICKET.tearDepthUnits.
 */
function tearCuts(seed, height) {
  const random = seededRandom(seed);
  const depth = TICKET.tearDepthUnits;
  const stepCount = Math.ceil(height / TICKET.tearStepUnits);
  let cut = depth / 2;
  return Array.from({ length: stepCount + 1 }, () => {
    cut = Math.min(depth, Math.max(0, cut + (random() - 0.5) * depth * TICKET.tearRoughness));
    return cut;
  });
}

/**
 * A rectangle's outline as points, walking clockwise from its top-left corner. tornSide
 * ("left" | "right") follows the tear (cuts), shifted left by each cut, so the stub's right edge and
 * the ticket's left edge are the same ragged line, a gap apart; the other sides are straight.
 */
function pieceOutline(left, length, height, tornSide, cuts) {
  const right = left + length;
  const stepCount = cuts.length - 1;
  const yAt = (step) => (height * step) / stepCount;
  const points = [[left, 0], [right, 0]];
  for (let step = 0; step <= stepCount; step++) points.push([tornSide === "right" ? right - cuts[step] : right, yAt(step)]);
  points.push([left, height]);
  for (let step = stepCount; step >= 0; step--) points.push([tornSide === "left" ? left - cuts[step] : left, yAt(step)]);
  return points;
}

/** Whether the ticket lies across the page (its stub on the left or right). */
export const isAcross = (orientation) => orientation === "stubLeft" || orientation === "stubRight";

/** Turns points from the ticket's own frame into the slot's frame. */
function orient(points, { length, orientation }) {
  switch (orientation) {
    case "stubRight":
      return points.map(([x, y]) => [length - x, y]);
    case "stubTop":
      return points.map(([x, y]) => [y, x]);
    case "stubBottom":
      return points.map(([x, y]) => [y, length - x]);
    default:
      return points;
  }
}

/** A box in the ticket's own frame ({ start, end } along it, the full height across) turned into the slot's frame. */
function orientBox(start, end, { length, height, orientation }) {
  switch (orientation) {
    case "stubRight":
      return { x: length - end, y: 0, width: end - start, height };
    case "stubTop":
      return { x: 0, y: start, width: height, height: end - start };
    case "stubBottom":
      return { x: 0, y: length - end, width: height, height: end - start };
    default:
      return { x: start, y: 0, width: end - start, height };
  }
}

const pathData = (points) => "M" + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L") + " Z";

export const insetBox = (box, amount) => ({ x: box.x + amount, y: box.y + amount, width: box.width - 2 * amount, height: box.height - 2 * amount });

/**
 * Everything needed to draw a ticket in its slot: { width, height } of the slot, the stub's and
 * the main part's outlines (SVG path data) and boxes, and the photo's box inside the main part.
 * ticket: { length, height, stubLength, orientation, seed }.
 */
export function ticketGeometry(ticket) {
  const { length, height, stubLength, orientation, seed } = ticket;
  const halfGap = TICKET.gapUnits / 2;
  // one tear for both pieces, so the stub's edge matches the ticket's
  const cuts = tearCuts(seed, height);
  const stubPoints = pieceOutline(0, stubLength - halfGap, height, "right", cuts);
  const mainPoints = pieceOutline(stubLength + halfGap, length - stubLength - halfGap, height, "left", cuts);
  const mainBox = orientBox(stubLength + halfGap, length, ticket);
  return {
    width: isAcross(orientation) ? length : height,
    height: isAcross(orientation) ? height : length,
    stubPath: pathData(orient(stubPoints, ticket)),
    mainPath: pathData(orient(mainPoints, ticket)),
    stubBox: orientBox(0, stubLength - halfGap, ticket),
    mainBox,
    photoBox: insetBox(mainBox, TICKET.photoInsetUnits),
  };
}

/** Which way the torn-off stub sits apart from the ticket: a small shift away from the tear, in the slot's frame. */
export function stubNudge(orientation) {
  const nudge = TICKET.stubNudgeUnits;
  switch (orientation) {
    case "stubRight":
      return { x: nudge, y: 0 };
    case "stubTop":
      return { x: 0, y: -nudge };
    case "stubBottom":
      return { x: 0, y: nudge };
    default:
      return { x: -nudge, y: 0 };
  }
}
