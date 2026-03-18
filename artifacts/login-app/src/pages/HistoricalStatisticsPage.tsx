import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight, CalendarDays, X } from "lucide-react";
import { getSession, getUser } from "@/lib/auth";

// ─── Date helpers ─────────────────────────────────────────────
function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}
function parseYmd(s: string) {
  const [y, m, day] = s.split("-").map(Number);
  return new Date(y, m - 1, day);
}
function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function firstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}
function fmt(s: string) {
  return s.replace(/-/g, "-");
}

// ─── Mini Calendar ────────────────────────────────────────────
interface CalendarProps {
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  onSelect: (d: string) => void;
}

function MiniCalendar({ year, month, startDate, endDate, onSelect }: CalendarProps) {
  const days = daysInMonth(year, month);
  const firstDay = firstDayOfMonth(year, month);
  const cells: (string | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= days; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push(dateStr);
  }

  const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div>
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map(w => (
          <div key={w} className="text-center text-xs text-gray-400 py-1 font-medium">{w}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((dateStr, i) => {
          if (!dateStr) return <div key={`empty-${i}`} />;
          const isStart = dateStr === startDate;
          const isEnd = dateStr === endDate;
          const isSelected = isStart || isEnd;
          const inRange =
            startDate && endDate && dateStr > startDate && dateStr < endDate;
          const isToday = dateStr === ymd(new Date());

          return (
            <button
              key={dateStr}
              onClick={() => onSelect(dateStr)}
              className="flex items-center justify-center text-sm py-1.5 relative"
              style={{
                borderRadius: isSelected ? "50%" : undefined,
                backgroundColor: isSelected
                  ? "#e60000"
                  : inRange
                  ? "#fce8e8"
                  : undefined,
                color: isSelected ? "white" : inRange ? "#e60000" : isToday ? "#e60000" : "#374151",
                fontWeight: isSelected || isToday ? 700 : 400,
              }}
            >
              {dateStr.slice(-2).replace(/^0/, "")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Date Range Picker Modal ──────────────────────────────────
interface PickerProps {
  startDate: string;
  endDate: string;
  onConfirm: (start: string, end: string) => void;
  onClose: () => void;
}

function DateRangePicker({ startDate, endDate, onConfirm, onClose }: PickerProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [picking, setPicking] = useState<{ start: string; end: string }>({
    start: startDate,
    end: endDate,
  });
  const [step, setStep] = useState<"start" | "end">(startDate ? "end" : "start");

  const handleSelect = (d: string) => {
    if (step === "start") {
      setPicking({ start: d, end: "" });
      setStep("end");
    } else {
      if (d < picking.start) {
        setPicking({ start: d, end: picking.start });
      } else {
        setPicking(prev => ({ ...prev, end: d }));
      }
      setStep("start");
    }
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full bg-white rounded-t-3xl px-4 pt-4 pb-8"
        style={{ maxWidth: 480 }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="flex justify-center mb-3">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-semibold text-gray-800">Select Date Range</p>
          <button onClick={onClose}><X className="w-5 h-5 text-gray-400" /></button>
        </div>

        {/* Selected range preview */}
        <div
          className="flex items-center justify-center gap-2 rounded-xl py-2.5 mb-4"
          style={{ backgroundColor: "#fef2f2" }}
        >
          <span className="text-sm font-medium" style={{ color: picking.start ? "#e60000" : "#bdbdbd" }}>
            {picking.start || "Start Date"}
          </span>
          <span className="text-gray-400 text-sm">~</span>
          <span className="text-sm font-medium" style={{ color: picking.end ? "#e60000" : "#bdbdbd" }}>
            {picking.end || "End Date"}
          </span>
        </div>

        {/* Hint */}
        <p className="text-xs text-center text-gray-400 mb-3">
          {step === "start" ? "Tap to set start date" : "Tap to set end date"}
        </p>

        {/* Month nav */}
        <div className="flex items-center justify-between mb-2">
          <button onClick={prevMonth} className="p-1">
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <span className="text-sm font-semibold text-gray-800">
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button onClick={nextMonth} className="p-1">
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Calendar */}
        <MiniCalendar
          year={viewYear}
          month={viewMonth}
          startDate={picking.start}
          endDate={picking.end}
          onSelect={handleSelect}
        />

        {/* Confirm */}
        <button
          onClick={() => {
            if (picking.start && picking.end) onConfirm(picking.start, picking.end);
          }}
          disabled={!picking.start || !picking.end}
          className="w-full mt-5 py-3.5 rounded-2xl text-white font-semibold text-base"
          style={{
            backgroundColor: picking.start && picking.end ? "#e60000" : "#d1d5db",
          }}
        >
          Confirm
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────
export default function HistoricalStatisticsPage() {
  const [, setLocation] = useLocation();
  const [showPicker, setShowPicker] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const username = getSession();
  const user = username ? getUser(username) : null;

  const stats = useMemo(() => {
    if (!user) return { total: 0, successful: 0, amount: 0, commission: 0 };
    if (!startDate || !endDate) return { total: 0, successful: 0, amount: 0, commission: 0 };

    const start = parseYmd(startDate).getTime();
    const end = parseYmd(endDate).getTime() + 86400000 - 1; // inclusive end

    type OrderRecord = { createdTime?: string; status?: string; usdAmount?: number };
    type TxnRecord = { type?: string; amount?: number; time?: string };

    const orders = ((user.orders || []) as OrderRecord[]).filter(o => {
      if (!o.createdTime) return false;
      const t = new Date(o.createdTime).getTime();
      return t >= start && t <= end;
    });

    const transactions = ((user.transactions || []) as TxnRecord[]).filter(t => {
      if (!t.time) return false;
      const ts = new Date(t.time).getTime();
      return ts >= start && ts <= end;
    });

    const successful = orders.filter(o => o.status === "confirmed");
    const commission = transactions
      .filter(t => t.type === "referral_commission")
      .reduce((s, t) => s + (t.amount || 0), 0);

    return {
      total: orders.length,
      successful: successful.length,
      amount: successful.reduce((s, o) => s + (o.usdAmount || 0), 0),
      commission,
    };
  }, [user, startDate, endDate]);

  const rows = [
    { label: "Total Orders", value: startDate ? stats.total : 0 },
    { label: "Total Successful Orders", value: startDate ? stats.successful : 0 },
    {
      label: "Total Amount Completed",
      value: startDate ? `$${stats.amount.toFixed(2)}` : 0,
    },
    {
      label: "Total Commission Amount",
      value: startDate ? `$${stats.commission.toFixed(4)}` : 0,
    },
  ];

  const handleConfirm = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setShowPicker(false);
  };

  const rangeLabel =
    startDate && endDate
      ? `${fmt(startDate)} ~ ${fmt(endDate)}`
      : ymd(new Date()).replace(/-/g, "-") + " ~ " + ymd(new Date()).replace(/-/g, "-");

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      {/* Header */}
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

      {/* Date selector row */}
      <button
        className="w-full flex items-center justify-between px-5 py-4 bg-white"
        style={{ borderBottom: "1px solid #e5e7eb" }}
        onClick={() => setShowPicker(true)}
      >
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-700">
            {startDate ? "Selected range" : "Please select a date"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-sm" style={{ color: startDate ? "#e60000" : "#9ca3af" }}>
            {rangeLabel}
          </span>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </div>
      </button>

      {/* Stats rows */}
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

      {/* Date Range Picker Modal */}
      {showPicker && (
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onConfirm={handleConfirm}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
