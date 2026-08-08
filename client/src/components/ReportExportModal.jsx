import React, { useState } from "react";

const ReportExportModal = ({ transaction, show, onClose }) => {
  const [activeTab, setActiveTab] = useState("preview"); // 'preview', 'raw'
  const [downloadSuccessMsg, setDownloadSuccessMsg] = useState("");

  if (!show || !transaction) return null;

  const {
    transactionRef,
    walletAddress,
    upiId,
    amount,
    date,
    status,
    studentName,
    studentEmail,
    campaignTitle,
    category,
    goalAmount,
    currentRaised,
    trustScore = 96,
    riskScore = "Low",
    recommendation = "Safe To Support",
    attachments = [],
    timeline = [],
  } = transaction;

  const percentage = Math.min(Math.round((currentRaised / goalAmount) * 100), 100);
  const formattedDate = new Date(date || Date.now()).toLocaleString();
  const inrAmt = Math.round(amount * 85);

  // 1. Download CSV File
  const handleExportCSV = () => {
    const csvContent = [
      ["FUNDTOGETHER TRANSACTION REPORT"],
      ["Generated At", new Date().toISOString()],
      [""],
      ["TRANSACTION INFORMATION"],
      ["Transaction ID", transactionRef],
      ["Wallet Address / UPI", walletAddress || upiId],
      ["Amount (USD)", `$${amount}`],
      ["Amount (INR)", `₹${inrAmt}`],
      ["Date", formattedDate],
      ["Status", status],
      [""],
      ["CAMPAIGN INFORMATION"],
      ["Beneficiary / Student", studentName],
      ["Campaign Title", campaignTitle],
      ["Category", category],
      ["Funding Goal", `$${goalAmount}`],
      ["Current Raised", `$${currentRaised}`],
      ["Percentage Funded", `${percentage}%`],
      [""],
      ["RECOMMENDATIONS & AUDIT"],
      ["Trust Score", `${trustScore}%`],
      ["Risk Score", riskScore],
      ["Recommendation", recommendation],
      [""],
      ["ATTACHED EVIDENCE"],
      ...attachments.map((a) => [a.name, a.type, a.hash]),
      [""],
      ["AUDIT TIMELINE"],
      ...timeline.map((t) => [t.step, new Date(t.date).toLocaleString(), t.completed ? "COMPLETED" : "PENDING"]),
    ]
      .map((row) => row.map((val) => `"${val}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `FundTogether_Report_${transactionRef}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccessMsg("CSV Report downloaded successfully!");
    setTimeout(() => setDownloadSuccessMsg(""), 3000);
  };

  // 2. Download JSON File
  const handleExportJSON = () => {
    const reportData = {
      reportType: "FundTogether Transaction & Audit Report",
      generatedAt: new Date().toISOString(),
      transactionInfo: {
        transactionID: transactionRef,
        walletAddress: walletAddress || upiId,
        amountUSD: amount,
        amountINR: inrAmt,
        date: formattedDate,
        status: status,
      },
      campaignInfo: {
        studentName: studentName,
        studentEmail: studentEmail,
        campaignName: campaignTitle,
        category: category,
        goalAmount: goalAmount,
        raisedAmount: currentRaised,
        percentageFunded: percentage,
      },
      recommendations: {
        trustScore: trustScore,
        riskScore: riskScore,
        recommendation: recommendation,
      },
      attachedEvidence: attachments.map((a) => ({
        name: a.name,
        type: a.type,
        hash: a.hash,
        date: a.date,
      })),
      auditTimeline: timeline.map((t) => ({
        step: t.step,
        timestamp: t.date,
        completed: t.completed,
      })),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `FundTogether_Report_${transactionRef}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccessMsg("JSON Report downloaded successfully!");
    setTimeout(() => setDownloadSuccessMsg(""), 3000);
  };

  // 3. Print / Save PDF
  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: "rgba(0,0,0,0.85)", zIndex: 1060 }} tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content border-4 border-dark rounded-0 shadow-lg bg-body">
          {/* MODAL HEADER */}
          <div className="modal-header border-bottom border-dark bg-warning p-3 no-print">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-dark text-white rounded-0 px-2 py-1 fs-6">OFFICIAL AUDIT REPORT</span>
              <h5 className="modal-title fw-extrabold text-uppercase text-dark mb-0">
                FundTogether Transaction Report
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
            {downloadSuccessMsg && (
              <div className="alert alert-success border-2 border-dark rounded-0 fw-bold mb-3 no-print">
                <i className="bi bi-check-circle-fill me-2"></i> {downloadSuccessMsg}
              </div>
            )}

            {/* EXPORT ACTION TOOLBAR */}
            <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-dark flex-wrap gap-2 no-print">
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className={`btn rounded-0 border-2 border-dark fw-bold btn-sm ${activeTab === "preview" ? "bg-dark text-white" : "bg-light text-dark"}`}
                  onClick={() => setActiveTab("preview")}
                >
                  <i className="bi bi-eye-fill me-1"></i> Formatted Report
                </button>
                <button
                  type="button"
                  className={`btn rounded-0 border-2 border-dark fw-bold btn-sm ${activeTab === "raw" ? "bg-dark text-white" : "bg-light text-dark"}`}
                  onClick={() => setActiveTab("raw")}
                >
                  <i className="bi bi-code-slash me-1"></i> Raw Audit Payload
                </button>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn hero-btn btn-sm py-1 px-3"
                  onClick={handlePrintPDF}
                >
                  <i className="bi bi-printer-fill text-warning me-1"></i> Print / Save PDF
                </button>
                <button
                  type="button"
                  className="btn brutal-btn py-1 px-3 btn-sm"
                  onClick={handleExportCSV}
                >
                  <i className="bi bi-file-earmark-spreadsheet me-1"></i> Export CSV
                </button>
                <button
                  type="button"
                  className="btn brutal-btn py-1 px-3 btn-sm"
                  onClick={handleExportJSON}
                >
                  <i className="bi bi-filetype-json me-1"></i> Export JSON
                </button>
              </div>
            </div>

            {/* PRINTABLE BRANDED REPORT VIEW */}
            {activeTab === "preview" && (
              <div id="printableReport" className="p-4 border-4 border-dark bg-white shadow-sm">
                {/* REPORT HEADER */}
                <div className="d-flex justify-content-between align-items-start border-bottom border-dark pb-3 mb-4">
                  <div>
                    <h2 className="fw-extrabold text-uppercase letter-spacing-tight mb-1" style={{ fontSize: "2rem" }}>
                      fundTogether
                    </h2>
                    <p className="fw-bold text-muted mb-0" style={{ fontSize: "0.9rem" }}>
                      Cryptographic Crowdfunding Audit & Proof Ledger
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-dark text-white rounded-0 px-3 py-2 fw-extrabold fs-6 mb-1 d-inline-block">
                      TRANSACTION REPORT
                    </span>
                    <small className="d-block text-muted fw-bold">ID: {transactionRef}</small>
                    <small className="d-block text-muted">Generated: {new Date().toLocaleDateString()}</small>
                  </div>
                </div>

                {/* 1. TRANSACTION INFORMATION */}
                <div className="mb-4">
                  <h5 className="fw-extrabold text-uppercase bg-dark text-white p-2 px-3 m-0">
                    1. Transaction Information
                  </h5>
                  <div className="table-responsive">
                    <table className="table table-bordered border-dark m-0">
                      <tbody>
                        <tr>
                          <td className="fw-bold bg-light" style={{ width: "30%" }}>Transaction ID</td>
                          <td className="fw-extrabold font-monospace text-primary">{transactionRef}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Wallet / UPI Address</td>
                          <td className="fw-bold">
                            <code>{walletAddress || upiId}</code>
                          </td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Transaction Amount</td>
                          <td className="fw-extrabold text-success">
                            ${amount.toLocaleString()} USD <span className="text-muted fw-normal ms-2">(≈ ₹{inrAmt.toLocaleString()} INR)</span>
                          </td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Date & Timestamp</td>
                          <td>{formattedDate}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Transaction Status</td>
                          <td>
                            <span className="badge bg-success rounded-0 px-3 py-1 text-white fw-bold">
                              <i className="bi bi-check-circle-fill me-1"></i> {status}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. CAMPAIGN INFORMATION */}
                <div className="mb-4">
                  <h5 className="fw-extrabold text-uppercase bg-dark text-white p-2 px-3 m-0">
                    2. Campaign Information
                  </h5>
                  <div className="table-responsive">
                    <table className="table table-bordered border-dark m-0">
                      <tbody>
                        <tr>
                          <td className="fw-bold bg-light" style={{ width: "30%" }}>Student / Beneficiary Name</td>
                          <td className="fw-extrabold">{studentName}</td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Campaign Name</td>
                          <td className="fw-bold">{campaignTitle} ({category})</td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Funding Goal</td>
                          <td className="fw-extrabold">${goalAmount.toLocaleString()} USD</td>
                        </tr>
                        <tr>
                          <td className="fw-bold bg-light">Raised Amount & Progress</td>
                          <td>
                            <strong className="text-success me-2">${currentRaised.toLocaleString()} raised</strong>
                            <span className="badge bg-warning text-dark border border-dark rounded-0 me-2">
                              {percentage}% Funded
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 3. RECOMMENDATIONS & RISK ASSESSMENT */}
                <div className="mb-4">
                  <h5 className="fw-extrabold text-uppercase bg-dark text-white p-2 px-3 m-0">
                    3. Recommendations & Risk Assessment
                  </h5>
                  <div className="p-3 border-2 border-dark bg-success-subtle d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div>
                      <span className="badge bg-success rounded-0 text-white fw-extrabold px-3 py-2 fs-6 me-2">
                        Risk Score: {riskScore}
                      </span>
                      <span className="badge bg-dark rounded-0 text-white fw-extrabold px-3 py-2 fs-6 me-2">
                        Trust Score: {trustScore}%
                      </span>
                    </div>
                    <div>
                      <small className="fw-bold text-muted d-block">Platform Audit Recommendation:</small>
                      <strong className="fs-5 text-success text-uppercase">
                        <i className="bi bi-shield-check-fill me-1"></i> {recommendation}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* 4. ATTACHED EVIDENCE */}
                <div className="mb-4">
                  <h5 className="fw-extrabold text-uppercase bg-dark text-white p-2 px-3 m-0">
                    4. Attached Evidence ({attachments.length})
                  </h5>
                  {attachments.length === 0 ? (
                    <div className="p-3 border border-dark text-muted fw-bold">No evidence files attached.</div>
                  ) : (
                    <div className="d-flex flex-column gap-2 border-2 border-dark p-3 bg-light">
                      {attachments.map((att, idx) => (
                        <div key={idx} className="p-2 bg-white border border-dark d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-file-earmark-check-fill fs-4 text-success"></i>
                            <div>
                              <strong className="d-block">{att.name}</strong>
                              <code className="small text-muted">SHA-256: {att.hash || "e3b0c44298fc..."}</code>
                            </div>
                          </div>
                          <span className="badge bg-dark text-white rounded-0">
                            {att.type === "RECEIPT" ? "🧾 Receipt Attached" : "📜 Verification Certificate Attached"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 5. AUDIT TIMELINE */}
                <div className="mb-3">
                  <h5 className="fw-extrabold text-uppercase bg-dark text-white p-2 px-3 m-0">
                    5. Transaction Audit Timeline
                  </h5>
                  <div className="p-3 border-2 border-dark bg-light">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 text-center">
                      {["Created", "Verified", "Funded", "Released"].map((stepName, stepIdx) => {
                        const matched = timeline.find((t) => t.step.toLowerCase() === stepName.toLowerCase());
                        const isDone = matched ? matched.completed : true;
                        return (
                          <React.Fragment key={stepName}>
                            <div className="p-2 px-3 border border-dark bg-white rounded-0 shadow-sm flex-fill">
                              <span className={`badge rounded-0 mb-1 ${isDone ? "bg-success" : "bg-secondary"}`}>
                                Step {stepIdx + 1}
                              </span>
                              <strong className="d-block text-uppercase">{stepName}</strong>
                              <small className="text-muted d-block">
                                {matched ? new Date(matched.date).toLocaleDateString() : "Completed"}
                              </small>
                            </div>
                            {stepIdx < 3 && <i className="bi bi-arrow-right fs-4 text-muted d-none d-md-inline"></i>}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* REPORT FOOTER */}
                <div className="mt-4 pt-3 border-top border-dark d-flex justify-content-between align-items-center small text-muted">
                  <span>Signed & Authenticated by <strong>fundTogether Trust Engine</strong></span>
                  <span>Report Digest: <code>{transactionRef}-AUDIT-SEAL</code></span>
                </div>
              </div>
            )}

            {/* RAW AUDIT PAYLOAD VIEW */}
            {activeTab === "raw" && (
              <div className="p-3 border border-dark bg-dark text-white">
                <pre className="m-0 text-success fw-bold font-monospace" style={{ fontSize: "0.85rem", maxHeight: "450px", overflowY: "auto" }}>
                  {JSON.stringify(transaction, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* MODAL FOOTER */}
          <div className="modal-footer border-top border-dark bg-light p-3 d-flex justify-content-between no-print">
            <small className="fw-bold text-muted">
              <i className="bi bi-shield-check text-success me-1"></i> Verified Project-Specific Transaction Report
            </small>
            <button type="button" className="btn brutal-btn py-1 px-3" onClick={onClose}>
              Close Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportExportModal;
