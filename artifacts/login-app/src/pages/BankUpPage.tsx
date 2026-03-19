import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Search, ChevronRight } from "lucide-react";
import {
  getSession,
  getUser,
  getBankCard,
  saveBankCard,
  deleteBankCard,
  createOrder,
  type BankCard,
} from "@/lib/auth";

type PaymentType = "India Card" | "UPI" | "Business Account";

const PAYMENT_TYPES: PaymentType[] = ["India Card", "UPI", "Business Account"];

const CARD_FIELDS = [
  { key: "receiverAccount", label: "Receiver Account", placeholder: "Enter Receiver Acco" },
  { key: "confirmAccount", label: "Confirm payment account.", placeholder: "Enter Receiver Acco" },
  { key: "receiverName", label: "Receiver Name", placeholder: "Enter Receiver Nam" },
  { key: "ifsc", label: "IFSC", placeholder: "Enter IFSC" },
  { key: "accountType", label: "Account Type", placeholder: "Enter Account Type" },
  { key: "address", label: "Address", placeholder: "Enter Address" },
  { key: "city", label: "City", placeholder: "Enter City" },
  { key: "postalCode", label: "Postal Code", placeholder: "Enter Postal Code" },
];

const FUNDING_TYPES = [
  { label: "(105) First Category", rate: 105 },
  { label: "(109) Second Category", rate: 109 },
  { label: "(114) Third Category", rate: 114 },
];

function formatDateTime(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function BankUpPage() {
  const [, setLocation] = useLocation();
  const username = getSession() || "";

  const [showModal, setShowModal] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>("India Card");
  const [showTypeSheet, setShowTypeSheet] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [savedCard, setSavedCard] = useState<BankCard | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [usdAmount, setUsdAmount] = useState("");
  const [selectedFunding, setSelectedFunding] = useState(FUNDING_TYPES[0]);
  const [balance, setBalance] = useState(0);
  const [orderError, setOrderError] = useState("");

  // Load from database on mount
  useEffect(() => {
    if (username) {
      setSavedCard(getBankCard(username));
      setBalance(getUser(username)?.balance ?? 0);
    }
  }, [username]);

  const handleFieldChange = (key: string, val: string) => {
    setFormValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleConfirm = () => {
    if (!username) return;
    let card: BankCard;
    if (paymentType === "UPI") {
      if (!formValues.upiId || !formValues.receiverName) return;
      card = {
        receiverName: formValues.receiverName,
        receiverAccount: formValues.upiId,
        ifsc: "N/A",
        receiveType: "UPI",
        creationTime: formatDateTime(new Date()),
      };
    } else {
      if (!formValues.receiverName || !formValues.receiverAccount) return;
      card = {
        receiverName: formValues.receiverName,
        receiverAccount: formValues.receiverAccount,
        ifsc: formValues.ifsc || "",
        receiveType: paymentType,
        creationTime: formatDateTime(new Date()),
      };
    }
    saveBankCard(username, card);
    setSavedCard(card);
    setFormValues({});
    setShowModal(false);
  };

  const handleDelete = () => {
    if (username) deleteBankCard(username);
    setSavedCard(null);
    setShowDeleteModal(false);
  };

  const handleCreateOrder = () => {
    setOrderError("");
    if (!username || !savedCard) return;
    const usd = parseFloat(usdAmount);
    if (!usd || usd <= 0) { setOrderError("Enter valid amount"); return; }
    if (usd > balance) { setOrderError("Insufficient balance"); return; }
    if (usd < 55) return;
    const result = createOrder(username, {
      usdAmount: usd,
      inrAmount: parseFloat((usd * selectedFunding.rate).toFixed(0)),
      fundingType: selectedFunding.label,
      fundingRate: selectedFunding.rate,
      bankCard: savedCard,
    });
    if (!result.success) return;
    setBalance(getUser(username)?.balance ?? 0);
    setShowOrderModal(false);
    setUsdAmount("");
    setOrderError("");
  };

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
        <span className="flex-1 text-center text-white font-semibold text-base">Bank Up</span>
      </div>

      {/* Search bar */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <div
          className="flex-1 flex items-center gap-2 bg-white rounded-full px-3 py-2"
          style={{ border: "1.5px solid #e60000" }}
        >
          <Search className="w-5 h-5 flex-shrink-0" style={{ color: "#e60000" }} />
          <input
            type="text"
            placeholder="Search Receiver Name"
            className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
          />
        </div>
        <button className="text-sm font-semibold" style={{ color: "#e60000" }}>
          search
        </button>
      </div>

      {/* Saved card */}
      {savedCard ? (
        <div className="px-4 pt-3">
          <div
            className="bg-white rounded-2xl px-5 py-5"
            style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}
          >
            <div className="flex flex-col gap-3 mb-5">
              {[
                { label: "Receiver Name", value: savedCard.receiverName },
                { label: "Receiver Account", value: savedCard.receiverAccount },
                { label: "IFSC Code", value: savedCard.ifsc },
                { label: "Receive Type", value: savedCard.receiveType },
                { label: "Creation Time", value: savedCard.creationTime },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-sm text-gray-600 flex-shrink-0">{label}：</span>
                  <span className="text-sm font-semibold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 rounded-lg text-white text-sm font-semibold"
                style={{ backgroundColor: "#e60000" }}
              >
                Delete Bank Card
              </button>
              <div className="flex flex-col items-start gap-1">
                <button
                  onClick={() => {
                    if (balance <= 0) return;
                    setUsdAmount(""); setSelectedFunding(FUNDING_TYPES[0]); setShowOrderModal(true);
                  }}
                  className="px-4 py-2 rounded-lg text-white text-sm font-semibold"
                  style={{
                    backgroundColor: "#f97316",
                    opacity: balance <= 0 ? 0.5 : 1,
                    cursor: balance <= 0 ? "not-allowed" : "pointer",
                  }}
                >
                  Create Order
                </button>
                {balance <= 0 && (
                  <span className="text-xs" style={{ color: "#e60000" }}>Insufficient balance</span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex-1" />

      {/* Add button */}
      <div className="px-4 pb-8">
        <button
          onClick={() => setShowModal(true)}
          className="w-full py-4 rounded-xl text-white font-semibold text-base"
          style={{ backgroundColor: "#cc0000" }}
        >
          Add
        </button>
      </div>

      {/* Add modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center"
          style={{ backgroundColor: "rgba(80,0,0,0.45)" }}
        >
          <div
            className="w-11/12 max-w-sm bg-white rounded-2xl overflow-hidden"
            style={{ maxHeight: "85vh" }}
          >
            <div className="overflow-y-auto" style={{ maxHeight: "85vh" }}>
              <button
                className="w-full flex items-center px-5 py-4"
                style={{ borderBottom: "1px solid #f3f4f6" }}
                onClick={() => setShowTypeSheet(true)}
              >
                <div className="flex-1 text-left">
                  <span className="text-sm text-gray-800">Select Payment</span>
                  <span className="block text-sm text-gray-800">Type</span>
                  <span className="text-red-700 text-xs">*</span>
                </div>
                <span className="text-sm text-gray-500 mr-2">{paymentType}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>

              {paymentType === "UPI" ? (
                <div>
                  {[
                    { key: "upiId", label: "UPI ID", placeholder: "Enter UPI ID" },
                    { key: "receiverName", label: "Receiver Name", placeholder: "Enter Receiver Name" },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key} className="flex items-center px-5 py-4" style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <div className="w-32 flex-shrink-0">
                        <span className="text-red-600 text-xs mr-0.5">*</span>
                        <span className="text-sm text-gray-800">{label}</span>
                      </div>
                      <input
                        type="text"
                        placeholder={placeholder}
                        value={formValues[key] || ""}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        className="flex-1 text-sm text-gray-700 placeholder-gray-300 outline-none text-right bg-transparent"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  {CARD_FIELDS.map(({ key, label, placeholder }) => (
                    <div key={key} className="flex items-center px-5 py-4" style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <div className="w-32 flex-shrink-0">
                        <span className="text-red-600 text-xs mr-0.5">*</span>
                        <span className="text-sm text-gray-800">{label}</span>
                      </div>
                      <input
                        type="text"
                        placeholder={placeholder}
                        value={formValues[key] || ""}
                        onChange={(e) => handleFieldChange(key, e.target.value)}
                        className="flex-1 text-sm text-gray-700 placeholder-gray-300 outline-none text-right bg-transparent"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 px-5 py-5">
                <button
                  onClick={() => { setShowModal(false); setFormValues({}); }}
                  className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                  style={{ backgroundColor: "#e60000" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                  style={{ backgroundColor: "#f4a0a0" }}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment type bottom sheet */}
      {showTypeSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
          onClick={() => setShowTypeSheet(false)}
        >
          <div className="w-full bg-white rounded-t-2xl pb-6" onClick={(e) => e.stopPropagation()}>
            {PAYMENT_TYPES.map((type) => (
              <button
                key={type}
                className="w-full py-4 text-center text-base text-gray-800"
                style={{ borderBottom: "1px solid #f3f4f6" }}
                onClick={() => { setPaymentType(type); setShowTypeSheet(false); }}
              >
                {type}
              </button>
            ))}
            <button className="w-full py-4 text-center text-base text-gray-800" onClick={() => setShowTypeSheet(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Create Order modal */}
      {showOrderModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(80,0,0,0.45)" }}
        >
          <div className="w-11/12 max-w-sm bg-white rounded-2xl overflow-hidden">
            <div className="px-5 pt-3 pb-2" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <div className="flex items-center">
                <span className="text-sm text-gray-800 w-36 flex-shrink-0">Amount (USD)</span>
                <input
                  type="number"
                  placeholder="Enter Amount"
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  className="flex-1 text-sm text-gray-700 placeholder-gray-300 outline-none text-right bg-transparent"
                />
              </div>
              {usdAmount !== "" && parseFloat(usdAmount) > 0 && parseFloat(usdAmount) < 55 && !orderError && (
                <p className="text-right text-xs mt-1 pb-1" style={{ color: "#e60000" }}>
                  Minimum order amount is 55 USDT
                </p>
              )}
              {orderError && (
                <p className="text-right text-xs mt-1 pb-1" style={{ color: "#e60000" }}>
                  {orderError}
                </p>
              )}
            </div>
            <div className="flex items-center px-5 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <span className="text-sm text-gray-800 w-36 flex-shrink-0">Amount (Rupees)</span>
              <span className="flex-1 text-sm text-right" style={{ color: usdAmount ? "#374151" : "#d1d5db" }}>
                {usdAmount && parseFloat(usdAmount) >= 0
                  ? (parseFloat(usdAmount) * selectedFunding.rate).toFixed(0)
                  : "Enter Amount"}
              </span>
            </div>
            <div className="flex items-start px-5 py-3" style={{ borderBottom: "1px solid #f3f4f6" }}>
              <span className="text-sm text-gray-800 w-36 flex-shrink-0 pt-0.5">Types of Funding</span>
              <div className="flex-1 flex flex-col gap-2">
                {FUNDING_TYPES.map((ft) => (
                  <button key={ft.label} onClick={() => setSelectedFunding(ft)} className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{
                        border: selectedFunding.rate === ft.rate ? "none" : "2px solid #d1d5db",
                        backgroundColor: selectedFunding.rate === ft.rate ? "#2563eb" : "transparent",
                      }}
                    >
                      {selectedFunding.rate === ft.rate && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                          <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span className="text-sm text-gray-800">{ft.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 px-5 py-4">
              <button
                onClick={() => { setShowOrderModal(false); setOrderError(""); setUsdAmount(""); }}
                className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                style={{ backgroundColor: "#e60000" }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateOrder}
                disabled={!usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > balance}
                className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                style={{
                  backgroundColor: "#f4a0a0",
                  opacity: !usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > balance ? 0.6 : 1,
                  cursor: !usdAmount || parseFloat(usdAmount) < 55 || parseFloat(usdAmount) > balance ? "not-allowed" : "pointer",
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
        >
          <div className="bg-white rounded-2xl overflow-hidden w-72">
            <div className="px-6 pt-6 pb-4 text-center">
              <p className="text-base font-semibold text-gray-900">Confirm Delete?</p>
              <p className="mt-1 text-xs text-gray-500">Are you sure you want to delete this bank card?</p>
            </div>
            <div className="flex" style={{ borderTop: "1px solid #f3f4f6" }}>
              <button
                className="flex-1 py-4 text-sm font-semibold text-gray-800 text-center"
                style={{ borderRight: "1px solid #f3f4f6" }}
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="flex-1 py-4 text-sm font-semibold text-center"
                style={{ color: "#2563eb" }}
                onClick={handleDelete}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
