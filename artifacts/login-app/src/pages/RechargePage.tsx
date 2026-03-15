import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";

const TABS = ["waiting", "success", "failure", "Recharge successful", "Order closed"];
const PAYMENT_ADDRESS = "TUUNkyUG8rwwMrBrcvwPNcXRCMCtgex7St";

export default function RechargePage() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("waiting");
  const [amount, setAmount] = useState("");

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#f2f2f2" }}>
      <div
        className="w-full flex items-center px-4 pt-12 pb-4"
        style={{ backgroundColor: "#cc0000" }}
      >
        <button
          onClick={() => setLocation("/mine")}
          className="absolute left-4 p-1"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">Recharge</span>
      </div>

      <div className="px-4 pt-4 pb-4">
        <div
          className="w-full bg-white rounded-2xl px-5 py-4"
          style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
        >
          <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
            <span className="text-sm font-medium text-gray-900 whitespace-nowrap">Recharge Amount</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Minimum input is 55 USDT"
              className="text-right text-sm text-gray-400 placeholder-gray-400 bg-transparent focus:outline-none min-w-0 ml-3"
              style={{ width: "170px" }}
            />
          </div>

          <button className="w-full flex items-center justify-between py-4" style={{ borderBottom: "1px solid #f3f4f6" }}>
            <span className="text-sm font-medium text-gray-900 whitespace-nowrap">Payment Address</span>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
          </button>

          <p className="text-sm text-gray-700 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
            *Current Recharge Rate:&nbsp; 1
          </p>

          <button
            className="w-full mt-4 mb-3 py-4 rounded-2xl text-white font-semibold text-base"
            style={{ backgroundColor: "#cc0000" }}
          >
            Submit Recharge
          </button>

          <div className="flex flex-col gap-2 pb-1">
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              1. Repeated submission of recharge orders or empty orders will result in penalties such as account suspension.
            </p>
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              2. After generating the order, please complete the transfer within 5 minutes, otherwise it will not be credited.
            </p>
            <p className="text-sm leading-snug" style={{ color: "#cc0000" }}>
              3. If the payment is not made according to the order amount, it will not be credited automatically. Please contact online customer service for assistance.
            </p>
          </div>
        </div>

        <div
          className="mt-3 w-full bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
        >
          <div
            className="flex overflow-x-auto"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="flex-shrink-0 px-4 py-3 text-sm relative whitespace-nowrap"
                  style={{ color: isActive ? "#cc0000" : "#666666", fontWeight: isActive ? 600 : 400 }}
                >
                  {tab}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                      style={{ backgroundColor: "#cc0000" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
