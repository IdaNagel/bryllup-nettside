import { useRef, useState } from "react";
import { submitRsvp } from "../services/rsvpService.js";
import "./RsvpForm.css";

const EMPTY_GUEST = { name: "", attending: "", phone: "", allergies: "" };

const ATTENDING_OPTIONS = [
  { value: "yes", label: "Kommer" },
  { value: "no", label: "Kommer ikke" },
];

export default function RsvpForm({ onSuccess }) {
  const [guestCount, setGuestCount] = useState(1);
  // Begge gjestene ligger alltid i state, så person 2 ikke mister det som er skrevet
  // hvis man bytter fra 2 til 1 og tilbake.
  const [guests, setGuests] = useState([{ ...EMPTY_GUEST }, { ...EMPTY_GUEST }]);
  const [status, setStatus] = useState("idle"); // idle | submitting | error
  const [errorMessage, setErrorMessage] = useState("");
  const isSubmittingRef = useRef(false);
  const honeypotRef = useRef(null);

  const isSubmitting = status === "submitting";

  function updateGuest(index, field, value) {
    setGuests((current) =>
      current.map((guest, i) => (i === index ? { ...guest, [field]: value } : guest))
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmittingRef.current) return; // stopper dobbeltklikk
    isSubmittingRef.current = true;
    setStatus("submitting");
    setErrorMessage("");

    const activeGuests = guests.slice(0, guestCount).map((guest) => ({
      name: guest.name.trim(),
      attending: guest.attending,
      phone: guest.phone.trim(),
      allergies: guest.attending === "yes" ? guest.allergies.trim() : "",
    }));

    try {
      // Spam-felle: ekte gjester ser aldri dette feltet, men roboter fyller det ut
      const result = honeypotRef.current?.value
        ? { status: "success" }
        : await submitRsvp({ guests: activeGuests });
      onSuccess({ result, guests: activeGuests });
    } catch (error) {
      setErrorMessage(error.message);
      setStatus("error");
      isSubmittingRef.current = false;
    }
  }

  return (
    <form className="rsvp-form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <fieldset className="rsvp-form__fieldset" disabled={isSubmitting}>
        <fieldset className="rsvp-form__count">
          <legend className="rsvp-form__question">Hvor mange svarer du for?</legend>
          <div className="rsvp-form__choices">
            {[1, 2].map((count) => (
              <label className="choice" key={count}>
                <input
                  className="choice__input"
                  type="radio"
                  name="guest-count"
                  value={count}
                  checked={guestCount === count}
                  onChange={() => setGuestCount(count)}
                />
                <span className="choice__label">{count === 1 ? "1 person" : "2 personer"}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {guests.slice(0, guestCount).map((guest, index) => {
          const id = `guest-${index}`;
          const isFirst = index === 0;

          return (
            <fieldset className="rsvp-form__guest" key={id}>
              <legend className="rsvp-form__legend">Person {index + 1}</legend>

              <div className="rsvp-form__field">
                <label htmlFor={`${id}-name`}>Navn</label>
                <input
                  id={`${id}-name`}
                  type="text"
                  required
                  autoComplete={isFirst ? "name" : "off"}
                  value={guest.name}
                  onChange={(e) => updateGuest(index, "name", e.target.value)}
                />
              </div>

              <fieldset className="rsvp-form__field">
                <legend className="rsvp-form__question">
                  {isFirst ? "Kommer du?" : `Kommer ${guest.name.trim() || "person 2"}?`}
                </legend>
                <div className="rsvp-form__choices">
                  {ATTENDING_OPTIONS.map((option) => (
                    <label className="choice" key={option.value}>
                      <input
                        className="choice__input"
                        type="radio"
                        name={`${id}-attending`}
                        value={option.value}
                        required
                        checked={guest.attending === option.value}
                        onChange={() => updateGuest(index, "attending", option.value)}
                      />
                      <span className="choice__label">{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="rsvp-form__field">
                <label htmlFor={`${id}-phone`}>
                  Telefonnummer{isFirst ? "" : " (valgfritt)"}
                </label>
                <input
                  id={`${id}-phone`}
                  type="tel"
                  inputMode="tel"
                  required={isFirst}
                  pattern="[+0-9 ]{8,15}"
                  title="Skriv minst 8 siffer, f.eks. 900 00 000"
                  autoComplete={isFirst ? "tel" : "off"}
                  value={guest.phone}
                  onChange={(e) => updateGuest(index, "phone", e.target.value)}
                />
              </div>

              {guest.attending !== "no" && (
                <div className="rsvp-form__field">
                  <label htmlFor={`${id}-allergies`}>Allergier eller annet vi bør vite (valgfritt)</label>
                  <textarea
                    id={`${id}-allergies`}
                    rows={3}
                    value={guest.allergies}
                    onChange={(e) => updateGuest(index, "allergies", e.target.value)}
                  />
                </div>
              )}
            </fieldset>
          );
        })}

        <div className="rsvp-form__trap" aria-hidden="true">
          <label htmlFor="rsvp-company">Firma</label>
          <input id="rsvp-company" type="text" tabIndex={-1} autoComplete="off" ref={honeypotRef} />
        </div>
      </fieldset>

      {status === "error" && (
        <p className="rsvp-form__error" role="alert">
          {errorMessage}
        </p>
      )}

      <button type="submit" className="rsvp-form__submit" disabled={isSubmitting}>
        {isSubmitting && <span className="rsvp-form__spinner" aria-hidden="true" />}
        {isSubmitting ? "Sender svaret …" : "Send svar"}
      </button>

      <p className="rsvp-form__wait" role="status">
        {isSubmitting ? "Dette kan ta noen sekunder. Ikke lukk siden." : ""}
      </p>
    </form>
  );
}