import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import axios from "axios";

const UpiDonationModal = ({ campaign, show, onClose, onDonationSuccess, defaultDonorName = "" }) => {
  const [upiId, setUpiId] = useState("fundtogether@upi");
  const [donorName, setDonorName] = useState(defaultDonorName);
  const [amount, setAmount] = useState("25");
  const [currency, setCurrency] = useState("INR"); // 'INR' or 'USD'
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1); // 1: Setup & Generate QR, 2: Scan & Pay / Confirm
  const [transactionRef, setTransactionRef] = useState("");

  // AJAX states
  const [qrMeta, setQrMeta] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedField, setCopiedField] = useState("");

  // Sync donor name if passed
  useEffect(() => {
    if (defaultDonorName && !donorName) {
      setDonorName(defaultDonorName);
    }
  }, [defaultDonorName]);

  // Generate random transaction ref when modal opens
  useEffect(() => {
    if (show) {
      const randomRef = "UPI-" + Math.random().toString(36).substring(2, 9).toUpperCase();
      setTransactionRef(randomRef);
      setErrorMsg("");
      setStep(1);
    }
  }, [show]);

  // AJAX function to request UPI Payload from Backend
  const generateUpiPayloadWithAjax = async (targetUpi, targetAmt) => {
    try {
      setLoadingQr(true);
      const res = await axios.post("/api/campaigns/generate-upi-qr", {
        upiId: targetUpi,
        amount: targetAmt,
        payeeName: campaign?.title || "fundTogether Campaign",
        note: `Donation for ${campaign?.title || "Campaign"}`
      });
      setQrMeta(res.data);
    } catch (err) {
      console.error("AJAX QR Generation error:", err);
    } finally {
      setLoadingQr(false);
    }
  };

  // Trigger AJAX call whenever upiId or amount changes
  useEffect(() => {
    if (show && upiId && amount) {
      const timer = setTimeout(() => {
        generateUpiPayloadWithAjax(upiId, amount);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [upiId, amount, show, campaign]);

  if (!show || !campaign) return null;

  // Amount conversion helpers
  const numericAmt = parseFloat(amount) || 0;
  const inrAmount = currency === "USD" ? Math.round(numericAmt * 85) : numericAmt;
  const displayString = currency === "USD" ? `$${numericAmt}` : `₹${numericAmt}`;

  // Formatted UPI String
  const payeeNameClean = (campaign.title || "fundTogether").substring(0, 30);
  const upiString = qrMeta?.upiUri || `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeNameClean)}&am=${inrAmount}&cu=INR&tn=${encodeURIComponent("Donation to " + payeeNameClean)}`;

  // Validate UPI format
  const isUpiValid = /^[\w\.\-]+@[\w\-]+$/.test(upiId.trim());

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const handlePresetClick = (presetVal) => {
    setAmount(presetVal.toString());
  };

  // Submit Donation via AJAX
  const handleConfirmDonation = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!donorName.trim()) {
      setErrorMsg("Please enter your name as donor.");
      return;
    }

    if (numericAmt <= 0) {
      setErrorMsg("Please enter a valid donation amount.");
      return;
    }

    if (!isUpiValid) {
      setErrorMsg("Please enter a valid UPI ID (e.g. name@bank).");
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post(`/api/campaigns/${campaign._id}/donate`, {
        amount: numericAmt,
        donorName: donorName.trim(),
        message: message.trim(),
        paymentMethod: "UPI",
        upiId: upiId.trim(),
        transactionRef: transactionRef.trim(),
      });

      // Notify parent component via AJAX callback
      onDonationSuccess(res.data, numericAmt, upiId.trim());
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to process AJAX donation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.75)", zIndex: 1050 }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-4 border-dark rounded-0 shadow-lg bg-body">
          {/* MODAL HEADER */}
          <div className="modal-header border-bottom border-dark bg-warning p-3">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-dark text-white rounded-0 px-2 py-1 fs-6">UPI AJAX PAY</span>
              <h5 className="modal-title fw-extrabold text-uppercase text-dark mb-0">
                Universal UPI QR Code Generator
              </h5>
            </div>
            <button
              type="button"
              className="btn-close opacity-100 border-2 border-dark"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          {/* MODAL BODY */}
          <div className="modal-body p-4">
            {/* STEP PROGRESS BAR */}
            <div className="d-flex border border-dark mb-4 bg-light">
              <button
                className={`btn rounded-0 flex-fill fw-bold py-2 ${step === 1 ? "bg-dark text-white" : "text-dark"}`}
                onClick={() => setStep(1)}
              >
                1. Set UPI ID & Amount
              </button>
              <button
                className={`btn rounded-0 flex-fill fw-bold py-2 ${step === 2 ? "bg-dark text-white" : "text-dark"}`}
                onClick={() => {
                  if (donorName && numericAmt > 0 && isUpiValid) setStep(2);
                  else setErrorMsg("Please complete step 1 details first.");
                }}
              >
                2. Universal QR Code & Scan
              </button>
            </div>

            {errorMsg && (
              <div className="alert alert-danger border-2 border-dark rounded-0 fw-bold mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill fs-5"></i>
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="row g-4">
              {/* LEFT COLUMN: Input Details */}
              <div className="col-12 col-md-6">
                <div className="p-3 border border-dark bg-white h-100">
                  <h6 className="fw-extrabold text-uppercase border-bottom border-dark pb-2 mb-3">
                    <i className="bi bi-person-fill text-danger me-2"></i>Donor Details
                  </h6>

                  {/* Donor Name */}
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-uppercase">Your Name / Alias *</label>
                    <input
                      type="text"
                      className="form-control rounded-0 border-2 border-dark fw-bold"
                      placeholder="e.g. Rahul Sharma"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                    />
                  </div>

                  {/* Target UPI ID Input */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label fw-bold small text-uppercase mb-0">
                        Receiver / Custom UPI ID *
                      </label>
                      {isUpiValid ? (
                        <span className="badge bg-success rounded-0">
                          <i className="bi bi-check-circle-fill me-1"></i>Valid UPI
                        </span>
                      ) : (
                        <span className="badge bg-danger rounded-0">Enter Valid ID</span>
                      )}
                    </div>
                    <div className="input-group">
                      <span className="input-group-text rounded-0 border-2 border-dark bg-light fw-bold">
                        <i className="bi bi-qr-code-scan"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control rounded-0 border-2 border-dark fw-bold"
                        placeholder="e.g. fundtogether@upi"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                      />
                    </div>
                    <small className="text-muted d-block mt-1">
                      Type any UPI ID (e.g. <code>fundtogether@upi</code>, <code>cause@okaxis</code>). The Universal QR will update live via AJAX!
                    </small>
                  </div>

                  {/* Preset UPI Handles */}
                  <div className="mb-3">
                    <small className="fw-bold d-block mb-1">Quick Select Handles:</small>
                    <div className="d-flex flex-wrap gap-1">
                      {["fundtogether@upi", "campaign@okaxis", "support@ybl", "donate@paytm"].map((handle) => (
                        <button
                          key={handle}
                          type="button"
                          className={`btn btn-sm rounded-0 border-2 border-dark py-0 px-2 fw-bold ${
                            upiId === handle ? "bg-dark text-white" : "bg-light text-dark"
                          }`}
                          onClick={() => setUpiId(handle)}
                        >
                          {handle}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Donation Amount */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label fw-bold small text-uppercase mb-0">Donation Amount *</label>
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className={`btn rounded-0 border-dark py-0 px-2 fw-bold ${currency === "USD" ? "btn-dark" : "btn-outline-dark"}`}
                          onClick={() => setCurrency("USD")}
                        >
                          USD ($)
                        </button>
                        <button
                          type="button"
                          className={`btn rounded-0 border-dark py-0 px-2 fw-bold ${currency === "INR" ? "btn-dark" : "btn-outline-dark"}`}
                          onClick={() => setCurrency("INR")}
                        >
                          INR (₹)
                        </button>
                      </div>
                    </div>
                    <div className="input-group">
                      <span className="input-group-text rounded-0 border-2 border-dark bg-warning fw-extrabold fs-5">
                        {currency === "USD" ? "$" : "₹"}
                      </span>
                      <input
                        type="number"
                        min="1"
                        className="form-control rounded-0 border-2 border-dark fw-extrabold fs-5"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Quick Preset Amount Buttons */}
                  <div className="mb-3">
                    <small className="fw-bold d-block mb-1">Quick Presets:</small>
                    <div className="d-flex gap-2">
                      {(currency === "USD" ? [10, 25, 50, 100] : [100, 500, 1000, 2500]).map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={`btn btn-sm flex-fill rounded-0 border-2 border-dark fw-bold ${
                            amount === preset.toString() ? "bg-warning text-dark" : "bg-light text-dark"
                          }`}
                          onClick={() => handlePresetClick(preset)}
                        >
                          {currency === "USD" ? `$${preset}` : `₹${preset}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Support Message */}
                  <div className="mb-0">
                    <label className="form-label fw-bold small text-uppercase">Encouraging Note (Optional)</label>
                    <textarea
                      className="form-control rounded-0 border-2 border-dark"
                      rows="2"
                      placeholder="Best wishes for this noble cause!"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Dynamic Universal QR Code Display */}
              <div className="col-12 col-md-6">
                <div className="p-3 border border-dark bg-light h-100 text-center d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center justify-content-between border-bottom border-dark pb-2 mb-3">
                      <span className="badge bg-danger text-white rounded-0">DYNAMIC QR</span>
                      <small className="fw-bold text-muted">Auto-Updated via AJAX</small>
                    </div>

                    {/* QR Code Container */}
                    <div className="position-relative bg-white border-3 border-dark p-3 d-inline-block shadow mb-3">
                      {loadingQr ? (
                        <div className="p-4 d-flex flex-column align-items-center justify-content-center" style={{ width: 190, height: 190 }}>
                          <div className="spinner-border text-dark mb-2" role="status"></div>
                          <small className="fw-bold">Generating QR...</small>
                        </div>
                      ) : (
                        <QRCodeSVG
                          value={upiString}
                          size={190}
                          bgColor={"#ffffff"}
                          fgColor={"#111111"}
                          level={"H"}
                          includeMargin={true}
                        />
                      )}
                      <div className="mt-2 pt-2 border-top border-dark d-flex justify-content-between align-items-center">
                        <span className="fw-extrabold text-danger fs-6">{displayString}</span>
                        <small className="fw-bold text-truncate text-muted" style={{ maxWidth: 120 }}>{upiId}</small>
                      </div>
                    </div>

                    {/* Supported UPI Apps Bar */}
                    <div className="p-2 border border-dark bg-white mb-3">
                      <small className="fw-bold d-block mb-1 text-uppercase text-muted" style={{ fontSize: "0.75rem" }}>
                        Scan with any UPI App:
                      </small>
                      <div className="d-flex justify-content-center flex-wrap gap-2 fw-bold" style={{ fontSize: "0.8rem" }}>
                        <span className="badge bg-primary rounded-0">GPay</span>
                        <span className="badge bg-purple rounded-0" style={{ backgroundColor: "#5f259f" }}>PhonePe</span>
                        <span className="badge bg-info text-dark rounded-0">Paytm</span>
                        <span className="badge bg-success rounded-0">BHIM</span>
                        <span className="badge bg-warning text-dark rounded-0">Amazon Pay</span>
                      </div>
                    </div>

                    {/* Copyable UPI Details */}
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm brutal-btn flex-fill py-1 text-nowrap"
                        onClick={() => handleCopy(upiId, "upiId")}
                      >
                        {copiedField === "upiId" ? "Copied UPI ID!" : "Copy UPI ID"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm brutal-btn flex-fill py-1 text-nowrap"
                        onClick={() => handleCopy(upiString, "link")}
                      >
                        {copiedField === "link" ? "Copied Link!" : "Copy Payment Link"}
                      </button>
                    </div>
                  </div>

                  {/* Transaction Ref & Confirmation */}
                  <div className="mt-3 pt-3 border-top border-dark text-start">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <small className="fw-bold text-muted">Transaction Ref ID:</small>
                      <code className="fw-bold text-dark">{transactionRef}</code>
                    </div>

                    <button
                      type="button"
                      disabled={submitting || !donorName || numericAmt <= 0 || !isUpiValid}
                      className="btn hero-btn w-100 py-2 justify-content-center text-uppercase"
                      onClick={handleConfirmDonation}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Processing AJAX Donation...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle-fill text-warning me-1"></i> I Have Paid / Submit Donation
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MODAL FOOTER */}
          <div className="modal-footer border-top border-dark bg-light p-3 d-flex justify-content-between">
            <small className="fw-bold text-muted">
              <i className="bi bi-shield-lock-fill text-success me-1"></i> Encrypted Direct AJAX UPI Transfer
            </small>
            <button type="button" className="btn brutal-btn py-1 px-3" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpiDonationModal;
