import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

const TABS = ["Serial Bill", "Reward Record"];

export default function BillPage() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("Serial Bill");

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f5f5f5" }}>
      <div
        className="w-full flex items-center px-4 pt-12 pb-4 relative"
        style={{ backgroundColor: "#e60000" }}
      >
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">My Bill</span>
      </div>

      <div className="w-full bg-white flex" style={{ borderBottom: "1px solid #f3f4f6" }}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-4 text-sm font-semibold relative"
              style={{ color: isActive ? "#e60000" : "#9ca3af" }}
            >
              {tab}
              {isActive && (
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full"
                  style={{ width: 32, height: 3, backgroundColor: "#e60000" }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1" style={{ backgroundColor: "#f5f5f5" }} />
    </div>
  );
}
