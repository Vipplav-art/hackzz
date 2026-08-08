const mongoose = require("mongoose");

const CampaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ["Medical", "Education", "Loan", "Stories"],
  },
  goalAmount: {
    type: Number,
    required: true,
    min: 1,
  },
  currentRaised: {
    type: Number,
    default: 0,
    min: 0,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  proofDescription: {
    type: String,
    required: true,
  },
  trustScore: {
    type: Number,
    default: 85,
    min: 0,
    max: 100,
  },
  trustLevel: {
    type: String,
    enum: ["EXCELLENT", "HIGH", "MODERATE", "NEEDS_PROOF"],
    default: "HIGH",
  },
  verificationStatus: {
    type: String,
    enum: ["VERIFIED", "UNDER_REVIEW", "NEEDS_PROOF"],
    default: "VERIFIED",
  },
  verifiedDocuments: [
    {
      docName: { type: String, required: true },
      docType: { type: String, default: "Verification Document" },
      fileUrl: { type: String },
      hash: { type: String },
      confidenceScore: { type: Number, default: 95 },
      status: { type: String, default: "PASSED" },
      weight: { type: Number, default: 25 },
      verifiedAt: { type: Date, default: Date.now },
    },
  ],
  auditLogs: [
    {
      message: { type: String },
      timestamp: { type: Date, default: Date.now },
    },
  ],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  donations: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      amount: {
        type: Number,
        required: true,
        min: 1,
      },
      donorName: {
        type: String,
        required: true,
      },
      message: {
        type: String,
        trim: true,
      },
      paymentMethod: {
        type: String,
        enum: ["UPI", "Card", "Bank Transfer", "Crypto", "Other"],
        default: "UPI",
      },
      upiId: {
        type: String,
        trim: true,
      },
      transactionRef: {
        type: String,
        trim: true,
      },
      walletAddress: {
        type: String,
        trim: true,
        default: "0x71C824...F9A2",
      },
      status: {
        type: String,
        enum: ["Completed", "Verified", "Pending", "Released"],
        default: "Completed",
      },
      transactionType: {
        type: String,
        enum: ["Donation", "Disbursement", "Refund"],
        default: "Donation",
      },
      riskScore: {
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Low",
      },
      recommendation: {
        type: String,
        default: "Safe To Support",
      },
      attachments: [
        {
          name: { type: String, required: true },
          type: { type: String, default: "RECEIPT" }, // RECEIPT, CERTIFICATE, INVOICE
          hash: { type: String },
          fileUrl: { type: String },
          date: { type: Date, default: Date.now },
        },
      ],
      timeline: [
        {
          step: { type: String, required: true }, // Created, Verified, Funded, Released
          date: { type: Date, default: Date.now },
          completed: { type: Boolean, default: true },
        },
      ],
      date: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Campaign", CampaignSchema);
