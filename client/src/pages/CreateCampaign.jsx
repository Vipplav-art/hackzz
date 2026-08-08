import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const CreateCampaign = () => {
  const { isAuthenticated, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Redirect to home if user is not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/");
      // Wait a moment for modal to open
      setTimeout(() => {
        const modalEl = document.getElementById("authModal");
        if (modalEl) {
          const modalInstance = new window.bootstrap.Modal(modalEl);
          modalInstance.show();
        }
      }, 500);
    }
  }, [isAuthenticated, loading, navigate]);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Medical");
  const [description, setDescription] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [proofDescription, setProofDescription] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const parsedGoal = parseFloat(goalAmount);
    if (isNaN(parsedGoal) || parsedGoal <= 0) {
      setErrorMsg("Goal amount must be a positive number.");
      return;
    }

    if (!imageUrl.startsWith("http://") && !imageUrl.startsWith("https://") && !imageUrl.startsWith("data:image/")) {
      setErrorMsg("Please provide a valid image URL or image data.");
      return;
    }

    if (proofDescription.length < 20) {
      setErrorMsg("Please provide a detailed proof description (at least 20 characters). We build trust on proof!");
      return;
    }

    setSubmitting(true);

    try {
      const res = await axios.post("/api/campaigns", {
        title,
        category,
        description,
        goalAmount: parsedGoal,
        imageUrl,
        proofDescription,
      });

      setSuccessMsg("Campaign created successfully! Redirecting...");
      setTimeout(() => {
        navigate(`/campaigns/${res.data._id}`);
      }, 1500);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Failed to create campaign. Please check inputs and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Convert local file to Base64 (nice feature for local uploads if user doesn't want to use Unsplash URLs)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg("File size must be less than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-12 col-md-10 col-lg-8">
          <div className="details-container">
            <h2 className="fw-extrabold text-uppercase text-center mb-4 pb-3" style={{ borderBottom: "4px solid #111" }}>
              Start a Campaign
            </h2>

            {errorMsg && (
              <div className="alert alert-danger border-2 border-dark rounded-0 fw-bold">{errorMsg}</div>
            )}
            {successMsg && (
              <div className="alert alert-success border-2 border-dark rounded-0 fw-bold">{successMsg}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-bold">Campaign Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Help fund rural village schools"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="row">
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-bold">Category</label>
                  <select
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Medical">Medical</option>
                    <option value="Education">Education</option>
                    <option value="Loan">Loan</option>
                    <option value="Stories">Stories</option>
                  </select>
                </div>
                <div className="col-12 col-md-6 mb-3">
                  <label className="form-label fw-bold">Funding Goal ($)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    placeholder="e.g. 5000"
                    required
                    value={goalAmount}
                    onChange={(e) => setGoalAmount(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Campaign Image URL</label>
                <input
                  type="url"
                  className="form-control mb-2"
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={imageUrl.startsWith("data:") ? "" : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <div className="p-3 border border-dark bg-light d-flex align-items-center gap-3">
                  <i className="bi bi-cloud-upload fs-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0">Upload local image instead</h6>
                    <small className="text-muted">Maximum file size: 2MB</small>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="d-none"
                    id="fileUploadInput"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    className="btn brutal-btn py-1 px-3 btn-sm ms-auto"
                    onClick={() => document.getElementById("fileUploadInput").click()}
                  >
                    Select File
                  </button>
                </div>
                {imageUrl && (
                  <div className="mt-3">
                    <small className="d-block fw-bold mb-1">Preview:</small>
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="border border-dark"
                      style={{ maxHeight: "200px", maxWidth: "100%", objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">The Story & Description</label>
                <textarea
                  className="form-control"
                  rows="6"
                  placeholder="Detail why you are starting this campaign, who it is for, and how the funds will be utilized..."
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

              {/* PROOF OF TRUST SECTION */}
              <div className="mb-4 p-3 border-3 border-danger-subtle bg-danger-subtle bg-opacity-10 border rounded-0">
                <label className="form-label fw-bold text-danger">
                  <i className="bi bi-shield-lock-fill"></i> Trust Verification Proof Details
                </label>
                <textarea
                  className="form-control border-danger"
                  rows="4"
                  placeholder="Describe your transparency verification. e.g. 'We will upload verified cardiologist letters from Clinic X, and all utility payments will go directly to vendor invoice Y. Transcripts will be shared weekly...'"
                  required
                  value={proofDescription}
                  onChange={(e) => setProofDescription(e.target.value)}
                ></textarea>
                <small className="text-muted d-block mt-1">
                  * Our platform runs on <strong>proof</strong>, not promises. Be as specific as possible about invoices, clinics, bills, or receipts.
                </small>
              </div>

              <div className="d-flex justify-content-end gap-3 border-top border-dark pt-3">
                <button
                  type="button"
                  className="btn brutal-btn"
                  onClick={() => navigate("/")}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn hero-btn"
                >
                  {submitting ? "Creating..." : "Launch Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCampaign;
