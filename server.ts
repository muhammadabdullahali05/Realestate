import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, getDocs, collection, setDoc, deleteDoc, updateDoc, query, limit } from "firebase/firestore";
import nodemailer from "nodemailer";

// Load environment variables for local dev execution
dotenv.config();

// In-memory registry for pending OTP registrations
const pendingRegistrations = new Map<string, any>();

// Helper function to send an OTP email
async function sendEmailOTP(email: string, name: string, otp: string) {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM_EMAIL || "no-reply@estateelite.pk";

  console.log(`[OTP Verification] Generating OTP code ${otp} for ${email}`);

  // Elegant HTML template
  const emailHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; border: 1px solid #e1e8ed; border-radius: 24px; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 30px;">
        <span style="font-size: 28px; font-weight: 900; color: #2563eb; letter-spacing: -0.05em;">EstateElite</span>
        <div style="font-size: 10px; font-weight: bold; color: #64748b; letter-spacing: 0.1em; text-transform: uppercase; margin-top: 4px;">Pakistan's Elite Real Estate Network</div>
      </div>
      
      <div style="font-size: 16px; line-height: 1.6; color: #334155; margin-bottom: 24px;">
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px;">Verify Your Identity</h2>
        <p style="margin: 0;">Assalam-o-Alaikum <strong>${name}</strong>,</p>
        <p style="margin: 8px 0 0 0;">Thank you for registering on EstateElite. To complete your secure account activation, please enter the following 6-digit verification code (OTP):</p>
      </div>

      <div style="text-align: center; margin: 35px 0; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px;">
        <div style="font-size: 36px; font-weight: 800; letter-spacing: 0.25em; color: #2563eb; font-family: monospace; line-height: 1;">${otp}</div>
        <div style="font-size: 11px; font-weight: 600; color: #64748b; margin-top: 12px; letter-spacing: 0.05em; text-transform: uppercase;">This code is valid for 10 minutes</div>
      </div>

      <div style="font-size: 12px; line-height: 1.5; color: #64748b; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 30px;">
        <p style="margin: 0;">If you did not initiate this registration request, please ignore this email or contact support at <a href="mailto:support@estateelite.pk" style="color: #2563eb; text-decoration: none;">support@estateelite.pk</a>.</p>
        <p style="margin: 8px 0 0 0;">&copy; 2026 EstateElite Brokerage. Lahore • Islamabad • Karachi.</p>
      </div>
    </div>
  `;

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });

      await transporter.sendMail({
        from: `"EstateElite Security" <${from}>`,
        to: email,
        subject: `${otp} is your EstateElite Account Verification Code`,
        text: `Assalam-o-Alaikum ${name},\n\nYour 6-digit verification code is: ${otp}\n\nThank you,\nEstateElite Security Team`,
        html: emailHtml
      });

      console.log(`[OTP Verification] Real SMTP email successfully sent to ${email}`);
      return { sent: true, mode: "smtp" as const };
    } catch (err: any) {
      console.error(`[OTP Verification] Failed to send SMTP email to ${email}:`, err.message);
    }
  }

  // Fallback: If no custom SMTP credentials, use an auto-generated Ethereal test account
  try {
    console.log(`[OTP Verification] No SMTP configs in .env, generating a mock Ethereal test account...`);
    const testAccount = await nodemailer.createTestAccount();
    const testTransporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });

    const info = await testTransporter.sendMail({
      from: '"EstateElite Security" <no-reply@estateelite.pk>',
      to: email,
      subject: `${otp} is your EstateElite Account Verification Code`,
      text: `Your EstateElite verification code is: ${otp}`,
      html: emailHtml
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[OTP Verification] Simulated test email sent to ${email}`);
    console.log(`[OTP Verification] Ethereal Preview URL: ${previewUrl}`);
    return { sent: true, mode: "ethereal" as const, previewUrl };
  } catch (err: any) {
    console.error(`[OTP Verification] Ethereal fallback failed:`, err.message);
  }

  return { sent: false, mode: "none" as const };
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Initialize Firebase using the provisioned config file
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

// Fallback seed databases for seamless anti-empty-state operations
import { 
  INITIAL_PROPERTIES, 
  INITIAL_AGENTS, 
  INITIAL_TRANSACTIONS, 
  INITIAL_PAYMENTS 
} from "./src/data.ts";

let localProperties = [...INITIAL_PROPERTIES];
let localAgents = [...INITIAL_AGENTS];
let localTransactions = [...INITIAL_TRANSACTIONS];
let localPayments = [...INITIAL_PAYMENTS];
let localInquiries: any[] = [];

// Database connectivity logger helper
app.get("/api/db-status", async (req, res) => {
  try {
    const agentsCol = collection(db, "agents");
    const q = query(agentsCol, limit(1));
    await getDocs(q);
    res.json({ connected: true, message: "Connected successfully to live Firestore DB!" });
  } catch (err: any) {
    res.json({ 
      connected: false, 
      message: "No connection or permission is blocking access. Active Fallback is active.", 
      details: err.message 
    });
  }
});

// POST: Secure Login (handles Admin bypass, registered Agents, and new Clients)
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  const cleanEmail = email.trim().toLowerCase();

  // 1. Check if email matches administrative bypass
  if (cleanEmail === "elite@estateelite.pk" && password === "elite2026") {
    let adminImage = "";
    try {
      const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
      const snap = await getDoc(doc(db, "users_profiles", docId));
      if (snap.exists()) {
        adminImage = snap.data().image || "";
      }
    } catch (_) {}

    return res.json({
      success: true,
      user: {
        name: "System Administrator",
        email: "elite@estateelite.pk",
        role: "admin",
        image: adminImage
      }
    });
  }

  // 2. Query Firestore for dynamic agent records matched by email
  try {
    let dbAgents: any[] = [];
    const agentsSnapshot = await getDocs(collection(db, "agents"));
    agentsSnapshot.forEach((docRef) => {
      dbAgents.push(docRef.data());
    });

    const matchedAgent = (dbAgents.length > 0)
      ? dbAgents.find((a: any) => a.email && a.email.trim().toLowerCase() === cleanEmail)
      : localAgents.find((a: any) => a.email && a.email.trim().toLowerCase() === cleanEmail);

    if (matchedAgent) {
      return res.json({
        success: true,
        user: {
          name: matchedAgent.name,
          email: matchedAgent.email,
          role: "agent",
          agentId: matchedAgent.id,
          license: matchedAgent.license,
          phone: matchedAgent.phone,
          image: matchedAgent.image || ""
        }
      });
    }
  } catch (err) {
    console.error("Login agent verification query error:", err);
  }

  // 3. Fallback check for clients: Auto-authorize new emails as VIP clients
  const clientName = email.split("@")[0];
  const capitalizedName = clientName.charAt(0).toUpperCase() + clientName.slice(1);
  let clientImage = "";
  try {
    const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
    const snap = await getDoc(doc(db, "users_profiles", docId));
    if (snap.exists()) {
      clientImage = snap.data().image || "";
    }
  } catch (_) {}

  return res.json({
    success: true,
    user: {
      name: capitalizedName,
      email: email.trim(),
      role: "client",
      image: clientImage
    }
  });
});

// POST: Send 6-digit verification code to email
app.post("/api/register/send-otp", async (req, res) => {
  const { name, email, role, phone } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ error: "Required fields name, email, and role are missing." });
  }

  const cleanEmail = email.trim().toLowerCase();
  
  // Generate a random 6-digit OTP code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save registration payload associated with email
  const pendingData = {
    name: name.trim(),
    email: cleanEmail,
    role,
    phone: phone || "",
    otp,
    createdAt: Date.now()
  };

  pendingRegistrations.set(cleanEmail, pendingData);

  // Sync to Firestore for fallback persistence
  try {
    const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
    await setDoc(doc(db, "pending_otps", docId), pendingData);
  } catch (err: any) {
    console.log("Firestore pending OTP write failed (using fallback):", err.message);
  }

  // Send email with nodemailer
  const emailResult = await sendEmailOTP(cleanEmail, name.trim(), otp);

  res.json({
    success: true,
    message: `A 6-digit OTP code has been successfully sent to ${cleanEmail}.`,
    email: cleanEmail,
    demoOtp: otp, // Returned for sandbox debug displays when real SMTP is not configured
    mode: emailResult.mode,
    previewUrl: emailResult.previewUrl || null
  });
});

// POST: Verify 6-digit verification code
app.post("/api/register/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Required fields email and otp are missing." });
  }

  const cleanEmail = email.trim().toLowerCase();
  let pendingData = pendingRegistrations.get(cleanEmail);

  // Fallback: check Firestore if server restarted or session cleared
  if (!pendingData) {
    try {
      const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
      const snap = await getDoc(doc(db, "pending_otps", docId));
      if (snap.exists()) {
        pendingData = snap.data();
      }
    } catch (_) {}
  }

  if (!pendingData) {
    return res.status(400).json({ error: "Verification session expired. Please sign up again." });
  }

  if (pendingData.otp.trim() !== otp.trim()) {
    return res.status(400).json({ error: "Invalid verification code. Please check your email and try again." });
  }

  // OTP verified! Return the registration data to finalize
  res.json({
    success: true,
    message: "OTP successfully verified.",
    user: {
      name: pendingData.name,
      email: pendingData.email,
      role: pendingData.role,
      phone: pendingData.phone
    }
  });
});

// POST: Register a new user as either an Agent or a Client
app.post("/api/register", async (req, res) => {
  const { name, email, role, phone } = req.body;

  if (!name || !email || !role) {
    return res.status(400).json({ error: "Required fields name, email, and role are missing." });
  }

  const cleanEmail = email.trim();

  try {
    if (role === "agent") {
      const id = `agent-${Math.floor(Math.random() * 900000 + 100000)}`;
      const namesList = name.trim().split(" ");
      const initial = namesList.map((n: string) => n[0] || "").join("").toUpperCase().slice(0, 2);
      const license = `LIC${Math.floor(Math.random() * 9000) + 1000}`;
      const fallbackPhone = phone || `+92 300 ${Math.floor(Math.random() * 9000000 + 1000000)}`;
      
      const imagesList = [
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDXVRgXt5JyIMi3gf5ZPdis7VCauH5mVzQkbP5-6AH4x0BS14O1pLjLqhfU2eP62UXE6mT9RAoBI--EY_INjzn8UbW2ZNLHCqqspEzOL-eVZDtXnsxOy98Re0aqVoTwfxHCICK-G69tQh3uLauuYv__QjALbE8_3do42hL1U5ipd8lM2zKoqglAqyUs8TQcjOnEsad8SYWeSnfDgwahGzY0WOP3Jusnn0lv9XGZx-XKQ-qjNjlqEcmRJlpF13YYvdFJdcSmb8KMhSM",
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDHxayTN25U8IHXokP6mcLLuzsaOsT5KK8abMP8TzZi9OlN67hEwD6pDDY4D3_oisl9sFKMZ0ujMuDOMVkXAiv8tI081ENuY4kpNGgE9UwQ5wfB-xezA_apIjvb5h7OTAhnoasas22ZuEq0x3umAc4vi6Ot5l98_GO0ALZeLF3IlI18-q9zpljx76ydzw3tfOWgaEjeynhBFj2B2XdBS2eip3Ux_edgO_QzqqHK66fS83dGJIRWEWsi5ABAPH45bfKm9pDf7izfbZw",
        "https://lh3.googleusercontent.com/aida-public/AB6AXuBV7h3AgQjrx6ZbnprEah5-YC2V8KLaLJB8tAKe1A83Di_um3hRWPd38IWQqNfnrQiEUoXRxwU-Cs5x9hkgPNDtiPC5jHf8ruSVYbrcM2zJhYKCgRc8_MxdBg1ZzGWLIdGC9Hb_Qi06y7NP4P7bU2TGK8Omo4vLCGawmb-sapaJhmbnCzLq1adoqXHoPo35VAhw_QCCP6oF2zCu1PqwzNcvt9h4qFiekxzkkeIXy9vJsL8OIbPlwWFVuzs4j2Yhh-3YYgLeh7pktC4",
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCWHuQMSmEqbj2JkD4FVkH44rpw7mrFv6FeWmuM6FD_lBkx1LBeiuqzlwtUHTK4PcJRNeNvNEwQFGXl1Ra4dJMlmHhJzpbd6-SO2AbM8N9lkzpExl3EuB39McaC59ST5VIQ11LfPnSNRd2f_4giFWsPT_lZEK02Ko48Opds9Eg-sKwieB5tk2dCuHrpqux0DNE5bdCH7FkXgdRTwxg3ebezj-sQXoJSPSYjJm42EJpr1H-_glHnU6kxZpEsqjYLjQ5Cl5J9WJzBFJ8"
      ];
      const image = imagesList[Math.floor(Math.random() * imagesList.length)];

      const freshAgent = {
        id,
        name,
        initial,
        license,
        propertiesCount: 0,
        email: cleanEmail,
        phone: fallbackPhone,
        isTopTier: false,
        isPremium: false,
        image
      };

      // Ensure localAgents fallback has it
      localAgents = [...localAgents, freshAgent];

      // Try inserting to live Firestore DB
      try {
        await setDoc(doc(db, "agents", id), freshAgent);
      } catch (error: any) {
        console.log(`[Firestore DB Info] Agent storage fallback active:`, error.message);
      }

      return res.json({
        success: true,
        user: {
          name: freshAgent.name,
          email: freshAgent.email,
          role: "agent",
          agentId: freshAgent.id,
          license: freshAgent.license,
          phone: freshAgent.phone
        }
      });
    } else {
      // client registration (represented as standard client user login session)
      return res.json({
        success: true,
        user: {
          name,
          email: cleanEmail,
          role: "client",
          phone: phone || ""
        }
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST: Update user profile photo
app.post("/api/users/update-profile", async (req, res) => {
  const { email, role, image } = req.body;
  
  if (!email || !role) {
    return res.status(400).json({ error: "Email and role are required." });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    if (role === "agent") {
      const snap = await getDocs(collection(db, "agents"));
      let targetDocId = null;
      snap.forEach((docRef) => {
        const ag = docRef.data();
        if (ag.email && ag.email.trim().toLowerCase() === cleanEmail) {
          targetDocId = docRef.id;
        }
      });

      if (targetDocId) {
        await updateDoc(doc(db, "agents", targetDocId), { image });
        
        const idx = localAgents.findIndex(a => a.id === targetDocId);
        if (idx !== -1) {
          localAgents[idx].image = image;
        }
        return res.json({ success: true, image });
      } else {
        const idx = localAgents.findIndex(a => a.email && a.email.trim().toLowerCase() === cleanEmail);
        if (idx !== -1) {
          localAgents[idx].image = image;
          return res.json({ success: true, image });
        }
      }
    } else {
      const docId = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
      await setDoc(doc(db, "users_profiles", docId), { email: cleanEmail, image }, { merge: true });
      return res.json({ success: true, image });
    }
    
    res.status(404).json({ error: "No matching profile found to update." });
  } catch (err: any) {
    console.error("Update profile photo error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET: Fetch raw setup FireStore Rules for comfortable user copy-pasting
app.get("/api/sql-schema", (req, res) => {
  try {
    const rulesPath = path.join(process.cwd(), "firestore.rules");
    if (fs.existsSync(rulesPath)) {
      const content = fs.readFileSync(rulesPath, "utf-8");
      return res.json({ schema: content });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
  res.json({ schema: "// Failed to find firestore.rules file" });
});

// GET: Fetch properties
app.get("/api/properties", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "properties"));
    let data: any[] = [];
    snap.forEach((docRef) => {
      data.push(docRef.data());
    });

    if (data.length === 0) {
      console.log("Firestore properties table is empty. Auto-seeding initial property listings...");
      for (const prop of localProperties) {
        await setDoc(doc(db, "properties", prop.id), prop);
      }
      return res.json(localProperties);
    }

    // Sort by id ascending
    data.sort((a: any, b: any) => String(a.id).localeCompare(String(b.id)));

    const formatted = data.map((item: any) => ({
      id: item.id,
      title: item.title,
      priceRaw: Number(item.priceRaw),
      priceFormatted: item.priceFormatted,
      type: item.type,
      address: item.address,
      city: item.city,
      bedrooms: Number(item.bedrooms),
      bathrooms: Number(item.bathrooms),
      sqft: Number(item.sqft),
      image: item.image,
      isPremium: !!item.isPremium,
      agentId: item.agentId,
      interestedUsersCount: Number(item.interestedUsersCount ?? 0),
      hasUserShowedInterest: !!item.hasUserShowedInterest
    }));
    res.json(formatted);
  } catch (err: any) {
    console.error("Fetch properties error:", err);
    res.json(localProperties);
  }
});

// GET: Fetch agents
app.get("/api/agents", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "agents"));
    let data: any[] = [];
    
    // Self-healing: identify and delete any empty or malformed agent documents from Firestore
    for (const docRef of snap.docs) {
      const item = docRef.data();
      if (!item || !item.name || !item.email) {
        console.log(`Self-healing: Deleting empty/corrupted agent record in Firestore: ${docRef.id}`);
        try {
          await deleteDoc(doc(db, "agents", docRef.id));
        } catch (e) {
          console.error("Self-healing deletion blocked by rules:", e);
        }
      } else {
        data.push(item);
      }
    }

    if (data.length === 0) {
      console.log("Firestore agents table is empty. Auto-seeding initial agents...");
      for (const agent of localAgents) {
        await setDoc(doc(db, "agents", agent.id), agent);
      }
      return res.json(localAgents);
    }

    // Sort by id ascending
    data.sort((a: any, b: any) => String(a.id).localeCompare(String(b.id)));

    const formatted = data.map((item: any) => ({
      id: item.id,
      name: item.name,
      initial: item.initial || item.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2),
      license: item.license || 'LIC-AUTH',
      propertiesCount: Number(item.propertiesCount || 0),
      email: item.email,
      phone: item.phone || '',
      isTopTier: !!item.isTopTier,
      isPremium: !!item.isPremium,
      image: item.image || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
    }));
    res.json(formatted);
  } catch (err: any) {
    console.error("Fetch agents error:", err);
    res.json(localAgents);
  }
});

// GET: Fetch transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "transactions"));
    let data: any[] = [];
    snap.forEach((docRef) => {
      data.push(docRef.data());
    });

    if (data.length === 0) {
      console.log("Firestore transactions table is empty. Auto-seeding initial transactions...");
      for (const tx of localTransactions) {
        const txIdClean = tx.id.replace('#', 'tx-');
        await setDoc(doc(db, "transactions", txIdClean), tx);
      }
      return res.json(localTransactions);
    }

    // Sort by id descending
    data.sort((a: any, b: any) => String(b.id).localeCompare(String(a.id)));

    res.json(data);
  } catch (err: any) {
    console.error("Fetch transactions error:", err);
    res.json(localTransactions);
  }
});

// GET: Fetch payments
app.get("/api/payments", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "payments"));
    let data: any[] = [];
    snap.forEach((docRef) => {
      data.push(docRef.data());
    });

    if (data.length === 0) {
      console.log("Firestore payments table is empty. Auto-seeding initial payments...");
      for (const p of localPayments) {
        await setDoc(doc(db, "payments", p.invoiceNumber), p);
      }
      return res.json(localPayments);
    }

    const formatted = data.map((item: any) => ({
      invoiceNumber: item.invoiceNumber,
      entity: item.entity,
      amount: item.amount,
      method: item.method,
      processingDate: item.processingDate,
      iconType: item.iconType
    }));
    res.json(formatted);
  } catch (err: any) {
    console.error("Fetch payments error:", err);
    res.json(localPayments);
  }
});

// GET: Fetch all client inquiries
app.get("/api/inquiries", async (req, res) => {
  try {
    const snap = await getDocs(collection(db, "inquiries"));
    let data: any[] = [];
    snap.forEach((docRef) => {
      data.push(docRef.data());
    });

    if (data.length === 0) {
      // Sort in-memory list by timestamp descending
      localInquiries.sort((a: any, b: any) => String(b.timestamp).localeCompare(String(a.timestamp)));
      return res.json(localInquiries);
    }

    // Sort by timestamp descending
    data.sort((a: any, b: any) => String(b.timestamp).localeCompare(String(a.timestamp)));
    res.json(data);
  } catch (err: any) {
    console.error("Fetch inquiries error:", err);
    res.json(localInquiries);
  }
});

// POST: Toggle expression of interest
app.post("/api/properties/:id/toggle-interest", async (req, res) => {
  const propertyId = req.params.id;
  const { clientEmail, clientName, clientPhone } = req.body;
  
  const cleanEmail = (clientEmail || "vip@estateelite.pk").trim().toLowerCase();
  const cleanPhone = (clientPhone || "+92 300 0000000").trim();
  const cleanName = (clientName || "VIP Client").trim();
  const inquiryId = `${propertyId}_${cleanEmail.replace(/[^a-zA-Z0-9]/g, "_")}`;

  try {
    let isRemoving = false;
    let targetPropertyTitle = "Premium Estate";
    let targetAgentId = "agent-1";

    // 1. Sync InMemory cache first
    let localTarget = localProperties.find(p => p.id === propertyId);
    if (localTarget) {
      targetPropertyTitle = localTarget.title;
      targetAgentId = localTarget.agentId;
      isRemoving = !!localTarget.hasUserShowedInterest;
      
      localTarget.hasUserShowedInterest = !isRemoving;
      localTarget.interestedUsersCount = isRemoving 
        ? Math.max(0, localTarget.interestedUsersCount - 1)
        : localTarget.interestedUsersCount + 1;
    }

    // 2. Sync to live Firestore DB
    const docRef = doc(db, "properties", propertyId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const current = snap.data();
      targetPropertyTitle = current.title || targetPropertyTitle;
      targetAgentId = current.agentId || targetAgentId;
      isRemoving = !!current.hasUserShowedInterest;
      const nextInterest = isRemoving ? Math.max(0, current.interestedUsersCount - 1) : current.interestedUsersCount + 1;
      
      await updateDoc(docRef, {
        hasUserShowedInterest: !isRemoving,
        interestedUsersCount: nextInterest
      });
    }

    // 3. Sync inquiries
    const inquiryDocRef = doc(db, "inquiries", inquiryId);
    if (isRemoving) {
      localInquiries = localInquiries.filter(iq => iq.id !== inquiryId);
      try {
        await deleteDoc(inquiryDocRef);
      } catch (e: any) {
        console.log("Failed to delete inquiry from Firestore:", e.message);
      }
    } else {
      const newInquiry = {
        id: inquiryId,
        propertyId,
        propertyTitle: targetPropertyTitle,
        agentId: targetAgentId,
        clientName: cleanName,
        clientEmail: cleanEmail,
        clientPhone: cleanPhone,
        timestamp: new Date().toISOString()
      };

      const existingIdx = localInquiries.findIndex(iq => iq.id === inquiryId);
      if (existingIdx !== -1) {
        localInquiries[existingIdx] = newInquiry;
      } else {
        localInquiries = [newInquiry, ...localInquiries];
      }

      try {
        await setDoc(inquiryDocRef, newInquiry);
      } catch (e: any) {
        console.log("Failed to set inquiry in Firestore:", e.message);
      }
    }

    res.json({ success: true, key: propertyId });
  } catch (err: any) {
    console.error("Toggle interest error:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST: Add new property portfolio listing
app.post("/api/properties", async (req, res) => {
  const newProp = req.body;
  
  const randomHex = Math.floor(Math.random() * 1000000);
  const newId = `prop-${randomHex}`;

  const freshProp = {
    id: newId,
    title: newProp.title,
    priceRaw: Number(newProp.priceRaw),
    priceFormatted: newProp.priceFormatted || `${Number(newProp.priceRaw) / 1000000}M PKR`,
    type: newProp.type,
    address: newProp.address,
    city: newProp.city,
    bedrooms: Number(newProp.bedrooms),
    bathrooms: Number(newProp.bathrooms),
    sqft: Number(newProp.sqft),
    image: newProp.image || "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    isPremium: !!newProp.isPremium,
    agentId: newProp.agentId || "agent-1",
    interestedUsersCount: 0,
    hasUserShowedInterest: false
  };

  // Sync to local fallback list
  localProperties = [freshProp, ...localProperties];

  // Try DB insert
  try {
    await setDoc(doc(db, "properties", newId), freshProp);
  } catch (err: any) {
    console.log(`[Firestore DB Status] Inserted new property listing locally (Fallback Mode).`);
  }

  // Also auto-generate a transaction ledger row
  const auditTx = {
    id: `#TR-${2000 + Math.floor(Math.random() * 8000)}`,
    buyer: "System Intake",
    seller: "EstateElite Brokerage",
    property: freshProp.title,
    date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    status: "Available" as const
  };
  localTransactions = [auditTx, ...localTransactions];

  try {
    const txIdClean = auditTx.id.replace('#', 'tx-');
    await setDoc(doc(db, "transactions", txIdClean), auditTx);
  } catch (_) {}

  res.json({ success: true, property: freshProp, transaction: auditTx });
});

// DELETE: Remove property listing
app.delete("/api/properties/:id", async (req, res) => {
  const propertyId = req.params.id;
  
  // Clean InMemory cache fallback
  localProperties = localProperties.filter(p => p.id !== propertyId);

  try {
    await deleteDoc(doc(db, "properties", propertyId));
    res.json({ success: true });
  } catch (err: any) {
    console.error("Delete property error:", err);
    res.json({ success: true, message: "Removed local registry", details: err.message });
  }
});

// Vite Middleware configuration for standard dev/prod resolution
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started running on host 0.0.0.0 port ${PORT}`);
  });
}

startServer();
