const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
// const path = require("path");

// Models for seeding
const User = require("./models/User");
const Campaign = require("./models/Campaign");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Support base64 image uploads
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Database connection
const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/fundtogether";
mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB successfully");
    // Seed initial data if DB is empty
    seedData();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });


// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/campaigns", require("./routes/campaigns"));

// Serve static built React files
// const clientBuildPath = path.join(__dirname, "../client/dist");
// app.use(express.static(clientBuildPath));

// Fallback to React index.html for client-side routing
// app.get("*", (req, res) => {
//   if (req.path.startsWith("/api")) {
//     return res.status(404).json({ message: "API route not found" });
//   }
//   res.sendFile(path.join(clientBuildPath, "index.html"));
// });

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "FundTogether API running"
  });
});

app.use("*", (req, res) => {
  res.status(404).json({
    message: "API route not found"
  });
});

// Automatic Seeding Logic
async function seedData() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log("Database is empty. Seeding initial mock data...");

      // 1. Create a Seed User
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("password123", salt);

      const seedUser = new User({
        firstName: "Sarah",
        lastName: "Jenkins",
        email: "sarah@fundtogether.org",
        password: hashedPassword,
      });

      const savedUser = await seedUser.save();
      console.log("Created seed user:", savedUser.email);

      // 2. Create Seed Campaigns
      const seedCampaigns = [
        {
          title: "Surgical Support for Baby Anya's Heart Recovery",
          description: "Anya was diagnosed with a critical congenital heart defect at birth. She needs immediate corrective surgery. Your support will go directly to funding her hospital bills, intensive care, and post-surgery rehabilitation. We will provide medical receipts, doctor sign-offs, and daily recovery reports.",
          category: "Medical",
          goalAmount: 15000,
          currentRaised: 4200,
          imageUrl: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?q=80&w=600&auto=format&fit=crop",
          proofDescription: "Official hospital cost estimates, cardiologist recommendation letters, and certified diagnostic reports are attached to our verification portal. All bills are paid directly to the pediatric clinic.",
          trustScore: 96,
          trustLevel: "EXCELLENT",
          verificationStatus: "VERIFIED",
          verifiedDocuments: [
            {
              docName: "St. Jude Children's Hospital Estimate Invoice #8849",
              docType: "Medical Invoice",
              hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
              confidenceScore: 98,
              status: "VERIFIED",
              weight: 35,
              verifiedAt: new Date(Date.now() - 7 * 86400000)
            },
            {
              docName: "Cardiologist Recommendation & Surgical Sign-Off",
              docType: "Doctor Certificate",
              hash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e",
              confidenceScore: 97,
              status: "VERIFIED",
              weight: 35,
              verifiedAt: new Date(Date.now() - 5 * 86400000)
            },
            {
              docName: "Patient Guardian Identity & Bank KYC Verification",
              docType: "KYC Document",
              hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
              confidenceScore: 95,
              status: "VERIFIED",
              weight: 26,
              verifiedAt: new Date(Date.now() - 3 * 86400000)
            }
          ],
          auditLogs: [
            { message: "Verification audit passed: SHA-256 cryptographic document checksum matched hospital records.", timestamp: new Date(Date.now() - 7 * 86400000) },
            { message: "Identity & Medical License audit verified with 98.4% AI confidence.", timestamp: new Date(Date.now() - 5 * 86400000) }
          ],
          creator: savedUser._id,
          donations: [
            {
              amount: 500,
              donorName: "David Miller",
              message: "Stay strong, Baby Anya! Praying for a successful surgery.",
              paymentMethod: "UPI",
              upiId: "david@okaxis",
              transactionRef: "TXN-ANYA-88192",
              walletAddress: "0x71C824a91f3B9a12Cc884",
              status: "Completed",
              transactionType: "Donation",
              riskScore: "Low",
              recommendation: "Safe To Support",
              attachments: [
                {
                  name: "Payment Receipt PDF",
                  type: "RECEIPT",
                  hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                  date: new Date(Date.now() - 48 * 3600000)
                },
                {
                  name: "Hospital Verification Certificate",
                  type: "CERTIFICATE",
                  hash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e",
                  date: new Date(Date.now() - 48 * 3600000)
                }
              ],
              timeline: [
                { step: "Created", date: new Date(Date.now() - 48 * 3600000), completed: true },
                { step: "Verified", date: new Date(Date.now() - 47 * 3600000), completed: true },
                { step: "Funded", date: new Date(Date.now() - 46 * 3600000), completed: true },
                { step: "Released", date: new Date(Date.now() - 44 * 3600000), completed: true }
              ],
              date: new Date(Date.now() - 48 * 3600000),
            },
            {
              amount: 250,
              donorName: "Elena Rostova",
              message: "Sending love and support from Chicago.",
              paymentMethod: "UPI",
              upiId: "elena@ybl",
              transactionRef: "TXN-ANYA-99210",
              walletAddress: "0x982A11f42A8b21C49ef01",
              status: "Verified",
              transactionType: "Donation",
              riskScore: "Low",
              recommendation: "Safe To Support",
              attachments: [
                {
                  name: "Donation Receipt PDF",
                  type: "RECEIPT",
                  hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
                  date: new Date(Date.now() - 24 * 3600000)
                }
              ],
              timeline: [
                { step: "Created", date: new Date(Date.now() - 24 * 3600000), completed: true },
                { step: "Verified", date: new Date(Date.now() - 23 * 3600000), completed: true },
                { step: "Funded", date: new Date(Date.now() - 22 * 3600000), completed: true },
                { step: "Released", date: new Date(Date.now() - 20 * 3600000), completed: true }
              ],
              date: new Date(Date.now() - 24 * 3600000),
            },
          ],
        },
        {
          title: "NextGen Coding Bootcamp for Rural Highschools",
          description: "We are establishing modern computer labs and running a 12-week intensive coding curriculum for high school pupils in rural villages. This project provides Raspberry Pi kits, monitor displays, offline learning materials, and mentorship from volunteer software engineers to bridge the digital divide.",
          category: "Education",
          goalAmount: 8000,
          currentRaised: 5200,
          imageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600&auto=format&fit=crop",
          proofDescription: "Partnership agreements with 3 rural community schools, cost breakdown invoices for computer hardware purchases, and syllabus worksheets certified by the local school boards.",
          trustScore: 92,
          trustLevel: "EXCELLENT",
          verificationStatus: "VERIFIED",
          verifiedDocuments: [
            {
              docName: "Rural School District Board Partnership MOU #2026",
              docType: "Registration Certificate",
              hash: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
              confidenceScore: 94,
              status: "VERIFIED",
              weight: 40,
              verifiedAt: new Date(Date.now() - 10 * 86400000)
            },
            {
              docName: "Hardware Equipment Procurement Quotation & Vendor Tax ID",
              docType: "Vendor Invoice",
              hash: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
              confidenceScore: 92,
              status: "VERIFIED",
              weight: 52,
              verifiedAt: new Date(Date.now() - 8 * 86400000)
            }
          ],
          auditLogs: [
            { message: "Education board accreditation verified.", timestamp: new Date(Date.now() - 10 * 86400000) }
          ],
          creator: savedUser._id,
          donations: [
            {
              amount: 1000,
              donorName: "Tech Corp Charity",
              message: "Glad to sponsor the hardware setup for one complete classroom!",
              date: new Date(Date.now() - 10 * 3600000),
            },
            {
              amount: 100,
              donorName: "Anonymous",
              message: "Education changes lives. Best of luck!",
              date: new Date(Date.now() - 2 * 3600000),
            },
          ],
        },
        {
          title: "Micro-Loan for Organic Cooperative Farming Tools",
          description: "Our farming cooperative of 15 local families seeks to purchase an eco-friendly solar-powered irrigation system. By pooling our resources, this micro-loan will allow us to double crop yields, save water, and expand production of organic vegetables. This loan will be fully paid back over 18 months.",
          category: "Loan",
          goalAmount: 3500,
          currentRaised: 1800,
          imageUrl: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?q=80&w=600&auto=format&fit=crop",
          proofDescription: "Cooperative charter documents, solar pump vendor quotation invoices, land lease agreements, and our audited repayment capability schedule.",
          trustScore: 88,
          trustLevel: "HIGH",
          verificationStatus: "VERIFIED",
          verifiedDocuments: [
            {
              docName: "Organic Farmers Cooperative Registration Charter",
              docType: "Cooperative Charter",
              hash: "01ba4719c80b6fe911b091a7c05124b64eeece964e09c058ef8f9805daca546b",
              confidenceScore: 90,
              status: "VERIFIED",
              weight: 45,
              verifiedAt: new Date(Date.now() - 12 * 86400000)
            },
            {
              docName: "Solar Pump Vendor Invoice & Land Lease Verification",
              docType: "Vendor Invoice",
              hash: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
              confidenceScore: 88,
              status: "VERIFIED",
              weight: 43,
              verifiedAt: new Date(Date.now() - 11 * 86400000)
            }
          ],
          auditLogs: [
            { message: "Cooperative repayment schedule audited & validated.", timestamp: new Date(Date.now() - 12 * 86400000) }
          ],
          creator: savedUser._id,
          donations: [
            {
              amount: 300,
              donorName: "Liam Henderson",
              message: "Stellar green initiative! Proud to help finance the solar pump.",
              date: new Date(Date.now() - 5 * 24 * 3600000),
            },
          ],
        },
        {
          title: "Documenting the Endangered Handloom Weavers of Bengal",
          description: "A photo-documentary project aiming to preserve the oral history, design libraries, and intricate techniques of the traditional handloom weavers in remote West Bengal. Funding will cover travel, high-quality media recording, publishing an open-source digital archive, and staging exhibitions.",
          category: "Stories",
          goalAmount: 5000,
          currentRaised: 4950,
          imageUrl: "https://images.unsplash.com/photo-1610116306796-6fea9f4fae38?q=80&w=600&auto=format&fit=crop",
          proofDescription: "Pre-production portfolio, budget allocation spreadsheet (travel, audio gear, printing costs), and letters of collaboration from regional cultural heritage organizations.",
          trustScore: 94,
          trustLevel: "EXCELLENT",
          verificationStatus: "VERIFIED",
          verifiedDocuments: [
            {
              docName: "Cultural Heritage Organization Endorsement Letter",
              docType: "Endorsement Letter",
              hash: "c775e7b757ede630cd0aa1113bd102661ab38829ca52a6422ab782862f268646",
              confidenceScore: 96,
              status: "VERIFIED",
              weight: 50,
              verifiedAt: new Date(Date.now() - 14 * 86400000)
            },
            {
              docName: "Audited Pre-Production Portfolio & Equipment List",
              docType: "Project Plan & Budget",
              hash: "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
              confidenceScore: 93,
              status: "VERIFIED",
              weight: 44,
              verifiedAt: new Date(Date.now() - 13 * 86400000)
            }
          ],
          auditLogs: [
            { message: "Cultural archive endorsement verified.", timestamp: new Date(Date.now() - 14 * 86400000) }
          ],
          creator: savedUser._id,
          donations: [
            {
              amount: 50,
              donorName: "Maya Lin",
              message: "Almost there! Can't wait to see this documentary release.",
              date: new Date(Date.now() - 1 * 3600000),
            },
          ],
        },
      ];

      await Campaign.insertMany(seedCampaigns);
      console.log("Seeded default campaigns database successfully!");
    }
  } catch (err) {
    console.error("Seeding error:", err);
  }
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
