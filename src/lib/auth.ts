import crypto from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma, hasRealDatabaseUrl } from "./prisma";

const SESSION_COOKIE = "tapak_koto_admin_session";
const SECRET =
  process.env.ADMIN_SESSION_SECRET || "tapak-koto-iv-koto-ugm-2027-enterprise-secret-key";

export interface AdminSession {
  email: string;
  name: string;
  role: string;
  nagariScope: string;
  exp: number;
}

const DEMO_ADMINS = [
  {
    email: "admin@tapakkoto.id",
    name: "Koordinator KKN-PPM UGM Tapak Koto",
    role: "SUPER_ADMIN",
    nagariScope: "Kecamatan IV Koto",
    passwordPlain: "tapakkoto2027",
  },
  {
    email: "nagari@ivkoto.agamkab.go.id",
    name: "Admin Wali Nagari IV Koto",
    role: "ADMIN_NAGARI",
    nagariScope: "7 Nagari IV Koto",
    passwordPlain: "tapakkoto2027",
  },
];

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", SECRET).update(payloadB64).digest("base64url");
}

export function createSessionToken(session: Omit<AdminSession, "exp">): string {
  const full: AdminSession = {
    ...session,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;
  const expected = signPayload(payloadB64);
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as AdminSession;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<Omit<AdminSession, "exp"> | null> {
  const normalized = email.trim().toLowerCase();

  if (hasRealDatabaseUrl()) {
    try {
      const user = await prisma.adminUser.findUnique({ where: { email: normalized } });
      if (user) {
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (valid) {
          return {
            email: user.email,
            name: user.name,
            role: user.role,
            nagariScope: user.nagariScope,
          };
        }
        return null;
      }
    } catch {
      // Fallback to demo admin verification when DB unreachable
    }
  }

  const demo = DEMO_ADMINS.find(
    (a) => a.email === normalized && a.passwordPlain === password
  );
  if (!demo) return null;
  return {
    email: demo.email,
    name: demo.name,
    role: demo.role,
    nagariScope: demo.nagariScope,
  };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function setAdminSessionCookie(session: Omit<AdminSession, "exp">): Promise<void> {
  const token = createSessionToken(session);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
