import Image from "next/image";
import type { WorkItem } from "@/lib/work";
import { HudPanel } from "@/components/HudPanel";

/** Screenshot cards that link out to live sites. */
export function WorkGrid({ items, columns }: { items: WorkItem[]; columns: 2 | 3 }) {
  return (
    <ul className={`grid gap-5 ${columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {items.map((item) => (
        <li key={item.href}>
          <a href={item.href} target="_blank" rel="noopener" className="block h-full rounded-xl">
            <HudPanel lift className="h-full overflow-hidden">
              {/* Already sized for the card, so the server does no image work */}
              <Image
                src={item.image}
                alt=""
                width={960}
                height={540}
                unoptimized
                className="w-full h-auto"
              />
              <div className="flex flex-col gap-1 p-5">
                <h3 className="text-base font-bold" style={{ color: "oklch(0.94 0.005 220)" }}>
                  {item.name} <span aria-hidden style={{ color: "var(--primary)" }}>↗</span>
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "oklch(0.70 0.012 230)" }}>
                  {item.line}
                </p>
              </div>
            </HudPanel>
          </a>
        </li>
      ))}
    </ul>
  );
}
