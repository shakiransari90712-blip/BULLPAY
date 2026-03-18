import { useState } from "react";
import { useLocation } from "wouter";
import { Search, Calendar, FileText, ArrowLeftRight, User } from "lucide-react";

const TABS = [
  "All Orders",
  "Waiting for Payment",
  "Paid",
  "Confirmed",
  "Cancelled",
  "Rejected",
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("All Orders");
  const [searchValue, setSearchValue] = useState("");
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div className="w-full bg-white px-4 pt-4 pb-0 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div
            className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full"
            style={{ border: "1.5px solid #cc0000" }}
          >
            <Search className="w-4 h-4 flex-shrink-0" style={{ color: "#cc0000" }} />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search Order Number/Receipt"
              className="flex-1 text-sm bg-transparent focus:outline-none text-gray-700 placeholder-gray-400 min-w-0"
            />
            <div className="w-px h-4 bg-gray-300 flex-shrink-0" />
            <Calendar className="w-4 h-4 flex-shrink-0" style={{ color: "#cc0000" }} />
          </div>

          <button
            className="text-sm font-medium flex-shrink-0 px-1"
            style={{ color: "#cc0000" }}
          >
            search
          </button>
        </div>

        <div
          className="flex overflow-x-auto gap-0"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="flex-shrink-0 px-3 py-3 text-sm font-medium relative whitespace-nowrap"
                style={{ color: isActive ? "#cc0000" : "#666666" }}
              >
                {tab}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                    style={{ backgroundColor: "#cc0000" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 pb-20" style={{ backgroundColor: "#f2f2f2" }} />

      <div
        className="fixed bottom-0 left-0 right-0 flex items-center justify-around bg-white pt-2 pb-4"
        style={{ borderTop: "1px solid #eeeeee" }}
      >
        <button className="flex flex-col items-center gap-1">
          <div className="relative">
            <FileText className="w-6 h-6" style={{ color: "#cc0000" }} />
            <Search
              className="w-3 h-3 absolute -bottom-0.5 -right-0.5"
              style={{ color: "#cc0000" }}
            />
          </div>
          <span className="text-xs font-medium" style={{ color: "#cc0000" }}>order</span>
        </button>

        <button
          onClick={() => setLocation("/transaction")}
          className="flex flex-col items-center gap-1"
        >
          <ArrowLeftRight className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">transaction</span>
        </button>

        <button
          onClick={() => setLocation("/mine")}
          className="flex flex-col items-center gap-1"
        >
          <User className="w-6 h-6 text-gray-400" />
          <span className="text-xs text-gray-400">mine</span>
        </button>
      </div>
    </div>
  );
}
