
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  note: string;
  icon: LucideIcon;
  iconBackground: string;
  trend?: string;
};

export default function StatCard({
  title,
  value,
  note,
  icon: Icon,
  iconBackground,
  trend,
}: StatCardProps) {
  return (
    <section className="rounded-2xl border border-[#e0e5de] bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(28,52,35,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBackground}`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </div>

        {trend && (
          <span className="flex items-center gap-1 rounded-full bg-[#e6eee6] px-2 py-1 text-[10px] font-semibold text-[#214d38]">
            <ArrowUpRight size={12} />
            {trend}
          </span>
        )}
      </div>

      <p className="mt-5 text-xs font-medium text-[#758177]">{title}</p>
      <p className="mt-1 text-[29px] font-bold tracking-[-1px] text-[#17231b]">
        {value}
      </p>
      <p className="mt-1 text-[11px] text-[#89948a]">{note}</p>
    </section>
  );
}
