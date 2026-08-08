import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import CampaignCard from "../components/CampaignCard";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Home = ({ searchQuery, selectedCategory }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCampaigns = async () => {
      setLoading(true);
      setError("");
      try {
        let url = "/api/campaigns";
        const params = [];
        if (selectedCategory && selectedCategory !== "All") {
          params.push(`category=${selectedCategory}`);
        }
        if (searchQuery) {
          params.push(`search=${encodeURIComponent(searchQuery)}`);
        }
        if (params.length > 0) {
          url += "?" + params.join("&");
        }

        const res = await axios.get(url);
        setCampaigns(res.data);
      } catch (err) {
        console.error("Failed to load campaigns", err);
        setError("Could not retrieve campaigns. Make sure the server and database are running.");
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, [searchQuery, selectedCategory]);

  const handleStartCampaignClick = () => {
    if (isAuthenticated) {
      navigate("/create-campaign");
    } else {
      // Trigger Login Modal
      const modalEl = document.getElementById("authModal");
      const modalInstance = new window.bootstrap.Modal(modalEl);
      modalInstance.show();
    }
  };

  return (
    <div className="container py-4">
      {/* ===================== HERO ===================== */}
      <section className="hero text-center my-4">
        <div className="row justify-content-center">
          <div className="col-xl-10">
            <h1 className="hero-title">
              Donate with Proof
              <br />
              Not Promises
            </h1>
            <button
              onClick={handleStartCampaignClick}
              className="btn hero-btn mt-4"
              style={{ cursor: "pointer" }}
            >
              Start a Campaign <i className="bi bi-plus-square-fill fs-5"></i>
            </button>
          </div>
        </div>
      </section>

      {/* ===================== CAMPAIGNS GRID ===================== */}
      <section className="my-5">
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2" style={{ borderBottom: "4px solid #111" }}>
          <h2 className="fw-extrabold text-uppercase m-0">
            {selectedCategory === "All" || !selectedCategory ? "All Campaigns" : `${selectedCategory} Campaigns`}
            {searchQuery && ` matching "${searchQuery}"`}
          </h2>
          <span className="badge brutal-btn pointer-none py-2 px-3 bg-white text-dark">
            {campaigns.length} Active
          </span>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-dark" role="status" style={{ width: "3rem", height: "3rem", borderWidth: "0.3rem" }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <h4 className="fw-bold mt-3">Fetching Campaigns...</h4>
          </div>
        ) : error ? (
          <div className="alert alert-danger border-4 border-dark rounded-0 p-4 text-center">
            <i className="bi bi-exclamation-triangle-fill fs-1 d-block mb-3"></i>
            <h4 className="fw-bold">Oops! Something went wrong</h4>
            <p className="m-0 fw-bold">{error}</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="border-4 border-dark rounded-0 bg-white p-5 text-center my-4" style={{ boxShadow: "8px 8px 0 #111" }}>
            <i className="bi bi-emoji-frown fs-1 mb-3 d-block text-warning"></i>
            <h3 className="fw-extrabold text-uppercase">No Campaigns Found</h3>
            <p className="text-muted fw-bold">Be the first to start a campaign in this category!</p>
            <button onClick={handleStartCampaignClick} className="btn brutal-btn mt-3">
              Create Campaign
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {campaigns.map((campaign) => (
              <div className="col-12 col-md-6 col-lg-4" key={campaign._id}>
                <CampaignCard campaign={campaign} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
