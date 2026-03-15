import { useState } from "react";
import { useLocation } from "wouter";
import { ChevronLeft, Search, ChevronRight } from "lucide-react";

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

export default function BankUpPage() {
  const [, setLocation] = useLocation();
  const [showModal, setShowModal] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentType>("India Card");
  const [showTypeSheet, setShowTypeSheet] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  const handleFieldChange = (key: string, val: string) => {
    setFormValues((prev) => ({ ...prev, [key]: val }));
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

      {/* Empty main area */}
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

      {/* Modal overlay */}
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
              {/* Payment type selector row */}
              <button
                className="w-full flex items-center px-5 py-4"
                style={{ borderBottom: "1px solid #f3f4f6" }}
                onClick={() => setShowTypeSheet(true)}
              >
                <div className="flex-1 text-left">
                  <span className="text-sm text-gray-800 leading-tight">
                    Select Payment{"\n"}
                    <span className="block">Type</span>
                  </span>
                  <span className="text-red-700 text-xs">*</span>
                </div>
                <span className="text-sm text-gray-500 mr-2">{paymentType}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>

              {paymentType === "UPI" ? (
                /* UPI fields */
                <div>
                  {[
                    { key: "upiId", label: "UPI ID", placeholder: "Enter UPI ID" },
                    { key: "receiverName", label: "Receiver Name", placeholder: "Enter Receiver Name" },
                  ].map(({ key, label, placeholder }) => (
                    <div
                      key={key}
                      className="flex items-center px-5 py-4"
                      style={{ borderBottom: "1px solid #f3f4f6" }}
                    >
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
                /* India Card / Business Account fields */
                <div>
                  {CARD_FIELDS.map(({ key, label, placeholder }) => (
                    <div
                      key={key}
                      className="flex items-center px-5 py-4"
                      style={{ borderBottom: "1px solid #f3f4f6" }}
                    >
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

              {/* Buttons */}
              <div className="flex gap-3 px-5 py-5">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-lg text-white text-sm font-semibold"
                  style={{ backgroundColor: "#e60000" }}
                >
                  Cancel
                </button>
                <button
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
          <div
            className="w-full bg-white rounded-t-2xl pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            {PAYMENT_TYPES.map((type) => (
              <button
                key={type}
                className="w-full py-4 text-center text-base text-gray-800"
                style={{ borderBottom: "1px solid #f3f4f6" }}
                onClick={() => {
                  setPaymentType(type);
                  setShowTypeSheet(false);
                }}
              >
                {type}
              </button>
            ))}
            <button
              className="w-full py-4 text-center text-base text-gray-800"
              onClick={() => setShowTypeSheet(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
