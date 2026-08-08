import React from "react";
import { Link } from "react-router-dom";

const CampaignCard = ({ campaign }) => {
  const { _id, title, description, category, goalAmount, currentRaised, imageUrl, trustScore = 94, trustLevel = "EXCELLENT" } = campaign;

  const percentage = Math.min(Math.round((currentRaised / goalAmount) * 100), 100);

  return (
    <div className="card campaign-card">
      <div className="campaign-card-img-wrapper">
        <span className="campaign-badge">{category}</span>
        <span
          className="position-absolute top-0 end-0 m-2 badge bg-success text-white rounded-0 border border-dark fw-bold"
          style={{ zIndex: 2, fontSize: "0.75rem" }}
        >
          🛡️ {trustScore}% Trust
        </span>
        <img
          src={imageUrl || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=600&auto=format&fit=crop"}
          alt={title}
          className="campaign-card-img"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=600&auto=format&fit=crop";
          }}
        />
      </div>
      <div className="card-body d-flex flex-column p-4">
        <h4 className="fw-bold mb-2 text-truncate-2" style={{ height: "54px", overflow: "hidden" }}>
          {title}
        </h4>
        <p
          className="text-muted mb-4 text-truncate-3"
          style={{ height: "72px", overflow: "hidden", fontSize: "0.95rem" }}
        >
          {description}
        </p>

        <div className="mt-auto">
          <div className="brutal-progress-container mb-2">
            <div className="d-flex justify-content-between fw-bold mb-1" style={{ fontSize: "0.9rem" }}>
              <span>Raised {percentage}%</span>
              <span>Goal: ${goalAmount.toLocaleString()}</span>
            </div>
            <div className="brutal-progress">
              <div
                className="brutal-progress-bar"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3 pt-2" style={{ borderTop: "2px dashed #ccc" }}>
            <span className="fw-extrabold fs-5">${currentRaised.toLocaleString()}</span>
            <Link to={`/campaigns/${_id}`} className="btn brutal-btn p-2 px-3 btn-sm">
              View & Donate <i className="bi bi-arrow-right-short fs-5 m-0 p-0"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignCard;
