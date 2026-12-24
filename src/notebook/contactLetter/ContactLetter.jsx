import { createContext, useEffect, useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { CONTACT_LETTER } from "../constants";
import { paperNoiseUrl } from "../shared/paperNoise";
import "./contactLetter.css";

// A sheet of ruled paper, written as a letter to Ryan:
//
//   Dear Ryan,
//   (message)
//   From,
//   (name) at (email)                [Send]
//
// The notebook that shows it decides where it sits (layoutClassName): over the
// facing page of the open book, or over the page itself on a phone.

/** Opens the letter. Provided by the notebook; used by the nameplate's letter line. */
export const ContactLetterContext = createContext(() => {});

const EMPTY_LETTER = { name: "", email: "", message: "" };
const SEND_STATUS = { idle: "idle", sending: "sending", sent: "sent", error: "error" };

/**
 * What's missing from a letter, as the red notes to show: messageNote (on the
 * "From," line) and signatureNote (under the name and email), each null when fine.
 * invalidFieldName: the first field to fix, top to bottom, or null.
 */
function checkLetter(letter) {
  const isMessageMissing = !letter.message.trim();
  const isNameMissing = !letter.name.trim();
  const isEmailMissing = !letter.email.trim();
  const isEmailInvalid = !isEmailMissing && !CONTACT_LETTER.emailPattern.test(letter.email.trim());
  let signatureNote = null;
  if (isNameMissing && isEmailMissing) signatureNote = CONTACT_LETTER.nameAndEmailMissingNote;
  else if (isNameMissing) signatureNote = CONTACT_LETTER.nameMissingNote;
  else if (isEmailMissing) signatureNote = CONTACT_LETTER.emailMissingNote;
  else if (isEmailInvalid) signatureNote = CONTACT_LETTER.emailInvalidNote;
  const isEmailWrong = isEmailMissing || isEmailInvalid;
  return {
    messageNote: isMessageMissing ? CONTACT_LETTER.messageMissingNote : null,
    signatureNote,
    isNameMissing,
    isEmailWrong,
    invalidFieldName: isMessageMissing ? "message" : isNameMissing ? "name" : isEmailWrong ? "email" : null,
  };
}

const NO_PROBLEMS = { messageNote: null, signatureNote: null, isNameMissing: false, isEmailWrong: false, invalidFieldName: null };

// Pointer events stop here, so typing or clicking on the letter never drags a page.
const stopEvent = (event) => event.stopPropagation();

/** onClose: called on Escape, the close button, or a click on the dimmed book around the letter. */
export function ContactLetter({ layoutClassName, onClose }) {
  const [letter, setLetter] = useState(EMPTY_LETTER);
  const [sendStatus, setSendStatus] = useState(SEND_STATUS.idle);
  // Once Send has been pressed with something missing, the notes follow the letter as it's filled in.
  const [hasTriedSending, setHasTriedSending] = useState(false);
  const messageInput = useRef(null);
  const nameInput = useRef(null);
  const emailInput = useRef(null);
  const problems = hasTriedSending ? checkLetter(letter) : NO_PROBLEMS;

  // Start writing straight away.
  useEffect(() => messageInput.current?.focus(), []);

  // Escape puts the letter away.
  useEffect(() => {
    const handleKeyDown = (keyEvent) => keyEvent.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleInputChange = (changeEvent) => {
    const { name, value } = changeEvent.target;
    setLetter((previousLetter) => ({ ...previousLetter, [name]: value }));
    if (sendStatus !== SEND_STATUS.sending) setSendStatus(SEND_STATUS.idle); // writing again clears the note beside Send
  };

  // Sent through EmailJS (VITE_EMAILJS_* in .env), with the same template fields as the old site's contact form.
  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    if (sendStatus === SEND_STATUS.sending) return;
    const { invalidFieldName } = checkLetter(letter);
    if (invalidFieldName) {
      setHasTriedSending(true);
      ({ message: messageInput, name: nameInput, email: emailInput })[invalidFieldName].current?.focus();
      return;
    }
    setSendStatus(SEND_STATUS.sending);
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        { name: letter.name.trim(), email: letter.email.trim(), message: letter.message.trim() },
        { publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY }
      );
      setSendStatus(SEND_STATUS.sent);
      setLetter(EMPTY_LETTER);
      setHasTriedSending(false); // a fresh, empty letter: no red notes
    } catch {
      setSendStatus(SEND_STATUS.error);
    }
  };

  const statusNote = { [SEND_STATUS.sent]: CONTACT_LETTER.sentNote, [SEND_STATUS.error]: CONTACT_LETTER.errorNote }[sendStatus];

  return (
    <div
      className={`contact-letter-layer ${layoutClassName}`}
      onPointerDown={stopEvent}
      onPointerMove={stopEvent}
      onPointerUp={stopEvent}
      onPointerCancel={stopEvent}
    >
      <div className="contact-letter-backdrop" onClick={onClose} />
      <form
        className="page page-lined contact-letter"
        style={{ "--paper-noise": `url(${paperNoiseUrl()})` }}
        role="dialog"
        aria-modal="true"
        aria-label="Write Ryan a letter"
        noValidate // checkLetter's red notes replace the browser's bubbles
        onSubmit={handleSubmit}
      >
        <button type="button" className="contact-letter-close" onClick={onClose} aria-label={CONTACT_LETTER.closeLabel}>
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>

        <div className="contact-letter-body">
          <div className="contact-letter-greeting">{CONTACT_LETTER.greeting}</div>

          <textarea
            ref={messageInput}
            className="contact-letter-message"
            name="message"
            value={letter.message}
            placeholder={CONTACT_LETTER.messagePlaceholder}
            aria-label="Message"
            aria-invalid={Boolean(problems.messageNote)}
            aria-describedby={problems.messageNote ? "contact-letter-message-note" : undefined}
            required
            onChange={handleInputChange}
          />

          <div className="contact-letter-sign-off">
            <span>{CONTACT_LETTER.signOff}</span>
            <span id="contact-letter-message-note" className="contact-letter-problem" aria-live="polite">{problems.messageNote}</span>
          </div>
          <div className="contact-letter-signature">
            <input
              ref={nameInput}
              aria-invalid={problems.isNameMissing}
              aria-describedby={problems.isNameMissing ? "contact-letter-signature-note" : undefined}
              className="contact-letter-name"
              type="text"
              name="name"
              value={letter.name}
              placeholder={CONTACT_LETTER.namePlaceholder}
              aria-label="Your name"
              autoComplete="name"
              required
              onChange={handleInputChange}
            />
            <span>{CONTACT_LETTER.nameEmailJoinWord}</span>
            <input
              ref={emailInput}
              aria-invalid={problems.isEmailWrong}
              aria-describedby={problems.isEmailWrong ? "contact-letter-signature-note" : undefined}
              className="contact-letter-email"
              type="email"
              name="email"
              value={letter.email}
              placeholder={CONTACT_LETTER.emailPlaceholder}
              aria-label="Your email"
              autoComplete="email"
              required
              onChange={handleInputChange}
            />
          </div>
          <div id="contact-letter-signature-note" className="contact-letter-signature-note contact-letter-problem" aria-live="polite">
            {problems.signatureNote}
          </div>

          <div className="contact-letter-footer">
            <p className={`contact-letter-status contact-letter-status-${sendStatus}`} role="status">
              {statusNote}
            </p>
            <button type="submit" className="contact-letter-send" disabled={sendStatus === SEND_STATUS.sending}>
              <span>{sendStatus === SEND_STATUS.sending ? CONTACT_LETTER.sendingLabel : CONTACT_LETTER.sendLabel}</span>
              {/* the arrow is drawn pointing up; its box is the turned size, and the image is rotated inside it */}
              <span className="contact-letter-send-arrow" aria-hidden="true">
                <img src={CONTACT_LETTER.sendArrowSource} alt="" draggable={false} />
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
