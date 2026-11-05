"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, ExternalLink, X } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import type { Project } from "@/data/projects";

type Props = { project: Project | null; onClose: () => void };

export default function ProjectModal({ project, onClose }: Props) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={project.title}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[32px] border border-white/15 bg-[#0a1230] p-5 sm:rounded-[32px] sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
            >
              <X size={20} />
            </button>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
              <Image
                src={project.image}
                alt={project.title}
                width={1200}
                height={750}
                unoptimized={project.image.endsWith(".svg")}
                className="aspect-[16/10] h-auto w-full object-cover"
              />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-white sm:text-3xl">
              {project.title}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-300"
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="mt-5 text-base leading-7 text-slate-300">
              {project.detail}
            </p>
            {(project.link || project.download) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Buka website <ExternalLink size={16} />
                  </a>
                )}
                {project.download && (
                  <a
                    href={project.download}
                    download
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Download APK <Download size={16} />
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
