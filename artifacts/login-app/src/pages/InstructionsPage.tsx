import { useLocation } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function InstructionsPage() {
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
        <span className="flex-1 text-center text-white font-semibold text-base">Instructions</span>
      </div>

      <p className="px-5 py-5 text-sm text-gray-900 leading-relaxed">
        As a strategic partner trusted by large merchants for ten years, the original running point model of the Red Bull part-time system is now online! Pyramid Wireless Agent, wealth is at your fingertips! With just a mobile phone, you can achieve wealth freedom! Sincerely invite part-time partners, retail investors, and code merchants to join. Commissions are settled in real time, and one-to-one exclusive customer service is online 24 hours a day to help you easily earn your first pot of gold during the support period! There is no threshold for individual users, and you can run as much as you charge, and the back-end commission is settled in seconds! Say goodbye to the pressure of depositing money and easily participate in running points to make money! 🎉 In order to give back to customers for their love for this platform, we will launch a limited-time special promotion from now on. This opportunity is rare, don't miss it! Join now and start your journey to wealth!
      </p>
    </div>
  );
}
