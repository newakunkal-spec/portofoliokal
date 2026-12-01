"use client";

import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";

export type TabItem = { label: string; href: string; icon?: ReactNode };

type Props = {
  items: TabItem[];
  active: string;
  onSelect?: () => void;
  className?: string;
  itemClassName?: string;
  linkClassName: string;
  activeClassName: string;
  idleClassName: string;
};

const spring = { type: "spring", stiffness: 380, damping: 30, mass: 0.8 } as const;

/**
 * Deretan menu dengan "lensa kaca cair" yang bisa digeser:
 * tahan lalu geser kanan/kiri, lepas untuk pindah ke menu terdekat.
 * Ketuk biasa tetap membuka menu seperti link biasa.
 */
export default function GlassTabs({
  items,
  active,
  onSelect,
  className = "",
  itemClassName = "",
  linkClassName,
  activeClassName,
  idleClassName,
}: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [rects, setRects] = useState<{ x: number; w: number }[]>([]);
  const [pressed, setPressed] = useState(false);
  const [dragC, setDragC] = useState<number | null>(null); // titik tengah lensa saat digeser
  const centerRef = useRef<number | null>(null);
  const g = useRef({ startX: 0, moved: false, down: false });

  const measure = useCallback(() => {
    const next = items.map((_, i) => {
      const a = linkRefs.current[i];
      return { x: a?.offsetLeft ?? 0, w: a?.offsetWidth ?? 0 };
    });
    setRects((prev) =>
      prev.length === next.length &&
      prev.every((p, i) => p.x === next[i].x && p.w === next[i].w)
        ? prev
        : next
    );
  }, [items]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    linkRefs.current.forEach((a) => a && ro.observe(a));
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);

  const activeIdx = Math.max(0, items.findIndex((i) => i.href === active));

  const nearest = (center: number) => {
    let best = 0;
    let bestD = Infinity;
    rects.forEach((r, i) => {
      const d = Math.abs(r.x + r.w / 2 - center);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  };

  const localX = (e: RPointerEvent) =>
    e.clientX - (listRef.current?.getBoundingClientRect().left ?? 0);

  const onPointerDown = (e: RPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    g.current = { startX: e.clientX, moved: false, down: true };
    setPressed(true);
  };

  const onPointerMove = (e: RPointerEvent) => {
    const s = g.current;
    if (!s.down) return;
    if (!s.moved) {
      if (Math.abs(e.clientX - s.startX) < 5) return;
      s.moved = true;
      try {
        listRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* abaikan */
      }
    }
    const c = localX(e);
    centerRef.current = c;
    setDragC(c);
  };

  const finish = (e: RPointerEvent, commit: boolean) => {
    const s = g.current;
    if (!s.down) return;
    s.down = false;
    setPressed(false);
    if (!s.moved) return; // ketukan biasa: biarkan klik normal berjalan
    try {
      listRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      /* abaikan */
    }
    const c = centerRef.current;
    centerRef.current = null;
    setDragC(null);
    if (commit && c !== null) {
      const idx = nearest(c);
      if (idx !== activeIdx) linkRefs.current[idx]?.click();
    }
  };

  const rest = rects[activeIdx];
  const total = listRef.current?.offsetWidth ?? 0;
  const dragging = dragC !== null;
  const hi = dragging ? nearest(dragC as number) : activeIdx;
  const lensW = (dragging ? rects[hi]?.w : rest?.w) ?? 0;
  const lensX = dragging
    ? Math.min(Math.max((dragC as number) - lensW / 2, 0), Math.max(0, total - lensW))
    : rest?.x ?? 0;

  return (
    <ul
      ref={listRef}
      className={`relative select-none ${className}`}
      style={{ touchAction: "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, true)}
      onPointerCancel={(e) => finish(e, false)}
      onDragStart={(e) => e.preventDefault()}
    >
      {rest && rest.w > 0 && (
        <motion.span
          aria-hidden="true"
          className="glass-lens pointer-events-none absolute left-0 top-0 z-0 h-full rounded-full"
          initial={false}
          animate={{ x: lensX, width: lensW, scale: pressed ? 1.12 : 1 }}
          transition={{
            x: dragging ? { duration: 0 } : spring,
            width: spring,
            scale: spring,
          }}
        />
      )}
      {items.map((n, i) => (
        <li key={n.href} className={itemClassName}>
          <a
            ref={(el) => {
              linkRefs.current[i] = el;
            }}
            href={n.href}
            draggable={false}
            onClick={onSelect}
            aria-current={active === n.href ? "true" : undefined}
            className={`${linkClassName} ${hi === i ? activeClassName : idleClassName}`}
          >
            {n.icon}
            {n.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
