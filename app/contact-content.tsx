"use client";

import { useState, type FormEvent } from "react";
import {
  LuArrowUpRight,
  LuCheck,
  LuCopy,
  LuGithub,
  LuInstagram,
  LuLinkedin,
  LuMail,
} from "react-icons/lu";

const CONTACT_EMAIL = "vikriardiansyah3162@gmail.com";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    handle: "github.com/vikri546",
    href: "https://github.com/vikri546",
    Icon: LuGithub,
  },
  {
    label: "LinkedIn",
    handle: "linkedin.com/in/vikri-ardiansyah",
    href: "https://linkedin.com/in/vikri-ardiansyah",
    Icon: LuLinkedin,
  },
  {
    label: "Instagram",
    handle: "@ardnsyh3162",
    href: "https://instagram.com/ardnsyh3162",
    Icon: LuInstagram,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactContent() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{
    kind: "error" | "opened";
    text: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus({
        kind: "error",
        text: `Copy unavailable — reach me at ${CONTACT_EMAIL}.`,
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus({
        kind: "error",
        text: "Please fill in your name, email, and message.",
      });
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus({
        kind: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `${trimmedMessage}\n\n— ${trimmedName} (${trimmedEmail})`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    setStatus({
      kind: "opened",
      text: "Opening your mail app — or copy the email on the left.",
    });
  };

  return (
    <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center pt-6 pb-4 sm:pt-8 lg:pt-8 lg:pb-4">
      <div className="my-auto grid w-full max-w-5xl grid-cols-1 gap-10 px-6 sm:px-12 md:px-16 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col gap-7 lg:col-span-5">
          <div data-contact-reveal className="space-y-3 will-change-transform">
            <h3 className="font-sans text-xs font-normal tracking-[0.22em] text-zinc-950/70 uppercase">
              Let&apos;s Build Something
            </h3>
            <p className="max-w-sm font-sans text-base leading-relaxed font-normal text-zinc-950">
              Got a project, collaboration, or just want to talk code, games, or
              music? Drop a line and I&apos;ll get back to you.
            </p>
          </div>

          <div data-contact-reveal className="will-change-transform">
            <h3 className="mb-2 font-sans text-xs font-normal tracking-[0.22em] text-zinc-950/70 uppercase">
              Direct
            </h3>
            <div className="flex items-center justify-between gap-3 border-b border-zinc-950/25 py-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex min-w-0 items-center gap-2.5 font-sans text-[15px] font-normal text-zinc-950 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
              >
                <LuMail
                  aria-hidden="true"
                  className="h-[18px] w-[18px] shrink-0"
                />
                <span className="truncate">{CONTACT_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copied ? "Email copied" : "Copy email address"}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-950/40 px-3 py-1 font-sans text-xs font-normal text-zinc-950 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
              >
                {copied ? (
                  <>
                    <LuCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <LuCopy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div data-contact-reveal className="will-change-transform">
            <h3 className="mb-2 font-sans text-xs font-normal tracking-[0.22em] text-zinc-950/70 uppercase">
              Elsewhere
            </h3>
            <ul>
              {SOCIAL_LINKS.map(({ label, handle, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 border-b border-zinc-950/20 py-3 font-sans text-[15px] font-normal text-zinc-950 transition-colors hover:border-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        aria-hidden="true"
                        className="h-[18px] w-[18px] shrink-0"
                      />
                      <span>{label}</span>
                      <span className="hidden truncate text-xs text-zinc-950/60 sm:inline">
                        {handle}
                      </span>
                    </span>
                    <LuArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form
          data-contact-reveal
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5 will-change-transform lg:col-span-7"
        >
          <h3 className="font-sans text-xs font-normal tracking-[0.22em] text-zinc-950/70 uppercase">
            Send a Note
          </h3>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-name"
                className="font-sans text-xs font-normal tracking-[0.14em] text-zinc-950/75 uppercase"
              >
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (status) setStatus(null);
                }}
                placeholder="Your name"
                className="w-full border-0 border-b border-zinc-950/35 bg-transparent py-2.5 font-sans text-[15px] font-normal text-zinc-950 transition-colors placeholder:text-zinc-950/45 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-email"
                className="font-sans text-xs font-normal tracking-[0.14em] text-zinc-950/75 uppercase"
              >
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status) setStatus(null);
                }}
                placeholder="you@domain.com"
                className="w-full border-0 border-b border-zinc-950/35 bg-transparent py-2.5 font-sans text-[15px] font-normal text-zinc-950 transition-colors placeholder:text-zinc-950/45 focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="contact-message"
              className="font-sans text-xs font-normal tracking-[0.14em] text-zinc-950/75 uppercase"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={3}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (status) setStatus(null);
              }}
              placeholder="Tell me about what you're working on..."
              className="w-full resize-none border-0 border-b border-zinc-950/35 bg-transparent py-2.5 font-sans text-[15px] leading-relaxed font-normal text-zinc-950 transition-colors placeholder:text-zinc-950/45 focus:border-zinc-950 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              className="group inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 font-sans text-sm font-medium text-amber-400 transition-[background-color,transform] duration-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:scale-[0.98]"
            >
              <span>Send Message</span>
              <LuArrowUpRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </button>

            <p
              aria-live="polite"
              className={`font-sans text-xs font-normal ${
                status?.kind === "error"
                  ? "text-zinc-950 underline decoration-zinc-950/60 underline-offset-4"
                  : "text-zinc-950/75"
              }`}
            >
              {status ? status.text : "Opens your default mail app."}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
