import { useEffect, useRef, useState } from "react";
import RsvpForm from "../components/RsvpForm.jsx";
import { contacts, rsvp } from "../data/content.js";
import "./PageStyles.css";

export default function Rsvp() {
  const [submission, setSubmission] = useState(null);
  const confirmationRef = useRef(null);

  // Etter innsending: til toppen, og fokus på overskriften (for skjermlesere)
  useEffect(() => {
    if (submission) {
      window.scrollTo(0, 0);
      confirmationRef.current?.focus();
    }
  }, [submission]);

  if (submission) {
    const { confirmation } = rsvp;
    const anyoneAttending = submission.guests.some((guest) => guest.attending === "yes");

    return (
      <section className="rsvp-page">
        <h1 className="rsvp-page__title" ref={confirmationRef} tabIndex={-1}>
          {anyoneAttending ? confirmation.yesTitle : confirmation.noTitle}
        </h1>
        <p className="rsvp-page__text">
          {anyoneAttending ? confirmation.yesText : confirmation.noText}
        </p>

        <ul className="rsvp-summary">
          {submission.guests.map((guest, index) => (
            <li className="rsvp-summary__row" key={index}>
              <span className="rsvp-summary__name">{guest.name}</span>
              <span>{guest.attending === "yes" ? "Kommer" : "Kommer ikke"}</span>
            </li>
          ))}
        </ul>

        <p className="rsvp-page__text">{confirmation.changeText}</p>
        <ul className="rsvp-contacts">
          {contacts.map((person) => (
            <li key={person.name}>
              {person.name}:{" "}
              <a href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="rsvp-page">
      <h1 className="rsvp-page__title">{rsvp.navLabel}</h1>
      <p className="rsvp-page__deadline">{rsvp.deadline}</p>
      <p className="rsvp-page__text">{rsvp.intro}</p>
      <RsvpForm onSuccess={setSubmission} />
    </section>
  );
}