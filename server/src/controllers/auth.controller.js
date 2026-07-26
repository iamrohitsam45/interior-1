import bcrypt from "bcryptjs";
import { getAuth, clerkClient } from "@clerk/express";
import User from "../models/User.js";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || ""
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || ""
const GOOGLE_SCOPE = "openid email profile";

function firstConfiguredClientUrl() {
  return (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim())
    .map((url) => url.replace(/\/+$/, ""))
    .filter(Boolean)[0] || "http://localhost:5173";
}

function normalizeRole(role) {
  const normalized = String(role || "").trim().toLowerCase();
  return ["admin", "manager", "viewer"].includes(normalized) ? normalized : "viewer";
}

function buildGoogleRedirectUri(req) {
  const baseUrl = process.env.API_BASE_URL || `http://${req.get("host")}`;
  return `${baseUrl.replace(/\/+$/, "")}/api/auth/google/callback`;
}

export async function signup(req, res, next) {
  try {
    const { username, password, role } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res.status(409).json({ error: "Username already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      password: hashedPassword,
      role: normalizeRole(role),
    });

    res.status(201).json({ user: { username: user.username, role: user.role } });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    res.json({ user: { username: user.username, role: user.role } });
  } catch (err) {
    next(err);
  }
}

export function startGoogleAuth(req, res) {
  const redirectUri = buildGoogleRedirectUri(req);
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPE,
    access_type: "offline",
    prompt: "consent",
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

export async function googleCallback(req, res, next) {
  try {
    const code = req.query.code;
    if (!code) {
      return res.status(400).send("Google auth failed: missing code.");
    }

    const redirectUri = buildGoogleRedirectUri(req);
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenResponse.json().catch(() => ({}));
    if (!tokenResponse.ok) {
      return res.status(400).send("Google auth failed: token exchange failed.");
    }

    const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await userInfoResponse.json().catch(() => ({}));
    if (!profile.email) {
      return res.status(400).send("Google auth failed: no email returned.");
    }

    const username = profile.email;
    const existingUser = await User.findOne({ $or: [{ googleId: profile.sub }, { username }] });

    const user = existingUser || await User.create({
      username,
      password: undefined,
      googleId: profile.sub,
      provider: "google",
      role: "manager",
    });

    if (!existingUser) {
      user.username = username;
      user.googleId = profile.sub;
      user.provider = "google";
      user.role = "manager";
      await user.save();
    }

    const frontendUrl = firstConfiguredClientUrl();
    const params = new URLSearchParams({
      auth: "google",
      username,
      role: user.role,
    });

    res.redirect(`${frontendUrl.replace(/\/+$/, "")}/?${params.toString()}`);
  } catch (err) {
    next(err);
  }
}

export async function clerkSync(req, res) {
  try {
    const { userId } = getAuth(req);
    const { role } = req.body;

    let user = await User.findOne({ clerkUserId: userId });

    if (!user) {
      if (!role) {
        return res.json({ needsRole: true });
      }

      const clerkUser = await clerkClient.users.getUser(userId);
      const username =
        clerkUser.username ||
        clerkUser.primaryEmailAddress?.emailAddress ||
        `user_${userId.slice(-8)}`;

      // In case a local/Google account already exists with this username
      const existing = await User.findOne({ username });

      if (existing) {
        existing.clerkUserId = userId;
        existing.provider = "clerk";
        await existing.save();
        user = existing;
      } else {
        user = await User.create({
          username,
          role,
          clerkUserId: userId,
          provider: "clerk",
        });
      }
    }

    res.json({
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (err) {
    console.error("Clerk sync failed:", err);
    res.status(500).json({ error: "Sync failed." });
  }
}