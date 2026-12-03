"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUp, Check, Copy, Download, Mail, Send } from "lucide-react";
import { mailtoLink, profile, whatsappLink } from "@/content/profile";
import { compose, topics, validate, type Errors, type Topic } from "@/lib/contact";
import { GithubIcon, LinkedinIcon, WhatsappIcon } from "@/components/hud/SocialIcons";
import { useHeadingReveal } from "@/lib/reveal";
import { scrollToId } from "@/lib/scroll";
import { sound } from "@/lib/sound";
import s from "./Comms.module.css";

export function Comms() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>(topics[0]);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [copied, setCopied] = useState(false);
  useHeadingReveal(root);

  const check = () => {
    const e = validate({ name, email, message });
    setErrors(e);
    const first = (["name", "email", "message"] as const).find((k) => e[k]);
    if (first) {
      sound.play("error");
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return false;
    }
    return true;
  };

  const sendWhatsapp = (e: FormEvent) => {
    e.preventDefault();
    if (!check()) return;
    sound.play("confirm");
    window.open(whatsappLink(compose({ name, email, topic, message })), "_blank", "noopener,noreferrer");
  };

  const sendEmail = () => {
    if (!check()) return;
    sound.play("confirm");
    window.location.href = mailtoLink(`${topic}: from ${name.trim()}`, compose({ name, email, topic, message }));
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      sound.play("confirm");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const field = (k: keyof Errors) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `err-${k}` : undefined,
  });

  return (
    <section id="contact" ref={root} className={`ground-gold ${s.comms}`} aria-labelledby="contact-title">
      <div className={`wrap sect ${s.grid}`}>
        <div className={s.left}>
          <h2 id="contact-title" className={`h2 ${s.title}`} data-reveal>
            Send me the role or the project
          </h2>
          <p className={`lead ${s.lead}`}>
            WhatsApp is quickest. {profile.replyLine}
          </p>

          <ul className={s.direct}>
            <li className={s.row}>
              <span className={`readout ${s.label}`}>Email</span>
              <a href={`mailto:${profile.email}`} className={`tlink ${s.value}`}>
                {/* if the address must wrap, it wraps after the @ */}
                {profile.email.split("@")[0]}@<wbr />
                {profile.email.split("@")[1]}
              </a>
              <button type="button" className={s.mini} onClick={copyEmail} aria-label={copied ? "Email copied" : "Copy email address"}>
                {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                <span aria-hidden="true">{copied ? "Copied" : "Copy"}</span>
              </button>
            </li>
            <li className={s.row}>
              <span className={`readout ${s.label}`}>WhatsApp</span>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={`tlink ${s.value}`}>
                {profile.phoneDisplay}
              </a>
              <WhatsappIcon size={18} />
            </li>
            <li className={s.row}>
              <span className={`readout ${s.label}`}>GitHub</span>
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className={`tlink ${s.value}`}>
                {profile.githubHandle}
              </a>
              <GithubIcon size={18} />
            </li>
            <li className={s.row}>
              <span className={`readout ${s.label}`}>LinkedIn</span>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={`tlink ${s.value}`}>
                {profile.linkedinHandle}
              </a>
              <LinkedinIcon size={18} />
            </li>
            <li className={s.row}>
              <span className={`readout ${s.label}`}>Résumé</span>
              <a href={profile.resume} download={profile.resumeFile} className={`tlink ${s.value}`}>
                Download the PDF
              </a>
              <Download size={18} aria-hidden />
            </li>
          </ul>
          <p className="sr-only" aria-live="polite">
            {copied ? "Email address copied" : ""}
          </p>
        </div>

        <form ref={form} className={s.form} onSubmit={sendWhatsapp} noValidate>
          <div className={s.field}>
            <label htmlFor="c-name">Your name</label>
            <input
              id="c-name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              {...field("name")}
            />
            {errors.name && (
              <p id="err-name" className={s.error}>
                {errors.name}
              </p>
            )}
          </div>

          <div className={s.field}>
            <label htmlFor="c-email">
              Email <span className={s.optional}>(optional, for a reply by email)</span>
            </label>
            <input
              id="c-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...field("email")}
            />
            {errors.email && (
              <p id="err-email" className={s.error}>
                {errors.email}
              </p>
            )}
          </div>

          <fieldset className={s.field}>
            <legend>What is it about?</legend>
            <div className={s.topics}>
              {topics.map((t) => (
                <label key={t} className={s.topic}>
                  <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
                  <span>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.field}>
            <label htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              name="message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              {...field("message")}
            />
            {errors.message && (
              <p id="err-message" className={s.error}>
                {errors.message}
              </p>
            )}
          </div>

          <div className={s.actions}>
            <button type="submit" className="btn btn--ink">
              <Send size={17} aria-hidden />
              Send on WhatsApp
            </button>
            <button type="button" className="btn btn--line-dark" onClick={sendEmail}>
              <Mail size={17} aria-hidden />
              Send by email
            </button>
          </div>
          <p className={s.note}>Both open your own app with the message written. Nothing is stored on this site.</p>
        </form>
      </div>

    </section>
  );
}

/** The page footer, on the same gold ground as the contact section above it. */
export function Footer() {
  return (
  <footer className={`ground-gold ${s.footer}`}>
    <div className={`wrap ${s.footRow}`}>
      <p>© 2026 {profile.name}</p>
      <p>Built with Next.js 16, React 19, GSAP, Lenis and Motion</p>
      <p>No cookies, no trackers</p>
      <a
        href="#top"
        className={s.top}
        onClick={(e) => {
          e.preventDefault();
          scrollToId("top");
        }}
      >
        Back to top
        <ArrowUp size={16} aria-hidden />
      </a>
    </div>
  </footer>
  );
}
