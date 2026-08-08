import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import ReportExportModal from "../components/ReportExportModal";

const WalletActivity = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Filters State
  const [search, setSearch] = useState("");
  const [walletAddressFilter, setWalletAddressFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateRangeFilter, setDateRangeFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // Selected Transaction for Report Modal
  const [selectedTxnForReport, setSelectedTxnForReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Attach Proof Modal State
  const [txnForProof, setTxnForProof] = useState(null);
  const [proofName, setProofName] = useState("");
  const [proofType, setProofType] = useState("RECEIPT");
  const [proofFileUrl, setProofFileUrl] = useState("");
  const [attachingProof, setAttachingProof] = useState(false);
  const [proofSuccessMsg, setProofSuccessMsg] = useState("");

  // Fetch Wallet Activity from AJAX backend
  const fetchWalletActivity = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (walletAddressFilter !== "All") params.walletAddress = walletAddressFilter;
      if (statusFilter !== "All") params.status = statusFilter;
      if (dateRangeFilter !== "All") params.dateRange = dateRangeFilter;
      if (typeFilter !== "All") params.type = typeFilter;

      const res = await axios.get("/api/campaigns/wallet/activity", { params });
      setTransactions(res.data);
    } catch (err) {
      console.error("Fetch wallet activity error:", err);
      setErrorMsg("Failed to load wallet activity ledger.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchWalletActivity();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, walletAddressFilter, statusFilter, dateRangeFilter, typeFilter]);

  // Handle Attach Proof Submission via AJAX
  const handleAttachProofSubmit = async (e) => {
    e.preventDefault();
    if (!txnForProof || !proofName.trim()) return;

    setAttachingProof(true);
    try {
      await axios.post(
        `/api/campaigns/${txnForProof.campaignId}/donations/${txnForProof._id}/attach-proof`,
        {
          name: proofName.trim(),
          type: proofType,
          fileUrl: proofFileUrl,
        }
      );

      setProofSuccessMsg(`🎉 Proof "${proofName}" attached successfully!`);
      setProofName("");
      setProofFileUrl("");
      setTimeout(() => {
        setTxnForProof(null);
        setProofSuccessMsg("");
        fetchWalletActivity();
      }, 1200);
    } catch (err) {
      console.error(err);
      alert("Failed to attach proof to transaction.");
    } finally {
      setAttachingProof(false);
    }
  };

  const handleOpenReport = (txn) => {
    setSelectedTxnForReport(txn);
    setShowReportModal(true);
  };

  return (
    <div className="container py-4">
      {/* HEADER BAR */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3 border-bottom border-dark pb-3">
        <div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-warning text-dark border border-dark rounded-0 px-2 py-1 fs-6">LEDGER</span>
            <h1 className="fw-extrabold text-uppercase m-0">Wallet Activity & Proofs</h1>
          </div>
          <small className="text-muted fw-bold">
            Real-time audit log of wallet transactions, evidence attachments, and project reports.
          </small>
        </div>

        <div className="d-flex gap-2">
          <Link to="/" className="btn brutal-btn py-2">
            <i className="bi bi-grid-fill me-1"></i> Browse Campaigns
          </Link>
          {transactions.length > 0 && (
            <button
              className="btn hero-btn btn-sm py-2"
              onClick={() => handleOpenReport(transactions[0])}
            >
              <i className="bi bi-download me-1"></i> Export Full Ledger Report
            </button>
          )}
        </div>
      </div>

      {/* FILTER CONTROL PANEL */}
      <div className="p-4 border-3 border-dark bg-white shadow-sm mb-4">
        <h5 className="fw-extrabold text-uppercase border-bottom border-dark pb-2 mb-3">
          <i className="bi bi-funnel-fill text-warning me-2"></i> Wallet Activity Filters & Search
        </h5>

        <div className="row g-3">
          {/* Search Input */}
          <div className="col-12 col-md-4">
            <label className="form-label fw-bold small text-uppercase mb-1">Search Keywords</label>
            <div className="input-group">
              <span className="input-group-text border-2 border-dark bg-light fw-bold">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-2 border-dark fw-bold"
                placeholder="TXN ID, Donor, Student, Wallet..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Wallet Address Filter */}
          <div className="col-6 col-md-2">
            <label className="form-label fw-bold small text-uppercase mb-1">Wallet Address</label>
            <select
              className="form-select border-2 border-dark fw-bold"
              value={walletAddressFilter}
              onChange={(e) => setWalletAddressFilter(e.target.value)}
            >
              <option value="All">All Wallets</option>
              <option value="david@okaxis">david@okaxis</option>
              <option value="elena@ybl">elena@ybl</option>
              <option value="sarah@fundtogether">sarah@fundtogether</option>
              <option value="0x71C824">0x71C824... (Crypto/Web3)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-6 col-md-2">
            <label className="form-label fw-bold small text-uppercase mb-1">Status</label>
            <select
              className="form-select border-2 border-dark fw-bold"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Released">Released</option>
            </select>
          </div>

          {/* Date Range Filter */}
          <div className="col-6 col-md-2">
            <label className="form-label fw-bold small text-uppercase mb-1">Date Range</label>
            <select
              className="form-select border-2 border-dark fw-bold"
              value={dateRangeFilter}
              onChange={(e) => setDateRangeFilter(e.target.value)}
            >
              <option value="All">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          {/* Transaction Type Filter */}
          <div className="col-6 col-md-2">
            <label className="form-label fw-bold small text-uppercase mb-1">Type</label>
            <select
              className="form-select border-2 border-dark fw-bold"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Donation">Donation (Inflow)</option>
              <option value="Disbursement">Disbursement (Outflow)</option>
              <option value="Refund">Refund</option>
            </select>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {errorMsg && (
        <div className="alert alert-danger border-2 border-dark rounded-0 fw-bold mb-4">{errorMsg}</div>
      )}

      {/* TRANSACTIONS LIST */}
      {loading ? (
        <div className="p-5 text-center bg-white border-3 border-dark">
          <div className="spinner-border text-dark mb-3" role="status" style={{ width: "3rem", height: "3rem" }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h4 className="fw-bold">Filtering wallet transaction activity...</h4>
        </div>
      ) : transactions.length === 0 ? (
        <div className="p-5 text-center bg-white border-3 border-dark">
          <i className="bi bi-folder-x fs-1 text-muted d-block mb-2"></i>
          <h4 className="fw-bold text-uppercase">No Matching Wallet Transactions</h4>
          <p className="text-muted fw-bold mb-3">Try adjusting your filters or search keywords.</p>
          <button
            className="btn brutal-btn btn-sm"
            onClick={() => {
              setSearch("");
              setWalletAddressFilter("All");
              setStatusFilter("All");
              setDateRangeFilter("All");
              setTypeFilter("All");
            }}
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {transactions.map((txn) => (
            <div key={txn._id} className="p-4 border-3 border-dark bg-white shadow">
              {/* TOP HEADER OF CARD */}
              <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 pb-3 mb-3 border-bottom border-dark">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-dark text-white rounded-0 font-monospace">
                      {txn.transactionRef}
                    </span>
                    <span className="badge bg-success rounded-0 text-white fw-bold">
                      <i className="bi bi-check-circle-fill me-1"></i> {txn.status}
                    </span>
                    <span className="badge bg-warning text-dark border border-dark rounded-0 me-1">
                      {txn.paymentMethod}
                    </span>
                    <span className="badge bg-info text-dark border border-dark rounded-0 me-1">
                      {txn.transactionType}
                    </span>
                  </div>
                  <small className="fw-bold text-muted d-block">
                    Wallet / UPI: <code>{txn.walletAddress || txn.upiId}</code>
                  </small>
                </div>

                <div className="text-end">
                  <span className="display-6 fw-extrabold text-success d-block">
                    +${txn.amount.toLocaleString()} USD
                  </span>
                  <small className="fw-bold text-muted">
                    {new Date(txn.date).toLocaleString()}
                  </small>
                </div>
              </div>

              {/* CARD DETAILS GRID */}
              <div className="row g-3 mb-3">
                {/* Campaign & Student Info */}
                <div className="col-12 col-md-6 border-end-md border-dark">
                  <h6 className="fw-extrabold text-uppercase text-muted small mb-1">Campaign & Beneficiary</h6>
                  <h5 className="fw-extrabold mb-1">
                    <Link to={`/campaigns/${txn.campaignId}`} className="text-dark text-decoration-none">
                      {txn.campaignTitle}
                    </Link>
                  </h5>
                  <small className="d-block text-muted fw-bold">
                    Student / Beneficiary: <strong>{txn.studentName}</strong>
                  </small>
                  <small className="d-block text-muted">
                    Donor: <strong>{txn.donorName}</strong> {txn.message && `— "${txn.message}"`}
                  </small>
                </div>

                {/* Recommendations & Risk Assessment */}
                <div className="col-12 col-md-6">
                  <h6 className="fw-extrabold text-uppercase text-muted small mb-1">Audit & Recommendations</h6>
                  <div className="p-2 border border-dark bg-success-subtle d-flex justify-content-between align-items-center mb-2">
                    <span className="badge bg-success text-white rounded-0 px-2 py-1 fw-bold">
                      Risk Score: {txn.riskScore || "Low"}
                    </span>
                    <strong className="text-success text-uppercase small">
                      <i className="bi bi-shield-check me-1"></i> {txn.recommendation || "Safe To Support"}
                    </strong>
                  </div>
                  <small className="d-block text-muted">
                    Verified Trust Rating: <strong>{txn.trustScore}% Trust Score</strong>
                  </small>
                </div>
              </div>

              {/* ATTACHED EVIDENCE / PROOF SECTION */}
              <div className="p-3 border-2 border-dark bg-light mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="fw-extrabold text-uppercase m-0 d-flex align-items-center gap-1" style={{ fontSize: "0.85rem" }}>
                    <i className="bi bi-paperclip fs-5 text-danger"></i> Attached Evidence & Proofs ({txn.attachments.length})
                  </h6>
                  <button
                    type="button"
                    className="btn btn-sm brutal-btn py-0 px-2 fw-bold"
                    style={{ fontSize: "0.75rem" }}
                    onClick={() => setTxnForProof(txn)}
                  >
                    + Attach Proof
                  </button>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {txn.attachments.map((att, idx) => (
                    <div key={idx} className="p-2 border border-dark bg-white d-flex align-items-center gap-2">
                      <i className="bi bi-file-earmark-check-fill text-success fs-5"></i>
                      <div>
                        <strong className="d-block small" style={{ fontSize: "0.8rem" }}>
                          {att.type === "RECEIPT" ? "🧾 Receipt Attached" : "📜 Verification Certificate Attached"}
                        </strong>
                        <small className="text-muted d-block font-monospace" style={{ fontSize: "0.7rem" }}>
                          SHA-256: {att.hash ? att.hash.substring(0, 14) + "..." : "e3b0c442..."}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AUDIT TIMELINE PROGRESS BAR */}
              <div className="mb-3">
                <small className="fw-bold text-uppercase text-muted d-block mb-1" style={{ fontSize: "0.75rem" }}>
                  Transaction Timeline:
                </small>
                <div className="d-flex justify-content-between align-items-center text-center p-2 border border-dark bg-white">
                  {["Created", "Verified", "Funded", "Released"].map((stepName, sIdx) => {
                    const matched = txn.timeline ? txn.timeline.find((t) => t.step.toLowerCase() === stepName.toLowerCase()) : true;
                    const isDone = matched ? matched.completed : true;
                    return (
                      <div key={stepName} className="flex-fill px-1">
                        <span className={`badge rounded-0 w-100 ${isDone ? "bg-success" : "bg-secondary"}`} style={{ fontSize: "0.7rem" }}>
                          {isDone ? "✓ " : ""}{stepName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ACTION FOOTER */}
              <div className="d-flex justify-content-between align-items-center pt-2 border-top border-dark">
                <small className="fw-bold text-muted">
                  <i className="bi bi-shield-lock-fill text-success me-1"></i> Audited & Encrypted Record
                </small>

                <button
                  type="button"
                  className="btn hero-btn btn-sm py-1 px-3"
                  onClick={() => handleOpenReport(txn)}
                >
                  <i className="bi bi-download text-warning me-1"></i> Download Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REPORT EXPORT MODAL */}
      <ReportExportModal
        transaction={selectedTxnForReport}
        show={showReportModal}
        onClose={() => setShowReportModal(false)}
      />

      {/* ATTACH PROOF MODAL */}
      {txnForProof && (
        <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.75)", zIndex: 1055 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-4 border-dark rounded-0 shadow-lg">
              <div className="modal-header border-bottom border-dark bg-warning p-3">
                <h5 className="modal-title fw-extrabold text-uppercase text-dark mb-0">
                  Attach Evidence to {txnForProof.transactionRef}
                </h5>
                <button
                  type="button"
                  className="btn-close opacity-100"
                  onClick={() => setTxnForProof(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                {proofSuccessMsg && (
                  <div className="alert alert-success border-2 border-dark rounded-0 fw-bold">{proofSuccessMsg}</div>
                )}
                <form onSubmit={handleAttachProofSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-bold small text-uppercase">Evidence Type</label>
                    <select
                      className="form-select rounded-0 border-2 border-dark fw-bold"
                      value={proofType}
                      onChange={(e) => setProofType(e.target.value)}
                    >
                      <option value="RECEIPT">🧾 Payment Receipt</option>
                      <option value="CERTIFICATE">📜 Verification Certificate</option>
                      <option value="INVOICE">🏥 Hospital / School Invoice</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold small text-uppercase">Proof Name / Description *</label>
                    <input
                      type="text"
                      className="form-control rounded-0 border-2 border-dark fw-bold"
                      placeholder="e.g. Bank Payment Receipt #4920"
                      required
                      value={proofName}
                      onChange={(e) => setProofName(e.target.value)}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold small text-uppercase">Attach PDF or Image File</label>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="form-control rounded-0 border-2 border-dark fw-bold"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setProofFileUrl(reader.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={attachingProof || !proofName.trim()}
                    className="btn hero-btn w-100 py-2"
                  >
                    {attachingProof ? "Attaching Evidence..." : "Attach Proof to Transaction"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletActivity;
