/**
 * Vonix Ride-Live — Form Validation Schemas
 *
 * Lightweight validation rules for contact, business inquiry, onboarding, and
 * estimator forms. Each validator returns { valid: boolean; errors: string[] }.
 * No secrets are stored here.
 */

import {
  isValidEmail,
  isValidPhone,
  formatPhoneAm,
  safeAttrValue,
  stripTags,
} from "./security";

// ---------------------------------------------------------------------------
// Result type
// ---------------------------------------------------------------------------

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

function ok(): ValidationResult {
  return { valid: true, errors: [] };
}

function fail(...msgs: string[]): ValidationResult {
  return { valid: false, errors: [...msgs] };
}

// ---------------------------------------------------------------------------
// Field validators
// ---------------------------------------------------------------------------

export function required(value: unknown, label: string): ValidationResult {
  if (value === null || value === undefined) return fail(`${label} is required`);
  if (typeof value === "string" && !value.trim()) return fail(`${label} is required`);
  return ok();
}

export function minLength(value: string, label: string, min: number): ValidationResult {
  return value.trim().length >= min ? ok() : fail(`${label} must be at least ${min} characters`);
}

export function maxLength(value: string, label: string, max: number): ValidationResult {
  return value.trim().length <= max ? ok() : fail(`${label} must be at most ${max} characters`);
}

export function email(value: string, label = "Email"): ValidationResult {
  return isValidEmail(value) ? ok() : fail(`${label} is invalid`);
}

export function phone(value: string, label = "Phone"): ValidationResult {
  return isValidPhone(value) ? ok() : fail(`${label} is invalid`);
}

// ---------------------------------------------------------------------------
// Composite form validators
// ---------------------------------------------------------------------------

export interface ContactFormData {
  name: string;
  topic: string;
  message: string;
}

export function validateContactForm(data: ContactFormData): ValidationResult {
  const errors: string[] = [];
  const nameRes = required(data.name, "Name");
  if (!nameRes.valid) errors.push(...nameRes.errors);
  else {
    const ml = minLength(data.name, "Name", 2);
    if (!ml.valid) errors.push(...ml.errors);
    const mx = maxLength(data.name, "Name", 100);
    if (!mx.valid) errors.push(...mx.errors);
  }

  const topicRes = required(data.topic, "Topic");
  if (!topicRes.valid) errors.push(...topicRes.errors);

  const messageRes = required(data.message, "Message");
  if (!messageRes.valid) errors.push(...messageRes.errors);
  else {
    const ml = minLength(data.message, "Message", 10);
    if (!ml.valid) errors.push(...ml.errors);
    const mx = maxLength(data.message, "Message", 5000);
    if (!mx.valid) errors.push(...mx.errors);
  }

  return errors.length ? fail(...errors) : ok();
}

export interface BusinessInquiryFormData {
  firstName: string;
  lastName: string;
  companyEmail: string;
  phone: string;
  jobTitle: string;
  companyName: string;
  companySize: string;
}

export function validateBusinessInquiryForm(data: BusinessInquiryFormData): ValidationResult {
  const errors: string[] = [];

  const fname = required(data.firstName, "First name");
  if (!fname.valid) errors.push(...fname.errors);
  const lname = required(data.lastName, "Last name");
  if (!lname.valid) errors.push(...lname.errors);

  const emailRes = email(data.companyEmail, "Work email");
  if (!emailRes.valid) errors.push(...emailRes.errors);

  const phoneRes = phone(data.phone, "Phone number");
  if (!phoneRes.valid) errors.push(...phoneRes.errors);

  const job = required(data.jobTitle, "Job title");
  if (!job.valid) errors.push(...job.errors);

  const company = required(data.companyName, "Company name");
  if (!company.valid) errors.push(...company.errors);

  const size = required(data.companySize, "Company size");
  if (!size.valid) errors.push(...size.errors);

  return errors.length ? fail(...errors) : ok();
}

export interface OnboardingFormData {
  role: string;
  phone: string;
  code: string;
  firstName: string;
  lastName: string;
  referral?: string;
  make?: string;
  year?: string;
  plate?: string;
  color?: string;
  entity?: string;
  reg?: string;
  tax?: string;
  vat?: string;
  holder?: string;
  iban?: string;
  swift?: string;
}

export function validateOnboardingStep(
  step: string,
  data: OnboardingFormData,
): ValidationResult {
  const errors: string[] = [];

  switch (step) {
    case "role":
      if (!data.role) errors.push("Please select a partner role");
      break;

    case "phone": {
      const p = phone(data.phone);
      if (!p.valid) errors.push(...p.errors);
      break;
    }

    case "code":
      if (!/^\d{6}$/.test(data.code)) errors.push("Please enter a valid 6-digit code");
      break;

    case "personal": {
      const fn = required(data.firstName, "First name");
      if (!fn.valid) errors.push(...fn.errors);
      const ln = required(data.lastName, "Last name");
      if (!ln.valid) errors.push(...ln.errors);
      break;
    }

    case "vehicle": {
      const mk = required(data.make, "Vehicle make");
      if (!mk.valid) errors.push(...mk.errors);
      const yr = required(data.year, "Year");
      if (!yr.valid) errors.push(...yr.errors);
      const pl = required(data.plate, "License plate");
      if (!pl.valid) errors.push(...pl.errors);
      const cl = required(data.color, "Color");
      if (!cl.valid) errors.push(...cl.errors);
      break;
    }

    case "company": {
      const ent = required(data.entity, "Entity type");
      if (!ent.valid) errors.push(...ent.errors);
      const rg = required(data.reg, "Registration number");
      if (!rg.valid) errors.push(...rg.errors);
      const tx = required(data.tax, "Tax ID");
      if (!tx.valid) errors.push(...tx.errors);
      const hl = required(data.holder, "Bank holder");
      if (!hl.valid) errors.push(...hl.errors);
      const ibanRes = required(data.iban, "IBAN");
      if (!ibanRes.valid) errors.push(...ibanRes.errors);
      break;
    }

    default:
      break;
  }

  return errors.length ? fail(...errors) : ok();
}

export interface EstimatorFormData {
  mode: string;
  from: string;
  to: string;
  cls: number;
}

export function validateEstimator(data: EstimatorFormData): ValidationResult {
  const errors: string[] = [];
  const validModes = ["ride", "courier", "cargo", "order"];
  if (!validModes.includes(data.mode)) errors.push("Invalid service mode");
  if (!data.from || !data.from.trim()) errors.push("Pickup location is required");
  if (!data.to || !data.to.trim()) errors.push("Drop-off location is required");
  if (Number.isNaN(data.cls) || data.cls < 0) errors.push("Invalid vehicle class");
  return errors.length ? fail(...errors) : ok();
}

// ---------------------------------------------------------------------------
// Sanitization helpers for form submission
// ---------------------------------------------------------------------------

/**
 * Sanitizes a raw form string for safe transport: trims, strips tags, and
 * normalizes whitespace. Use before sending to any API.
 */
export function sanitizeString(input: string): string {
  return safeAttrValue(stripTags(input).trim()).replace(/\s+/g, " ");
}

/**
 * Sanitizes and normalizes a phone number for storage/transmission.
 */
export function sanitizePhone(input: string): string {
  return formatPhoneAm(input);
}