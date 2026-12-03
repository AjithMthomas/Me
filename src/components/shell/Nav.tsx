"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { profile, sections, whatsappLink } from "@/content/profile";
import { useActiveSection } from "@/lib/active-section";
import { scrollToId } from "@/lib/scroll";
import { sound } from "@/lib/sound";
import { WhatsappIcon } from "@/components/hud/SocialIcons";
import s from "./Nav.module.css";

const links = sections.filter((x) => x.nav);
const hireText = "Hi Ajith, I found your portfolio and I'd like to talk.";

export function Nav() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const soundOn = useSyncExternalStore(sound.subscribe, sound.isOn, () => false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    requestAnimationFrame(() => firstLink.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    sound.play("tick");
    scrollToId(id);
  };

  return (
    <header className={s.nav} data-scrolled={scrolled || open}>
      <div className={`wrap ${s.bar}`}>
        <nav aria-label="Sections" className={s.links}>
          <ul>
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={(e) => go(e, l.id)}
                  aria-current={active === l.id ? "true" : undefined}
                  className={s.link}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.actions}>
          <button
            type="button"
            className={`${s.icon} ${s.soundBtn}`}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Turn interface sounds off" : "Turn interface sounds on"}
            onClick={() => sound.set(!soundOn)}
          >
            {soundOn ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
          </button>
          <a
            href={whatsappLink(hireText)}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn btn--primary ${s.hire}`}
            onClick={() => sound.play("open")}
          >
            <WhatsappIcon size={17} />
            <span className={s.hireLong}>Hire on WhatsApp</span>
            <span className={s.hireShort}>WhatsApp</span>
          </a>
          <button
            ref={menuBtn}
            type="button"
            className={`${s.icon} ${s.menuBtn}`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className={s.sheet}
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Menu" className="wrap">
              <ol className={s.sheetList}>
                {links.map((l, i) => (
                  <motion.li
                    key={l.id}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <a ref={i === 0 ? firstLink : undefined} href={`#${l.id}`} onClick={(e) => go(e, l.id)} className={s.sheetLink}>
                      <span className={s.sheetNum} aria-hidden>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {l.label}
                    </a>
                  </motion.li>
                ))}
              </ol>
              <div className={s.sheetFoot}>
                <a href={`mailto:${profile.email}`} className="tlink">
                  {profile.email}
                </a>
                <a href={profile.resume} download={profile.resumeFile} className="tlink">
                  Download résumé
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
