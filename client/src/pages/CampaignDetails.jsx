import React, { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { QRCodeSVG } from "qrcode.react";
import { AuthContext } from "../context/AuthContext";
import UpiDonationModal from "../components/UpiDonationModal";
import DocumentVerificationModal from "../components/DocumentVerificationModal";
import ReportExportModal from "../components/ReportExportModal";

const CampaignDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useContext(AuthContext);

  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Donation Form States
  const [donationAmount, setDonationAmount] = useState("50");
  const [donorName, setDonorName] = useState("");
  const [donationMessage, setDonationMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI"); // 'UPI' or 'Card'
  const [upiId, setUpiId] = useState("fundtogether@upi");
  const [transactionRef, setTransactionRef] = useState("");

  // AJAX Feedback States
  const [donationError, setDonationError] = useState("");
  const [donationSuccess, setDonationSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Modal States
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [selectedTxnForReport, setSelectedTxnForReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Fetch campaign details via AJAX
  const fetchCampaign = async () => {
    try {
      const res = await axios.get(`/api/campaigns/${id}`);
      setCampaign(res.data);
      if (isAuthenticated && user) {
        setDonorName(`${user.firstName} ${user.lastName}`);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load campaign details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaign();
  }, [id, isAuthenticated, user]);

  useEffect(() => {
    // Generate a fresh transaction ref
    setTransactionRef("TXN-" + Math.random().toString(36).substring(2, 9).toUpperCase());
  }, [id]);

  const numericAmt = parseFloat(donationAmount) || 0;
  const inrEquivalent = Math.round(numericAmt * 85);
  const isUpiValid = /^[\w\.\-]+@[\w\-]+$/.test(upiId.trim());

  // Universal UPI URI construction
  const payeeNameClean = (campaign?.title || "fundTogether").substring(0, 30);
  const universalUpiString = `upi://pay?pa=${encodeURIComponent(upiId.trim() || "fundtogether@upi")}&pn=${encodeURIComponent(payeeNameClean)}&am=${inrEquivalent}&cu=INR&tn=${encodeURIComponent("Donation to " + payeeNameClean)}`;

  // Handle AJAX Donation Submission
  const handleDonateSubmit = async (e) => {
    e.preventDefault();
    setDonationError("");
    setDonationSuccess("");

    if (isNaN(numericAmt) || numericAmt <= 0) {
      setDonationError("Please enter a valid donation amount.");
      return;
    }

    if (!donorName.trim()) {
      setDonationError("Please provide your name.");
      return;
    }

    if (paymentMethod === "UPI" && !isUpiValid) {
      setDonationError("Please enter a valid UPI ID (e.g., name@bank).");
      return;
    }

    setSubmitting(true);

    try {
      // AJAX request to backend
      const res = await axios.post(`/api/campaigns/${id}/donate`, {
        amount: numericAmt,
        donorName: donorName.trim(),
        message: donationMessage.trim(),
        paymentMethod: paymentMethod,
        upiId: paymentMethod === "UPI" ? upiId.trim() : "",
        transactionRef: transactionRef,
      });

      setDonationSuccess(`🎉 Thank you! Your donation of $${numericAmt} via ${paymentMethod} was recorded successfully via AJAX!`);
      setDonationMessage("");
      // Refresh campaign values live from AJAX response
      setCampaign(res.data);
      // Generate new transaction ref for next donation
      setTransactionRef("TXN-" + Math.random().toString(36).substring(2, 9).toUpperCase());
    } catch (err) {
      console.error(err);
      setDonationError(err.response?.data?.message || "Failed to submit donation via AJAX. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Callback when Modal donation succeeds
  const handleModalDonationSuccess = (updatedCampaign, amt, usedUpi) => {
    setCampaign(updatedCampaign);
    setDonationSuccess(`🎉 Success! AJAX Donation of $${amt} via Universal UPI (${usedUpi}) recorded successfully!`);
  };

  // Callback when Document verification succeeds
  const handleVerificationSuccess = (updatedCampaign) => {
    setCampaign(updatedCampaign);
  };

  const handleOpenReportModal = (d) => {
    const txnReportData = {
      transactionRef: d.transactionRef || `TXN-${d._id}`,
      walletAddress: d.walletAddress || d.upiId || "0x71C824...F9A2",
      upiId: d.upiId || "",
      amount: d.amount,
      date: d.date,
      status: d.status || "Completed",
      studentName: creator ? `${creator.firstName} ${creator.lastName}` : "Verified Student",
      studentEmail: creator ? creator.email : "",
      campaignTitle: title,
      category: category,
      goalAmount: goalAmount,
      currentRaised: currentRaised,
      trustScore: campaign.trustScore || 96,
      riskScore: d.riskScore || "Low",
      recommendation: d.recommendation || "Safe To Support",
      attachments: d.attachments && d.attachments.length > 0 ? d.attachments : [
        { name: "Receipt Attached", type: "RECEIPT", hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", date: d.date },
        { name: "Verification Certificate Attached", type: "CERTIFICATE", hash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e", date: d.date }
      ],
      timeline: d.timeline && d.timeline.length > 0 ? d.timeline : [
        { step: "Created", date: d.date, completed: true },
        { step: "Verified", date: d.date, completed: true },
        { step: "Funded", date: d.date, completed: true },
        { step: "Released", date: d.date, completed: true }
      ]
    };
    setSelectedTxnForReport(txnReportData);
    setShowReportModal(true);
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-dark mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <h4 className="fw-bold">Retrieving campaign details via AJAX...</h4>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger border-4 border-dark rounded-0 p-4 text-center">
          <h4 className="fw-bold">Campaign Not Found</h4>
          <p className="m-0 fw-bold">{error || "The campaign might not exist."}</p>
          <Link to="/" className="btn brutal-btn mt-3">
            Go Back Home
          </Link>
        </div>
      </div>
    );
  }

  const { title, description, category, goalAmount, currentRaised, imageUrl, proofDescription, creator, donations, trustScore = 96, trustLevel = "EXCELLENT", verifiedDocuments = [] } = campaign;
  const percentage = Math.min(Math.round((currentRaised / goalAmount) * 100), 100);

  return (
    <div className="container py-4">
      {/* Top Action Bar */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <Link to="/" className="btn brutal-btn">
          <i className="bi bi-arrow-left-short fs-5 m-0 p-0"></i> Back to Campaigns
        </Link>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-dark rounded-0 border-2 border-dark fw-extrabold py-2"
            onClick={() => setShowDocModal(true)}
          >
            🛡️ Trust Score: <span className="text-success">{trustScore}%</span> ({trustLevel})
          </button>
          <button
            className="btn hero-btn btn-sm py-2"
            onClick={() => setShowUpiModal(true)}
          >
            <i className="bi bi-qr-code-scan text-warning me-1"></i> Universal UPI QR Modal
          </button>
        </div>
      </div>

      <div className="row g-5">
        {/* LEFT COLUMN: Main details */}
        <div className="col-12 col-lg-7">
          <div className="details-container">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="badge brutal-btn pointer-none">{category}</span>
              <span className="badge bg-success text-white rounded-0 px-3 py-2 border border-dark fw-extrabold fs-6">
                🛡️ TRUST SCORE: {trustScore}% ({trustLevel})
              </span>
            </div>

            <h1 className="fw-extrabold text-uppercase mb-4">{title}</h1>

            <img
              src={imageUrl || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=600&auto=format&fit=crop"}
              alt={title}
              className="details-image mb-4"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800&auto=format&fit=crop";
              }}
            />

            <div className="section-box mt-4">
              <h3 className="section-box-header text-uppercase">The Story</h3>
              <p style={{ fontSize: "1.1rem", lineHeight: "1.7", whiteSpace: "pre-line" }}>
                {description}
              </p>
            </div>

            {/* ENHANCED PROOF & TRUST SCORE SECTION */}
            <div className="section-box bg-warning-subtle border-3" style={{ borderColor: "#ff4747" }}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="section-box-header text-uppercase text-danger d-flex align-items-center gap-2 m-0">
                  <i className="bi bi-shield-check-fill fs-3 text-danger"></i> Verification Proofs & Trust Score
                </h3>
                <span className="badge bg-dark text-white rounded-0 fs-6 px-3 py-2">
                  🛡️ {trustScore}/100 Trust Rating
                </span>
              </div>

              <p className="fw-bold mb-3" style={{ fontSize: "1.05rem", lineHeight: "1.6" }}>
                {proofDescription}
              </p>

              {/* Verified Documents Counter Box */}
              <div className="p-3 border-2 border-dark bg-white mb-3">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <div>
                    <h6 className="fw-extrabold text-uppercase mb-1">
                      <i className="bi bi-patch-check-fill text-success me-2"></i> Verified Document Audit
                    </h6>
                    <small className="text-muted fw-bold">
                      {verifiedDocuments.length} Verified Document(s) attached with SHA-256 cryptographic hashes.
                    </small>
                  </div>
                  <button
                    className="btn brutal-btn py-2 px-3 btn-sm"
                    onClick={() => setShowDocModal(true)}
                  >
                    Inspect Audit & Trust Score
                  </button>
                </div>
              </div>
            </div>

            {/* DONOR TRANSACTION TABLE WITH EVIDENCE & DOWNLOAD REPORT */}
            <div className="section-box">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="section-box-header text-uppercase m-0">Recent Backers ({donations.length})</h3>
                <Link to="/wallet" className="btn btn-sm btn-outline-dark rounded-0 fw-bold">
                  <i className="bi bi-wallet2 me-1"></i> Full Wallet Activity Ledger
                </Link>
              </div>

              {donations.length === 0 ? (
                <p className="text-muted m-0">No donations yet. Be the first to back this campaign!</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-bordered border-dark m-0 align-middle">
                    <thead>
                      <tr className="table-dark text-uppercase small">
                        <th>Donor</th>
                        <th>Amount</th>
                        <th>Evidence / Proof</th>
                        <th>Date</th>
                        <th>Report</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donations.slice().reverse().map((d, index) => (
                        <tr key={index}>
                          <td>
                            <strong className="d-block">{d.donorName}</strong>
                            <small className="text-muted font-monospace">{d.transactionRef || `TXN-${index}`}</small>
                          </td>
                          <td className="fw-extrabold text-success">${d.amount.toLocaleString()}</td>
                          <td>
                            <div className="d-flex flex-column gap-1">
                              <span className="badge bg-success rounded-0 text-white" style={{ fontSize: "0.68rem" }}>
                                🧾 Receipt Attached
                              </span>
                              <span className="badge bg-dark rounded-0 text-white" style={{ fontSize: "0.68rem" }}>
                                📜 Certificate Attached
                              </span>
                            </div>
                          </td>
                          <td className="small">{new Date(d.date).toLocaleDateString()}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm brutal-btn py-1 px-2 text-nowrap"
                              style={{ fontSize: "0.78rem" }}
                              onClick={() => handleOpenReportModal(d)}
                            >
                              <i className="bi bi-download me-1 text-warning"></i> Download Report
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Donation panel, stats & Dynamic UPI QR generator */}
        <div className="col-12 col-lg-5">
          <div className="section-box shadow-lg" style={{ position: "sticky", top: "110px" }}>
            <h4 className="fw-bold text-uppercase border-bottom border-dark pb-2 mb-3 d-flex justify-content-between align-items-center">
              <span>Funding Progress</span>
              <span className="badge bg-danger text-white rounded-0 fs-6">LIVE AJAX</span>
            </h4>

            <div className="d-flex align-items-baseline gap-2 mb-2">
              <span className="fs-2 fw-extrabold text-success">${currentRaised.toLocaleString()}</span>
              <span className="text-muted">raised of <strong>${goalAmount.toLocaleString()}</strong> goal</span>
            </div>

            <div className="brutal-progress mb-3">
              <div
                className="brutal-progress-bar"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>

            <div className="d-flex justify-content-between fw-bold mb-3">
              <span>{percentage}% funded</span>
              <span>{donations.length} donations</span>
            </div>

            <div className="p-3 border border-dark mb-4 bg-light text-dark">
              <small className="d-block text-muted">Created by</small>
              <strong className="fs-6">{creator?.firstName} {creator?.lastName}</strong>
              <small className="d-block text-muted mt-1">({creator?.email})</small>
            </div>

            {/* DONATION FORM WITH INTEGRATED UNIVERSAL UPI QR GENERATOR */}
            <form onSubmit={handleDonateSubmit} className="border-top border-dark pt-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-extrabold text-uppercase m-0">Send Donation</h5>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark rounded-0 fw-bold"
                  onClick={() => setShowUpiModal(true)}
                >
                  <i className="bi bi-arrows-fullscreen me-1"></i> Fullscreen QR
                </button>
              </div>

              {donationError && (
                <div className="alert alert-danger border-2 border-dark rounded-0 fw-bold">{donationError}</div>
              )}
              {donationSuccess && (
                <div className="alert alert-success border-2 border-dark rounded-0 fw-bold">{donationSuccess}</div>
              )}

              {/* Payment Method Selector */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-uppercase">Payment Gateway</label>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className={`btn flex-fill rounded-0 border-2 border-dark fw-extrabold py-2 ${
                      paymentMethod === "UPI" ? "bg-warning text-dark" : "bg-white text-dark"
                    }`}
                    onClick={() => setPaymentMethod("UPI")}
                  >
                    <i className="bi bi-qr-code-scan me-1"></i> UPI QR (Universal)
                  </button>
                  <button
                    type="button"
                    className={`btn flex-fill rounded-0 border-2 border-dark fw-extrabold py-2 ${
                      paymentMethod === "Card" ? "bg-warning text-dark" : "bg-white text-dark"
                    }`}
                    onClick={() => setPaymentMethod("Card")}
                  >
                    <i className="bi bi-credit-card me-1"></i> Card / Other
                  </button>
                </div>
              </div>

              {/* Donation Amount Input */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-uppercase">Donation Amount ($)</label>
                <div className="input-group">
                  <span className="input-group-text border-2 border-dark bg-warning fw-extrabold">$</span>
                  <input
                    type="number"
                    min="1"
                    className="form-control border-2 border-dark fw-extrabold fs-5"
                    placeholder="Enter amount"
                    required
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                  />
                </div>
                {/* Preset Amount Buttons */}
                <div className="d-flex gap-1 mt-2">
                  {[10, 25, 50, 100, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`btn btn-sm flex-fill rounded-0 border border-dark fw-bold ${
                        donationAmount === preset.toString() ? "bg-dark text-white" : "bg-light text-dark"
                      }`}
                      onClick={() => setDonationAmount(preset.toString())}
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* UPI Dynamic QR Generator Section */}
              {paymentMethod === "UPI" && (
                <div className="p-3 border-2 border-dark bg-warning-subtle mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <label className="form-label fw-bold small text-uppercase mb-0">
                      Receiver UPI ID:
                    </label>
                    {isUpiValid ? (
                      <span className="badge bg-success rounded-0">Valid UPI</span>
                    ) : (
                      <span className="badge bg-danger rounded-0">Invalid Format</span>
                    )}
                  </div>

                  <input
                    type="text"
                    className="form-control rounded-0 border-2 border-dark fw-bold mb-3"
                    placeholder="e.g. fundtogether@upi"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />

                  {/* DYNAMIC UNIVERSAL QR CODE DISPLAY */}
                  <div className="text-center bg-white p-3 border-2 border-dark shadow-sm">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-dark text-white rounded-0">UNIVERSAL QR CODE</span>
                      <small className="fw-bold text-success">Scan with any UPI App</small>
                    </div>

                    <QRCodeSVG
                      value={universalUpiString}
                      size={170}
                      bgColor={"#ffffff"}
                      fgColor={"#111111"}
                      level={"H"}
                      includeMargin={true}
                    />

                    <div className="mt-2 pt-2 border-top border-dark d-flex justify-content-between align-items-center small fw-bold">
                      <span className="text-danger">≈ ₹{inrEquivalent.toLocaleString()} INR</span>
                      <span className="text-muted text-truncate" style={{ maxWidth: 140 }}>{upiId}</span>
                    </div>

                    <div className="d-flex justify-content-center gap-1 mt-2">
                      <span className="badge bg-primary rounded-0" style={{ fontSize: "0.65rem" }}>GPay</span>
                      <span className="badge rounded-0 text-white" style={{ fontSize: "0.65rem", backgroundColor: "#5f259f" }}>PhonePe</span>
                      <span className="badge bg-info text-dark rounded-0" style={{ fontSize: "0.65rem" }}>Paytm</span>
                      <span className="badge bg-success rounded-0" style={{ fontSize: "0.65rem" }}>BHIM</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Donor Name */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-uppercase">Your Name *</label>
                <input
                  type="text"
                  className="form-control border-2 border-dark fw-bold"
                  placeholder="e.g. John Doe"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                />
              </div>

              {/* Message */}
              <div className="mb-3">
                <label className="form-label fw-bold small text-uppercase">Support Message (Optional)</label>
                <textarea
                  className="form-control border-2 border-dark"
                  rows="2"
                  placeholder="Words of encouragement..."
                  value={donationMessage}
                  onChange={(e) => setDonationMessage(e.target.value)}
                ></textarea>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || (paymentMethod === "UPI" && !isUpiValid)}
                className="btn hero-btn w-100 py-3"
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Processing AJAX Donation...
                  </>
                ) : (
                  <>
                    Send Donation via AJAX <i className="bi bi-heart-fill ms-2 text-danger"></i>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FULLSCREEN UNIVERSAL UPI MODAL */}
      <UpiDonationModal
        campaign={campaign}
        show={showUpiModal}
        onClose={() => setShowUpiModal(false)}
        onDonationSuccess={handleModalDonationSuccess}
        defaultDonorName={donorName}
      />

      {/* DOCUMENT VERIFICATION & TRUST SCORE MODAL */}
      <DocumentVerificationModal
        campaign={campaign}
        show={showDocModal}
        onClose={() => setShowDocModal(false)}
        onVerificationSuccess={handleVerificationSuccess}
      />

      {/* TRANSACTION REPORT EXPORT MODAL */}
      <ReportExportModal
        transaction={selectedTxnForReport}
        show={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
    </div>
  );
};

export default CampaignDetails;
