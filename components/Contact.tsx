import { ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/data/site";
import { socialIcons } from "./icons";
import Reveal from "./Reveal";

export default function Contact() {
  const { contact } = site;

  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 pb-24">
      <Reveal>
        <div className="text-center">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {contact.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-400">
            {contact.text}
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {contact.items.map((c, i) => {
          const Icon = socialIcons[c.id] ?? Mail;
          const external = c.href.startsWith("http");
          return (
            <Reveal key={c.id} delay={i * 0.06}>
              <a
                href={c.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="glow-card group flex items-center gap-5 p-6 transition hover:bg-[#0d1840]/80"
              >
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-500/15 text-blue-400">
                  <Icon size={26} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium uppercase tracking-wider text-slate-400">
                    {c.label}
                  </span>
                  <span className="block truncate text-lg font-semibold text-white">
                    {c.value}
                  </span>
                </span>
                <ArrowUpRight
                  size={22}
                  className="shrink-0 text-slate-500 transition group-hover:text-white"
                />
              </a>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
