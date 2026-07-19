import { useState } from "react";
import { api } from "../lib/api";

export default function Contact() {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    setStatus("sending");
    setErrorMsg("");
    try {
      await api.sendContactMessage(payload);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Couldn't send that — please try again or email us directly.");
    }
  };

  return (
    <section id="contact" className="section contact">
      <div className="contact__grid">
        <div>
          <span className="eyebrow">Contact Us</span>
          <h2 className="section-title">Tell us about the room that's bothering you.</h2>
          <p className="section-sub" style={{ marginTop: 16 }}>
            Send a few lines and photos if you have them. We reply within two working days
            with next steps — usually a site visit.
          </p>
          <ul className="contact__details">
            <li><span>Studio line</span><a href="tel:+919876543210">+91 98765 43210</a></li>
            <li><span>Email</span><a href="mailto:hello@verandah.studio">hello@verandah.studio</a></li>
            <li><span>Hours</span><span>Tue–Sun, 10am – 7pm</span></li>
          </ul>
        </div>

        <form className="contact__form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" type="text" required placeholder="Your full name" />
          </div>
          <div className="form-row">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required placeholder="you@email.com" />
          </div>
          <div className="form-row">
            <label htmlFor="space">Space type</label>
            <select id="space" name="space" defaultValue="Home">
              <option>Home</option>
              <option>Office</option>
              <option>Café / Restaurant</option>
              <option>Retail</option>
              <option>Other</option>
            </select>
          </div>
          <div className="form-row">
            <label htmlFor="message">Tell us about the space</label>
            <textarea id="message" name="message" rows={4} required placeholder="Rough size, location and what isn't working today" />
          </div>
          <button type="submit" className="btn primary" disabled={status === "sending" || status === "sent"}>
            {status === "sending" ? "Sending…" : status === "sent" ? "Message sent" : "Send message"}
          </button>
          {status === "sent" && (
            <p className="form-note">Thanks — we've got it. Expect a reply within two working days.</p>
          )}
          {status === "error" && (
            <p className="form-note form-note--error">{errorMsg}</p>
          )}
        </form>
      </div>
    </section>
  );
}
