"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Cpu, Download, ExternalLink, Globe, Smartphone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { projects, type Project, type ProjectCategory } from "@/data/projects";
import { techStack } from "@/data/tech";
import { playTick } from "@/lib/sound";
import ProjectModal from "./ProjectModal";
import TechLogo from "./TechLogo";

type TabKey = ProjectCategory | "tech";

const tabs: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: "web", label: "Web", icon: Globe },
  { key: "apk", label: "APK", icon: Smartphone },
  { key: "tech", label: "Tech Stack", icon: Cpu },
];

const emptyText: Record<ProjectCategory, string> = {
  web: "Belum ada project website.",
  apk: "Belum ada project aplikasi APK.",
};

function ProjectCard({ p, onDetails }: { p: Project; onDetails: () => void }) {
  const action =
    p.category === "web" && p.link
      ? { href: p.link, label: "Kunjungi", icon: ExternalLink, download: false }
      : p.category === "apk" && p.download
        ? { href: p.download, label: "Download", icon: Download, download: true }
        : null;

  return (
    <article className="glow-card flex flex-col p-3 sm:p-4">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
        <Image
          src={p.image}
          alt={`Tampilan ${p.title}`}
          width={1200}
          height={750}
          unoptimized={p.image.endsWith(".svg")}
          className="aspect-[16/10] h-auto w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
        <div className="flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300"
            >
              {t}
            </span>
          ))}
        </div>
        <h3 className="mt-4 text-2xl font-bold text-white sm:text-3xl">{p.title}</h3>
        <p className="mt-3 flex-1 text-base leading-7 text-slate-400 sm:text-lg">
          {p.description}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              playTick();
              onDetails();
            }}
            className="inline-flex items-center gap-3 rounded-2xl bg-white/[0.07] px-6 py-4 text-lg font-semibold text-white transition hover:bg-white/[0.12]"
          >
            Details <ArrowRight size={20} />
          </button>
          {action && (
            <a
              href={action.href}
              onClick={playTick}
              {...(action.download
                ? { download: true }
                : { target: "_blank", rel: "noopener noreferrer" })}
              className="inline-flex items-center gap-3 rounded-2xl bg-brand px-6 py-4 text-lg font-semibold text-white transition hover:bg-blue-500"
            >
              {action.label} <action.icon size={20} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Portfolio() {
  const [tab, setTab] = useState<TabKey>("web");
  const [selected, setSelected] = useState<string | null>(null);
  const project = projects.find((p) => p.id === selected) ?? null;
  const close = useCallback(() => setSelected(null), []);

  const count = (key: TabKey) =>
    key === "tech" ? techStack.length : projects.filter((p) => p.category === key).length;

  return (
    <section id="portfolio" className="mx-auto max-w-6xl px-5 pb-24">
      <h2 className="mb-8 text-center text-5xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
        Portfolio
      </h2>

      <div
        role="tablist"
        aria-label="Kategori portfolio"
        className="mx-auto mb-10 grid max-w-xl grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-[#0a1230]/80 p-2"
      >
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                playTick();
                setTab(t.key);
              }}
              className={`flex flex-col items-center gap-1.5 rounded-xl px-1 py-3.5 text-xs font-medium transition-colors sm:flex-row sm:justify-center sm:gap-2 sm:text-base ${
                on
                  ? "bg-brand text-white shadow-[0_6px_24px_rgba(47,109,246,0.4)]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <t.icon size={22} />
              <span>
                {t.label}
                <span className={`ml-1.5 text-xs ${on ? "text-white/80" : "text-slate-500"}`}>
                  {count(t.key)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          role="tabpanel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {tab !== "tech" && (
            <>
              {count(tab) === 0 ? (
                <p className="py-16 text-center text-lg text-slate-500">
                  {emptyText[tab]}
                </p>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {projects
                    .filter((p) => p.category === tab)
                    .map((p) => (
                      <ProjectCard key={p.id} p={p} onDetails={() => setSelected(p.id)} />
                    ))}
                </div>
              )}
            </>
          )}

          {tab === "tech" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {techStack.map((t) => (
                <div
                  key={t.name}
                  className="glow-card flex flex-col items-center gap-4 px-4 py-7 text-center transition hover:-translate-y-1 sm:py-9"
                >
                  <TechLogo name={t.name} slug={t.slug} color={t.color} size={56} />
                  <span className="text-base font-semibold text-white sm:text-lg">
                    {t.name}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <ProjectModal project={project} onClose={close} />
    </section>
  );
}
