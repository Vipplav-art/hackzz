import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Navbar = ({ onSearchChange, selectedCategory, onCategoryChange }) => {
  const { user, isAuthenticated, login, register, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Mode toggling
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // Auth modal states
  const [isLoginView, setIsLoginView] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Search input state
  const [searchVal, setSearchVal] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(searchVal);
    }
    navigate("/");
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (isLoginView) {
      const result = await login(email, password);
      if (result.success) {
        setSuccessMsg("Logged in successfully!");
        // Close modal using bootstrap programmatic trigger or just let state handle it
        setTimeout(() => {
          const modalEl = document.getElementById("authModal");
          const modalInstance = window.bootstrap?.Modal?.getInstance(modalEl);
          modalInstance?.hide();
          resetAuthForm();
        }, 1000);
      } else {
        setErrorMsg(result.message);
      }
    } else {
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match");
        return;
      }
      const result = await register(firstName, lastName, email, password);
      if (result.success) {
        setSuccessMsg("Registered successfully!");
        setTimeout(() => {
          const modalEl = document.getElementById("authModal");
          const modalInstance = window.bootstrap?.Modal?.getInstance(modalEl);
          modalInstance?.hide();
          resetAuthForm();
        }, 1000);
      } else {
        setErrorMsg(result.message);
      }
    }
  };

  const resetAuthForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Ensure button press animations like original script
  const handleMouseDown = (e) => {
    e.currentTarget.style.transform = "translate(2px,2px)";
  };

  const handleMouseUp = (e) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg py-3 px-lg-5 px-3">
        <div className="container-fluid">
          {/* LEFT SECTION */}
          <div className="d-flex align-items-center gap-3 order-lg-1 order-2">
            {/* Search Form */}
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
              <input
                type="text"
                className="form-control d-none d-md-block"
                placeholder="Search campaigns..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                style={{ width: "200px", padding: "0.5rem" }}
              />
              <button
                type="submit"
                className="btn brutal-btn"
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                title="Search"
              >
                <i className="bi bi-search"></i>
              </button>
            </form>

            <div className="dropdown hover-dropdown">
              <button
                className="btn brutal-btn dropdown-toggle"
                data-bs-toggle="dropdown"
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                Category: {selectedCategory || "All"}
              </button>

              <ul className="dropdown-menu p-2 brutal-dropdown">
                <li className="dropdown-header fs-6 fw-bold text-dark dark-text-white">Categories</li>
                <li>
                  <button className="dropdown-item btn w-100 text-start" onClick={() => { onCategoryChange("All"); navigate("/"); }}>
                    All
                  </button>
                </li>
                <li>
                  <button className="dropdown-item btn w-100 text-start" onClick={() => { onCategoryChange("Medical"); navigate("/"); }}>
                    Medical
                  </button>
                </li>
                <li>
                  <button className="dropdown-item btn w-100 text-start" onClick={() => { onCategoryChange("Education"); navigate("/"); }}>
                    Education
                  </button>
                </li>
                <li>
                  <button className="dropdown-item btn w-100 text-start" onClick={() => { onCategoryChange("Loan"); navigate("/"); }}>
                    Loan
                  </button>
                </li>
                <li>
                  <button className="dropdown-item btn w-100 text-start" onClick={() => { onCategoryChange("Stories"); navigate("/"); }}>
                    Stories
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* CENTER SECTION */}
          <Link
            className="navbar-brand mx-auto fw-bold fs-2 text-uppercase logo order-lg-2 order-1"
            to="/"
          >
            fundTogether
          </Link>

          {/* RIGHT SECTION */}
          <div className="d-flex align-items-center gap-2 gap-md-3 order-lg-3 order-3">
            {/* Theme Toggle */}
            <button
              className="btn brutal-btn theme-toggle"
              id="themeToggle"
              onClick={toggleTheme}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {theme === "light" ? (
                <i className="bi bi-moon-stars-fill"></i>
              ) : (
                <i className="bi bi-sun-fill"></i>
              )}
            </button>

            {/* Wallet & Reports Button */}
            <Link
              to="/wallet"
              className="btn brutal-btn d-inline-flex"
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <i className="bi bi-wallet2 text-warning me-1"></i> Wallet & Reports
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/create-campaign"
                  className="btn brutal-btn d-none d-lg-inline-flex"
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  Start Campaign
                </Link>
                <div className="dropdown">
                  <button
                    className="btn brutal-btn dropdown-toggle"
                    data-bs-toggle="dropdown"
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  >
                    Hi, {user?.firstName || "User"}
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end p-2 brutal-dropdown">
                    <li className="d-lg-none">
                      <Link to="/create-campaign" className="dropdown-item">
                        Start Campaign
                      </Link>
                    </li>
                    <li>
                      <button className="dropdown-item btn text-start text-danger" onClick={logout}>
                        Log Out
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <button
                className="btn brutal-btn"
                data-bs-toggle="modal"
                data-bs-target="#authModal"
                onClick={() => setIsLoginView(true)}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ===================== AUTH MODAL (LOGIN & REGISTER) ===================== */}
      <div
        className="modal fade"
        id="authModal"
        tabIndex="-1"
        aria-hidden="true"
        data-bs-backdrop="static"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content brutal-modal">
            <div className="modal-header">
              <h4 className="modal-title fw-bold">
                {isLoginView ? "Sign In" : "Create Account"}
              </h4>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                onClick={resetAuthForm}
              ></button>
            </div>

            <div className="modal-body">
              {errorMsg && <div className="alert alert-danger fw-bold border-2 border-dark rounded-0">{errorMsg}</div>}
              {successMsg && <div className="alert alert-success fw-bold border-2 border-dark rounded-0">{successMsg}</div>}

              <form onSubmit={handleAuthSubmit}>
                {!isLoginView && (
                  <div className="row">
                    <div className="col-6 mb-3">
                      <label className="form-label fw-bold">First Name</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div className="col-6 mb-3">
                      <label className="form-label fw-bold">Last Name</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-bold">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {!isLoginView && (
                  <div className="mb-4">
                    <label className="form-label fw-bold">Confirm Password</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                )}

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <button
                    type="button"
                    className="btn btn-link p-0 text-dark dark-text-white fw-bold"
                    onClick={() => {
                      setIsLoginView(!isLoginView);
                      setErrorMsg("");
                    }}
                  >
                    {isLoginView ? "Create an account instead" : "Have an account? Sign In"}
                  </button>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn brutal-btn"
                      onClick={resetAuthForm}
                    >
                      Reset
                    </button>
                    <button type="submit" className="btn hero-btn fs-6 p-2 px-4">
                      Submit
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
