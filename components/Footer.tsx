import { site } from "@/data/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 px-5 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-lg font-bold text-white">{site.brand}</p>
          <p className="mt-1 text-sm text-slate-400">{site.name}</p>
        </div>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
          {site.nav.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="transition hover:text-white">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-slate-500">
          © {year} {site.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
