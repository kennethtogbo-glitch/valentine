'use strict';
/**
 * Field-spec driven validation used by both the public API and the admin CRUD layer.
 *
 * Field spec: { type, required, max, min, values, default, readonly, label }
 * Types: string | text | email | phone | url | slug | enum | int | number | money | bool | date | datetime | ref
 */

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME_RE = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;

function isEmpty(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

function coerce(name, spec, raw) {
  const label = spec.label || name;
  if (isEmpty(raw)) {
    if (spec.type === 'bool') return { value: 0 };
    return { value: null };
  }
  switch (spec.type) {
    case 'string':
    case 'text': {
      if (typeof raw !== 'string' && typeof raw !== 'number') return { error: `${label} must be text` };
      const v = String(raw).trim();
      const max = spec.max ?? (spec.type === 'string' ? 200 : 20000);
      if (v.length > max) return { error: `${label} must be at most ${max} characters` };
      if (spec.min && v.length < spec.min) return { error: `${label} must be at least ${spec.min} characters` };
      return { value: v };
    }
    case 'email': {
      const v = String(raw).trim().toLowerCase();
      if (v.length > 254 || !EMAIL_RE.test(v)) return { error: `${label} must be a valid email address` };
      return { value: v };
    }
    case 'phone': {
      const v = String(raw).trim();
      if (!/^[+()\d\s.\-]{6,30}$/.test(v)) return { error: `${label} must be a valid phone number` };
      return { value: v };
    }
    case 'url': {
      const v = String(raw).trim();
      if (!/^(https?:\/\/[^\s]+|\/[^\s]*)$/.test(v) || v.length > 500) return { error: `${label} must be a valid URL` };
      return { value: v };
    }
    case 'slug': {
      const v = String(raw).trim().toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) || v.length > 80) return { error: `${label} may only contain lowercase letters, numbers and hyphens` };
      return { value: v };
    }
    case 'enum': {
      const v = String(raw);
      if (!spec.values.includes(v)) return { error: `${label} must be one of: ${spec.values.join(', ')}` };
      return { value: v };
    }
    case 'int':
    case 'ref': {
      const v = Number(raw);
      if (!Number.isInteger(v)) return { error: `${label} must be a whole number` };
      if (spec.min !== undefined && v < spec.min) return { error: `${label} must be at least ${spec.min}` };
      if (spec.max !== undefined && v > spec.max) return { error: `${label} must be at most ${spec.max}` };
      if (spec.type === 'ref' && v < 1) return { error: `${label} is invalid` };
      return { value: v };
    }
    case 'number': {
      const v = Number(raw);
      if (!Number.isFinite(v)) return { error: `${label} must be a number` };
      if (spec.min !== undefined && v < spec.min) return { error: `${label} must be at least ${spec.min}` };
      if (spec.max !== undefined && v > spec.max) return { error: `${label} must be at most ${spec.max}` };
      return { value: v };
    }
    case 'money': {
      // Accepts integer cents.
      const v = Number(raw);
      if (!Number.isInteger(v) || Math.abs(v) > 1e12) return { error: `${label} must be an amount in cents` };
      return { value: v };
    }
    case 'bool':
      return { value: raw === true || raw === 1 || raw === '1' || raw === 'true' || raw === 'on' ? 1 : 0 };
    case 'date': {
      const v = String(raw).trim();
      if (!DATE_RE.test(v) || isNaN(Date.parse(v))) return { error: `${label} must be a date (YYYY-MM-DD)` };
      return { value: v };
    }
    case 'datetime': {
      const v = String(raw).trim();
      if (!DATETIME_RE.test(v) || isNaN(Date.parse(v))) return { error: `${label} must be a date and time` };
      // Normalise to UTC "YYYY-MM-DD HH:MM:SS"
      const hasZone = /(Z|[+-]\d{2}:?\d{2})$/.test(v);
      const d = new Date(hasZone ? v : v.replace(' ', 'T') + 'Z');
      return { value: d.toISOString().slice(0, 19).replace('T', ' ') };
    }
    default:
      return { error: `${label}: unsupported field type` };
  }
}

/**
 * @param fields   map of name -> spec
 * @param input    untrusted object
 * @param opts.partial  when true (PATCH), only validate supplied keys and skip required checks for absent ones
 */
function validate(fields, input, { partial = false } = {}) {
  const data = {};
  const errors = {};
  const src = input && typeof input === 'object' ? input : {};
  for (const [name, spec] of Object.entries(fields)) {
    if (spec.readonly) continue;
    const present = Object.prototype.hasOwnProperty.call(src, name);
    if (partial && !present) continue;
    let raw = src[name];
    if (!present && spec.default !== undefined) raw = spec.default;
    const { value, error } = coerce(name, spec, raw);
    if (error) {
      errors[name] = error;
      continue;
    }
    if (spec.required && (value === null || value === '')) {
      errors[name] = `${spec.label || name} is required`;
      continue;
    }
    if (present || value !== null) data[name] = value;
  }
  return { data, errors, ok: Object.keys(errors).length === 0 };
}

module.exports = { validate, isEmpty, EMAIL_RE };
