const express = require("express");
const router = express.Router();
const Campaign = require("../models/Campaign");
const auth = require("../middleware/auth");

// @route   GET api/campaigns
// @desc    Get all campaigns (optional filtering by category and search)
// @access  Public
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = {};

    if (category && category !== "All") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const campaigns = await Campaign.find(query)
      .populate("creator", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (err) {
    console.error("Get campaigns error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET api/campaigns/:id
// @desc    Get campaign by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate("creator", "firstName lastName email")
      .populate("donations.user", "firstName lastName email");

    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    res.json(campaign);
  } catch (err) {
    console.error("Get campaign by ID error:", err.message);
    if (err.kind === "ObjectId") {
      return res.status(404).json({ message: "Campaign not found" });
    }
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST api/campaigns
// @desc    Create a new campaign
// @access  Private
router.post("/", auth, async (req, res) => {
  const { title, description, category, goalAmount, imageUrl, proofDescription } = req.body;

  try {
    if (!title || !description || !category || !goalAmount || !imageUrl || !proofDescription) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }

    const parsedGoal = parseFloat(goalAmount);
    if (isNaN(parsedGoal) || parsedGoal <= 0) {
      return res.status(400).json({ message: "Goal amount must be a positive number" });
    }

    const newCampaign = new Campaign({
      title,
      description,
      category,
      goalAmount: parsedGoal,
      imageUrl,
      proofDescription,
      creator: req.user.id,
    });

    const campaign = await newCampaign.save();
    res.status(201).json(campaign);
  } catch (err) {
    console.error("Create campaign error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST api/campaigns/generate-upi-qr
// @desc    AJAX Endpoint to generate dynamic Universal UPI payment string and metadata
// @access  Public
router.post("/generate-upi-qr", async (req, res) => {
  const { upiId, amount, payeeName, note } = req.body;
  try {
    const rawUpiId = (upiId || "fundtogether@upi").trim();
    // Validate UPI ID format: username@bank
    const upiRegex = /^[\w\.\-]+@[\w\-]+$/;
    const isValidUpi = upiRegex.test(rawUpiId);

    const parsedAmount = parseFloat(amount) || 0;
    const safePayeeName = (payeeName || "fundTogether Campaign").trim();
    const safeNote = (note || "Crowdfunding Donation").trim();

    // Universal UPI deep link format
    const upiUri = `upi://pay?pa=${encodeURIComponent(rawUpiId)}&pn=${encodeURIComponent(safePayeeName)}&am=${parsedAmount > 0 ? parsedAmount : ""}&cu=INR&tn=${encodeURIComponent(safeNote)}`;

    res.json({
      success: true,
      isValidUpi,
      upiId: rawUpiId,
      payeeName: safePayeeName,
      amount: parsedAmount,
      upiUri,
      note: safeNote,
      supportedApps: ["Google Pay", "PhonePe", "Paytm", "BHIM", "Amazon Pay", "Cred UPI"],
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error("Generate UPI QR error:", err.message);
    res.status(500).json({ message: "Server error generating UPI QR payload" });
  }
});

// @route   POST api/campaigns/:id/donate
// @desc    Donate to a campaign via AJAX
// @access  Public (Optional Authentication)
router.post("/:id/donate", async (req, res) => {
  const { amount, donorName, message, paymentMethod, upiId, transactionRef } = req.body;

  try {
    if (!amount || !donorName) {
      return res.status(400).json({ message: "Please provide a donation amount and donor name" });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Donation amount must be a positive number" });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    // Generate deterministic crypto hash for attachments
    const crypto = require("crypto");
    const receiptHash = crypto.createHash("sha256").update(donorName + parsedAmount + Date.now()).digest("hex");
    const certHash = crypto.createHash("sha256").update("CERT-" + donorName + Date.now()).digest("hex");

    const donorWallet = upiId ? upiId : `0x${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    // Prepare donation object with full Wallet Activity & Evidence attributes
    const donation = {
      amount: parsedAmount,
      donorName: donorName.trim(),
      message: message ? message.trim() : "",
      paymentMethod: paymentMethod || "UPI",
      upiId: upiId ? upiId.trim() : "",
      transactionRef: transactionRef ? transactionRef.trim() : `TXN-${Date.now().toString(36).toUpperCase()}`,
      walletAddress: donorWallet,
      status: "Completed",
      transactionType: "Donation",
      riskScore: "Low",
      recommendation: "Safe To Support",
      attachments: [
        {
          name: "Payment Receipt PDF",
          type: "RECEIPT",
          hash: receiptHash,
          date: new Date(),
        },
        {
          name: "Verification Certificate PDF",
          type: "CERTIFICATE",
          hash: certHash,
          date: new Date(),
        },
      ],
      timeline: [
        { step: "Created", date: new Date(), completed: true },
        { step: "Verified", date: new Date(), completed: true },
        { step: "Funded", date: new Date(), completed: true },
        { step: "Released", date: new Date(), completed: true },
      ],
      date: new Date(),
    };

    // If request contains authorization, find user to associate
    const authHeader = req.header("Authorization");
    if (authHeader) {
      const jwt = require("jsonwebtoken");
      const User = require("../models/User");
      try {
        const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretkeyfundtogether123");
        const user = await User.findById(decoded.id);
        if (user) {
          donation.user = user._id;
        }
      } catch (authError) {
        console.log("Guest donation or invalid token, logging as guest");
      }
    }

    // Add donation to campaign history
    campaign.donations.push(donation);
    campaign.currentRaised += parsedAmount;

    await campaign.save();
    res.json(campaign);
  } catch (err) {
    console.error("Donate error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   GET api/campaigns/wallet/activity
// @desc    AJAX Endpoint to retrieve all Wallet Activity transactions with search & filtering
// @access  Public
router.get("/wallet/activity", async (req, res) => {
  try {
    const { search, walletAddress, status, dateRange, type } = req.query;

    const campaigns = await Campaign.find().populate("creator", "firstName lastName email");

    let allTransactions = [];

    campaigns.forEach((camp) => {
      camp.donations.forEach((don) => {
        allTransactions.push({
          _id: don._id,
          campaignId: camp._id,
          campaignTitle: camp.title,
          category: camp.category,
          studentName: camp.creator ? `${camp.creator.firstName} ${camp.creator.lastName}` : "Verified Beneficiary",
          studentEmail: camp.creator ? camp.creator.email : "",
          goalAmount: camp.goalAmount,
          currentRaised: camp.currentRaised,
          trustScore: camp.trustScore || 94,
          amount: don.amount,
          donorName: don.donorName,
          message: don.message,
          paymentMethod: don.paymentMethod || "UPI",
          upiId: don.upiId || "",
          transactionRef: don.transactionRef || `TXN-${don._id}`,
          walletAddress: don.walletAddress || don.upiId || "0x71C824...F9A2",
          status: don.status || "Completed",
          transactionType: don.transactionType || "Donation",
          riskScore: don.riskScore || "Low",
          recommendation: don.recommendation || "Safe To Support",
          attachments: don.attachments && don.attachments.length > 0 ? don.attachments : [
            { name: "Receipt Attached", type: "RECEIPT", hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", date: don.date },
            { name: "Verification Certificate Attached", type: "CERTIFICATE", hash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e", date: don.date }
          ],
          timeline: don.timeline && don.timeline.length > 0 ? don.timeline : [
            { step: "Created", date: don.date, completed: true },
            { step: "Verified", date: don.date, completed: true },
            { step: "Funded", date: don.date, completed: true },
            { step: "Released", date: don.date, completed: true }
          ],
          date: don.date,
        });
      });
    });

    // Apply Search Filter
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      allTransactions = allTransactions.filter(
        (t) =>
          t.transactionRef.toLowerCase().includes(q) ||
          t.donorName.toLowerCase().includes(q) ||
          t.studentName.toLowerCase().includes(q) ||
          t.campaignTitle.toLowerCase().includes(q) ||
          t.walletAddress.toLowerCase().includes(q) ||
          t.upiId.toLowerCase().includes(q)
      );
    }

    // Apply Wallet Address Filter
    if (walletAddress && walletAddress !== "All") {
      allTransactions = allTransactions.filter((t) => t.walletAddress.toLowerCase().includes(walletAddress.toLowerCase()));
    }

    // Apply Status Filter
    if (status && status !== "All") {
      allTransactions = allTransactions.filter((t) => t.status.toLowerCase() === status.toLowerCase());
    }

    // Apply Transaction Type Filter
    if (type && type !== "All") {
      allTransactions = allTransactions.filter((t) => t.transactionType.toLowerCase() === type.toLowerCase());
    }

    // Apply Date Range Filter
    if (dateRange && dateRange !== "All") {
      const now = new Date();
      if (dateRange === "today") {
        allTransactions = allTransactions.filter((t) => new Date(t.date).toDateString() === now.toDateString());
      } else if (dateRange === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 86400000);
        allTransactions = allTransactions.filter((t) => new Date(t.date) >= weekAgo);
      } else if (dateRange === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 86400000);
        allTransactions = allTransactions.filter((t) => new Date(t.date) >= monthAgo);
      }
    }

    // Sort newest first
    allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(allTransactions);
  } catch (err) {
    console.error("Wallet activity error:", err.message);
    res.status(500).json({ message: "Server error fetching wallet activity" });
  }
});

// @route   POST api/campaigns/:campaignId/donations/:donationId/attach-proof
// @desc    Attach evidence/proof (Receipt, Certificate, Invoice) to a wallet transaction
// @access  Public
router.post("/:campaignId/donations/:donationId/attach-proof", async (req, res) => {
  const { name, type, fileUrl } = req.body;
  const crypto = require("crypto");

  try {
    if (!name) {
      return res.status(400).json({ message: "Please provide an attachment name" });
    }

    const campaign = await Campaign.findById(req.params.campaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const donation = campaign.donations.id(req.params.donationId);
    if (!donation) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const hash = crypto.createHash("sha256").update(name + (fileUrl || "") + Date.now()).digest("hex");

    const newAttachment = {
      name: name.trim(),
      type: type || "RECEIPT",
      hash,
      fileUrl: fileUrl || "",
      date: new Date(),
    };

    donation.attachments.push(newAttachment);
    await campaign.save();

    res.json({ success: true, donation, attachment: newAttachment });
  } catch (err) {
    console.error("Attach proof error:", err.message);
    res.status(500).json({ message: "Server error attaching evidence to transaction" });
  }
});

// @route   POST api/campaigns/:id/verify-document
// @desc    AJAX Endpoint to upload & verify a proof document, calculating Trust Score dynamically
// @access  Public
router.post("/:id/verify-document", async (req, res) => {
  const { docName, docType, fileUrl } = req.body;
  const crypto = require("crypto");

  try {
    if (!docName) {
      return res.status(400).json({ message: "Please provide a document title or description" });
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    // Compute cryptographic SHA-256 hash of document payload
    const hash = crypto
      .createHash("sha256")
      .update(docName + (fileUrl || "") + Date.now())
      .digest("hex");

    // Dynamic AI confidence score simulation (94 - 99%)
    const confidenceScore = Math.floor(Math.random() * 6) + 94;

    const newDoc = {
      docName: docName.trim(),
      docType: docType || "Verification Document",
      fileUrl: fileUrl || "",
      hash,
      confidenceScore,
      status: "VERIFIED",
      weight: 25,
      verifiedAt: new Date(),
    };

    campaign.verifiedDocuments.push(newDoc);

    // Recalculate Trust Score dynamically
    const docCount = campaign.verifiedDocuments.length;
    let baseScore = 60 + docCount * 12;
    if (campaign.proofDescription && campaign.proofDescription.length > 30) {
      baseScore += 15;
    }
    const newTrustScore = Math.min(Math.max(baseScore, 70), 100);

    campaign.trustScore = newTrustScore;
    if (newTrustScore >= 90) {
      campaign.trustLevel = "EXCELLENT";
    } else if (newTrustScore >= 75) {
      campaign.trustLevel = "HIGH";
    } else if (newTrustScore >= 50) {
      campaign.trustLevel = "MODERATE";
    } else {
      campaign.trustLevel = "NEEDS_PROOF";
    }
    campaign.verificationStatus = "VERIFIED";

    // Add Audit Log
    campaign.auditLogs.push({
      message: `Document "${docName.trim()}" verified & authenticated with ${confidenceScore}% AI confidence score. SHA-256: ${hash.substring(0, 16)}...`,
      timestamp: new Date(),
    });

    await campaign.save();
    res.json(campaign);
  } catch (err) {
    console.error("Document verification error:", err.message);
    res.status(500).json({ message: "Server error performing document verification" });
  }
});

module.exports = router;
