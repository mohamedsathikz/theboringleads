import nodemailer from "nodemailer";

const RECIPIENT = "scale@theboringleads.com";
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};
const FIELD_LIMITS = {
  name: 120,
  email: 254,
  countryName: 100,
  cc: 8,
  mobile: 24,
  revenue: 40,
  type: 100,
  constraint: 100,
  socialMediaStatus: 3,
  socialMediaLink: 2048,
  preferredDate: 10,
  preferredTime: 100,
  preferredTimezone: 100,
  preferredTimeZoneLabel: 100,
  preferredAtUTC: 40,
  preferredAtIST: 80,
  notes: 4000
};
const REQUIRED_FIELDS = [
  "name",
  "email",
  "countryName",
  "cc",
  "mobile",
  "revenue",
  "type",
  "constraint",
  "socialMediaStatus"
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid form submission." });
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Invalid form submission." });
  }

  const fields = {};
  for (const [key, maxLength] of Object.entries(FIELD_LIMITS)) {
    const value = body[key] ?? "";
    if (typeof value !== "string" || value.trim().length > maxLength) {
      return res.status(400).json({ error: "Invalid form submission." });
    }
    fields[key] = value.trim();
  }

  if (
    REQUIRED_FIELDS.some((key) => !fields[key]) ||
    !EMAIL_PATTERN.test(fields.email) ||
    !/^[0-9 -]{6,15}$/.test(fields.mobile)
  ) {
    return res.status(400).json({ error: "Please check the required form fields." });
  }
  if (
    !["Yes", "No"].includes(fields.socialMediaStatus) ||
    (fields.socialMediaStatus === "Yes" &&
      !isHttpUrl(fields.socialMediaLink)) ||
    (fields.socialMediaStatus === "No" && fields.socialMediaLink)
  ) {
    return res.status(400).json({ error: "Please provide a valid social media choice and link." });
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!gmailUser || !EMAIL_PATTERN.test(gmailUser) || !gmailAppPassword) {
    return res.status(503).json({
      error: "Email delivery is not configured yet. Please try again later."
    });
  }

  const preferredTimeZone = fields.preferredTimeZoneLabel
    ? `${fields.preferredTimeZoneLabel} (${fields.preferredTimezone})`
    : fields.preferredTimezone || "Not selected";
  const text = [
    "New Scale form submission",
    "",
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Mobile: ${fields.cc} ${fields.mobile}`,
    `Country: ${fields.countryName}`,
    `Annual revenue: ${fields.revenue}`,
    `Business type: ${fields.type}`,
    `Biggest constraint: ${fields.constraint}`,
    `Has social media: ${fields.socialMediaStatus}`,
    `Social media link: ${fields.socialMediaLink || "Not provided"}`,
    `Preferred date: ${fields.preferredDate || "Not selected"}`,
    `Preferred time: ${fields.preferredTime || "Not selected"}`,
    `Selected time zone: ${preferredTimeZone}`,
    `Appointment time in IST: ${fields.preferredAtIST || "Not selected"}`,
    `Appointment UTC timestamp: ${fields.preferredAtUTC || "Not selected"}`,
    `Notes: ${fields.notes || "None"}`,
    `Submitted at (UTC): ${new Date().toISOString()}`
  ].join("\n");

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 30000,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword
      }
    });
    await transporter.sendMail({
      from: `"The Boring Leads" <${gmailUser}>`,
      to: RECIPIENT,
      replyTo: fields.email,
      subject: `New Scale form submission - ${fields.name.replace(/[\r\n]+/g, " ")}`,
      text
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error(
      "Scale form email delivery failed:",
      error instanceof Error ? error.message : "Unknown email error"
    );
    return res.status(502).json({
      error: "We couldn't send your form right now. Please try again shortly."
    });
  }
}