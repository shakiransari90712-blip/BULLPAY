import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

const rows = [
  { label: "Total Orders", value: 0 },
  { label: "Total Successful Orders", value: 0 },
  { label: "Total Amount Completed", value: 0 },
  { label: "Total Commission Amount", value: 0 },
];

export default function HistoricalStatisticsPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      <div
        className="w-full flex items-center px-4 pt-12 pb-4 relative"
        style={{ backgroundColor: "#e60000" }}
      >
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">
          Historical Statistics
        </span>
      </div>

      <div
        className="w-full flex items-center justify-between px-5 py-4 bg-white"
        style={{ borderBottom: "1px solid #e5e7eb" }}
      >
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-700">Please select a date</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-sm text-gray-500">2026-03-15-2026-03-15</span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      <div className="bg-white mt-0">
        {rows.map(({ label, value }, i) => (
          <div
            key={label}
            className="flex items-center justify-between px-5 py-5"
            style={{ borderBottom: i < rows.length - 1 ? "1px solid #f3f4f6" : "none" }}
          >
            <span className="text-sm text-gray-800">{label}</span>
            <span className="text-sm text-gray-400">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
