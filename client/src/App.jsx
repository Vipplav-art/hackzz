import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CampaignDetails from "./pages/CampaignDetails";
import CreateCampaign from "./pages/CreateCampaign";
import WalletActivity from "./pages/WalletActivity";

function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const handleSearchChange = (query) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  return (
    <AuthProvider>
      <Router>
        <div className="min-vh-100 d-flex flex-column">
          {/* Global Header/Navigation */}
          <Navbar
            onSearchChange={handleSearchChange}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
          
          {/* Main Content Area */}
          <main className="flex-grow-1">
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    searchQuery={searchQuery}
                    selectedCategory={selectedCategory}
                  />
                }
              />
              <Route path="/campaigns/:id" element={<CampaignDetails />} />
              <Route path="/create-campaign" element={<CreateCampaign />} />
              <Route path="/wallet" element={<WalletActivity />} />
            </Routes>
          </main>

          {/* Neo-brutalist Footer */}
          <footer className="py-4 text-center mt-auto" style={{ borderTop: "4px solid #111", background: "#fff" }}>
            <div className="container">
              <p className="fw-bold m-0 text-dark">
                © {new Date().getFullYear()} fundTogether. All rights reserved. Neo-Brutalist crowdfunding with Proof.
              </p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
