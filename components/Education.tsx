import { GraduationCap } from "lucide-react";
import { site } from "@/data/site";
import Reveal from "./Reveal";

export default function Education() {
  return (
    <section id="education" className="mx-auto max-w-6xl px-5 pb-20">
      <Reveal>
        <h2 className="mb-8 text-center text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Pendidikan
        </h2>
      </Reveal>
      <div
        className={`grid gap-4 ${
          site.education.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-xl"
        }`}
      >
        {site.education.map((e, i) => (
          <Reveal key={e.school} delay={i * 0.08}>
            <div className="glow-card flex items-center gap-5 p-6 sm:p-8">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-500/15 text-blue-400">
                <GraduationCap size={28} />
              </span>
              <div>
                <h3 className="text-xl font-semibold text-white sm:text-2xl">
                  {e.school}
                </h3>
                <p className="mt-1 text-slate-400">{e.detail}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
