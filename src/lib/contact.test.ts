import { describe, expect, it } from "vitest";
import { compose, validate } from "./contact";

describe("contact form", () => {
  it("asks for a name and a real message", () => {
    expect(validate({ name: " ", email: "", message: "hi" })).toEqual({
      name: expect.any(String),
      message: expect.any(String),
    });
  });

  it("lets email be blank but not half-typed", () => {
    expect(validate({ name: "Asha", email: "", message: "A frontend role in Bengaluru" })).toEqual({});
    expect(validate({ name: "Asha", email: "asha@", message: "A frontend role in Bengaluru" }).email).toBeTruthy();
  });

  it("writes the message with the sender, topic and text", () => {
    expect(compose({ name: " Asha ", email: "asha@studio.in", topic: "A freelance site", message: " A site for our cafe. " })).toBe(
      "Hi Ajith, I'm Asha (asha@studio.in).\nAbout: A freelance site\n\nA site for our cafe.",
    );
  });
});
