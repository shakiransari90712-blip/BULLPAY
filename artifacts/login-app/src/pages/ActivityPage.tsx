import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

const steps = ["Start", "10U", "20U", "30U", "Complete"];

export default function ActivityPage() {
  const [, setLocation] = useLocation();
  const activeStep = 0;

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ backgroundColor: "#cc0000" }}>
      <div className="w-full flex items-center px-4 pt-12 pb-4 relative" style={{ backgroundColor: "#cc0000" }}>
        <button onClick={() => setLocation("/mine")} className="absolute left-4 p-1">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <span className="flex-1 text-center text-white font-semibold text-base">Activity</span>
      </div>

      <div
        className="mx-3 mb-0 rounded-2xl overflow-hidden relative flex items-end"
        style={{
          background: "linear-gradient(135deg, #ff9a00 0%, #ffb347 40%, #ff6b35 100%)",
          minHeight: 140,
        }}
      >
        <div className="absolute inset-0 flex flex-col justify-center px-4 py-4 z-10">
          <p className="text-white font-extrabold text-2xl leading-tight drop-shadow">完成活动任务</p>
          <p className="text-white font-extrabold text-2xl leading-tight drop-shadow">领取丰厚奖品！</p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-40 flex items-center justify-end pr-2 z-10">
          <img
            src="/coinbag_transparent.png"
            alt="Gift"
            style={{ width: 140, height: "auto", transform: "rotate(-8deg)" }}
          />
        </div>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: "radial-gradient(circle at 20% 80%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />
      </div>

      <div
        className="mx-3 mt-3 rounded-2xl px-4 py-4"
        style={{ background: "linear-gradient(180deg, #fff3e0 0%, #ffecd0 100%)" }}
      >
        <p className="text-sm font-semibold mb-2" style={{ color: "#cc0000" }}>Activity content：</p>
        <div className="bg-white rounded-xl px-4 py-3 mb-4" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <p className="text-sm text-gray-800 leading-relaxed">
            1. Complete two orders of 100 USDT or more by yourself
          </p>
          <p className="text-sm text-gray-800 leading-relaxed mt-2">
            2. Two directly referred users also complete two orders of 100 USDT or more respectively
          </p>
        </div>

        <p className="text-sm font-semibold mb-2" style={{ color: "#cc0000" }}>Activity Reward：：</p>
        <div className="bg-white rounded-xl px-4 py-3" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <p className="text-sm font-medium leading-relaxed" style={{ color: "#cc0000" }}>
            2 valid participants will receive a 10U reward
          </p>
          <p className="text-sm font-medium leading-relaxed mt-2" style={{ color: "#cc0000" }}>
            5 valid participants will receive a 20U reward
          </p>
          <p className="text-sm font-medium leading-relaxed mt-2" style={{ color: "#cc0000" }}>
            10 valid participants will receive a 30U reward
          </p>
        </div>
      </div>

      <div className="mx-3 mt-4">
        <p className="text-white font-bold text-center text-base mb-3">Completion Progress</p>
        <div className="bg-white rounded-2xl px-5 py-4" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div className="flex items-center justify-between">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className="rounded-full"
                    style={{
                      width: 12,
                      height: 12,
                      backgroundColor: i === activeStep ? "#cc0000" : "#d1d5db",
                    }}
                  />
                  <span className="text-xs text-gray-600 whitespace-nowrap">{step}</span>
                </div>
                {i < steps.length - 1 && (
                  <div
                    className="h-px mx-1 mb-4"
                    style={{ width: 28, backgroundColor: "#d1d5db" }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-3 mt-3">
        <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #f3f4f6" }}>
            <span className="text-sm text-gray-800">Current Valid Order Number：</span>
            <span className="text-sm text-gray-800 font-medium">0/1</span>
          </div>
          <div className="px-5 py-4">
            <span className="text-sm text-gray-800">Number of Downline Users Meeting Criteria：</span>
            <span className="text-sm text-gray-800 font-medium">0/2</span>
          </div>
        </div>
      </div>

      <div className="mx-3 mt-4 mb-8">
        <button
          className="w-full py-4 rounded-2xl text-white font-semibold text-base"
          style={{ backgroundColor: "#cc0000" }}
        >
          Receive Reward
        </button>
      </div>
    </div>
  );
}
