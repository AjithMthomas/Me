export const profile = {
  name: "Ajith M T",
  role: "Full stack developer",
  city: "Bengaluru",
  country: "India",
  experience: "4+ years building, 2+ years professional",
  email: "ajithmuzhayamkattil@gmail.com",
  phoneDisplay: "+91 95624 41350",
  phoneHref: "tel:+919562441350",
  whatsapp: "919562441350",
  github: "https://github.com/AjithMthomas",
  githubHandle: "AjithMthomas",
  linkedin: "https://www.linkedin.com/in/ajithmt1/",
  linkedinHandle: "ajithmt1",
  resume: "/assets/Ajith_MT_Resume-05-10-26.pdf",
  resumeFile: "Ajith_MT_Resume.pdf",
  intro: "/assets/ajith-intro.mp3",
  character: "/assets/ajith-character.webp",
  replyLine: "I usually reply within 2 hours during IST business hours.",
  availability: "Open to full stack and frontend roles, and to freelance builds",
} as const;

/** The voice intro's script, shown as captions while it plays. `from` is the share of the clip (0 to 1) where the line starts. */
export const introCaptions = [
  { from: 0, text: "Hi, I'm Ajith." },
  {
    from: 0.1,
    text: "I'm a creative full stack developer with over 2 years of professional and 4 years of overall engineering experience.",
  },
  {
    from: 0.38,
    text: "I architect high-performance web applications, scalable APIs, and robust fintech systems using Angular, React, Next.js, Node.js, and Python.",
  },
  {
    from: 0.73,
    text: "Feel free to explore my projects below, download my resume, or get in touch to collaborate!",
  },
] as const;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${profile.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function mailtoLink(subject?: string, body?: string) {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString().replace(/\+/g, "%20");
  return `mailto:${profile.email}${query ? `?${query}` : ""}`;
}

export const sections = [
  { id: "top", label: "Start", nav: false },
  { id: "pilot", label: "About", nav: false },
  { id: "work", label: "Work", nav: true },
  { id: "phones", label: "Phones", nav: false },
  { id: "cases", label: "Cases", nav: true },
  { id: "experience", label: "Experience", nav: true },
  { id: "skills", label: "Skills", nav: true },
  { id: "console", label: "Console", nav: true },
  { id: "contact", label: "Contact", nav: true },
] as const;

export type SectionId = (typeof sections)[number]["id"];
