"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Code2, Wrench, type LucideIcon } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { tools } from "@/data/tools";
import { techStack } from "@/data/tech";
import TechLogo from "./TechLogo";

type NodeData = {
  name: string;
  slug: string;
  color: string;
  sub: string;
  desc?: string;
  image?: string;
};

// Keterangan singkat di bawah nama teknologi (diambil dari nama di data/tech.ts)
const SUBS: Record<string, string> = {
  JavaScript: "Core language",
  Python: "Automation & scripting",
  TypeScript: "Typed JavaScript",
  React: "Frontend library",
  "Next.js": "Fullstack framework",
  "Tailwind CSS": "UI system",
  "Three.js": "3D & WebGL",
  "Node.js": "Backend runtime",
  HTML5: "Web foundation",
  CSS3: "Styling",
  PHP: "Server-side language",
  Git: "Version control",
  GitHub: "Collaboration",
  MySQL: "Database",
  Vite: "Build tooling",
  Java: "Android & backend",
  Kotlin: "Android language",
};

const techNodes: NodeData[] = techStack.map((t) => ({
  ...t,
  sub: (t as { note?: string }).note ?? SUBS[t.name] ?? "Technology",
  image: (t as { image?: string }).image,
}));
const toolNodes: NodeData[] = tools.map((t) => ({
  name: t.name,
  slug: t.slug,
  color: t.color,
  sub: t.role,
  desc: t.use,
  image: t.image,
}));

const ease = [0.22, 1, 0.36, 1] as const;

function NodeCard({ n, side, i }: { n: NodeData; side: "left" | "right"; i: number }) {
  const [open, setOpen] = useState(false);
  const expandable = !!n.desc;
  const toggle = () => expandable && setOpen((v) => !v);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: side === "left" ? -26 : 26 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.55, delay: (i % 4) * 0.07, ease }}
      role={expandable ? "button" : undefined}
      tabIndex={expandable ? 0 : undefined}
      aria-expanded={expandable ? open : undefined}
      onClick={toggle}
      onKeyDown={expandable ? onKey : undefined}
      className={`circuit-node circuit-${side} ${expandable ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border sm:h-11 sm:w-11"
          style={{ borderColor: `#${n.color}44`, background: `#${n.color}14` }}
        >
          <TechLogo name={n.name} slug={n.slug} color={n.color} size={24} image={n.image} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold leading-tight text-white sm:text-base">{n.name}</p>
          <p className="mt-0.5 font-mono text-[10px] leading-tight text-slate-400 sm:text-xs">{n.sub}</p>
        </div>
        {expandable && (
          <ChevronDown
            size={16}
            className={`shrink-0 text-blue-300 transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && n.desc && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden pt-3 text-xs leading-5 text-slate-300 sm:text-sm sm:leading-6"
          >
            {n.desc}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CircuitStack({
  nodes,
  label,
  Icon,
}: {
  nodes: NodeData[];
  label: string;
  Icon: LucideIcon;
}) {
  const left = nodes.filter((_, i) => i % 2 === 0);
  const right = nodes.filter((_, i) => i % 2 === 1);
  return (
    <div className="circuit relative">
      <div className="circuit-spine" aria-hidden="true">
        <span className="circuit-pulse" />
      </div>
      <div className="circuit-grid">
        <div className="flex flex-col gap-4 sm:gap-5">
          {left.map((n, i) => (
            <NodeCard key={n.name} n={n} side="left" i={i} />
          ))}
        </div>
        <div aria-hidden="true" />
        <div className="flex flex-col gap-4 pt-10 sm:gap-5 sm:pt-14">
          {right.map((n, i) => (
            <NodeCard key={n.name} n={n} side="right" i={i} />
          ))}
        </div>
      </div>
      <div className="circuit-hub" aria-hidden="true">
        <Icon size={18} className="text-blue-300" />
        <span>{label}</span>
      </div>
    </div>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-8 text-center">
      <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">{title}</h3>
      <p className="mt-2 text-slate-400">{text}</p>
    </div>
  );
}

export default function TechStackPanel() {
  return (
    <div className="space-y-20">
      <div>
        <Heading title="Tech Stack" text="Teknologi yang saya gunakan." />
        <CircuitStack nodes={techNodes} label="TECH STACK" Icon={Code2} />
      </div>
      <div>
        <Heading
          title="Tools yang saya pakai"
          text="Aplikasi sehari-hari saya. Ketuk kartu untuk melihat kegunaannya."
        />
        <CircuitStack nodes={toolNodes} label="TOOLS" Icon={Wrench} />
      </div>
    </div>
  );
}
