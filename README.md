# fundTogether - MERN Crowdfunding Platform

This is the fully converted and completely functional **MERN** (MongoDB, Express, React, Node.js) version of the fundTogether application, preserving the stunning Neo-Brutalist design.

## Features implemented:
- **User Authentication**: Secure Sign In / Sign Up Modal with validation and session persistence.
- **Campaign CRUD**: Browse, search, filter, and create campaigns with details, target budgets, and image uploads (including Base64 file upload support).
- **Proof-Based Trust**: Embedded verification details for credentials.
- **Donation Handling**: Dynamic funding progress indicators, live transaction record lists, and guest donations.
- **Theme support**: Full dark and light mode toggle.

---

## How to Run (Simple Option)

If you are on Windows, simply double-click the **`start.bat`** file in this directory. 

This will automatically:
1. Install all dependencies (root, client, server)
2. Compile the React production bundle
3. Launch your default browser pointing to `http://localhost:5000`
4. Start the backend database connection and server

---

## How to Run (Manual Option)

1. **Install Dependencies**:
   Open a terminal in the root directory and run:
   ```bash
   npm run install-all
   ```

2. **Build the Client**:
   ```bash
   npm run build-client
   ```

3. **Start the Application**:
   ```bash
   npm start
   ```
   Open **[http://localhost:5000](http://localhost:5000)** in your browser.

---

## Pre-seeded Test Account

The database automatically seeds 4 diverse, verified campaigns and 1 admin account when you first run the server:
- **Email**: `sarah@fundtogether.org`
- **Password**: `password123`

*(You can use these credentials to log in, create campaigns, or test donations. You can also sign up with new accounts directly from the UI!)*
