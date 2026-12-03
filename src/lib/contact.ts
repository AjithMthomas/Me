export const topics = ["A full-time role", "A freelance site", "Something else"] as const;
export type Topic = (typeof topics)[number];
export type Fields = { name: string; email: string; message: string };
export type Errors = Partial<Record<keyof Fields, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Per-field messages that say what to do; email is optional but must look whole when given. */
export function validate(v: Fields): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Add your name so I know who to reply to.";
  if (v.email.trim() && !EMAIL.test(v.email.trim())) e.email = "This email looks incomplete. Check the part after @.";
  if (v.message.trim().length < 10) e.message = "Write a line or two about the role or the project.";
  return e;
}

/** The message as it lands in WhatsApp or the mail app. */
export function compose(v: Fields & { topic: Topic }) {
  const who = `Hi Ajith, I'm ${v.name.trim()}${v.email.trim() ? ` (${v.email.trim()})` : ""}.`;
  return `${who}\nAbout: ${v.topic}\n\n${v.message.trim()}`;
}
