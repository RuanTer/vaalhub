/**
 * Sends visitor forms to the private Google Sheet through Google Apps Script.
 * Free, and nothing a visitor sends is ever shown publicly.
 * Files are sent as base64 and saved in a private Google Drive folder.
 */
import { firstPhone } from './phone';
import { API_ENDPOINTS } from '../config/api';

const MAX_FILE_BYTES = 3 * 1024 * 1024;

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Adds up to 10 files (max 3 MB each) to a form, the way the script reads them. */
export async function addFiles(params, files) {
  const usable = files.filter(Boolean).slice(0, 10);
  for (let i = 0; i < usable.length; i++) {
    const f = usable[i];
    if (f.size > MAX_FILE_BYTES) throw new Error(`"${f.name}" is larger than 3 MB.`);
    params.append(`file_${i}`, await fileToBase64(f));
    params.append(`file_${i}_name`, f.name);
    params.append(`file_${i}_type`, f.type);
  }
}

/**
 * @param {string} type  one of: business_submission, claim_request, listing_update, contact, advertising
 * @param {object} fields  plain text fields
 * @param {File[]} files   optional images or PDFs (max 3 MB each, up to 10)
 * @returns {Promise<{success:boolean,message?:string}>}
 */
export async function submitForm(type, fields = {}, files = []) {
  // The private review preview never sends anything
  if (import.meta.env.VITE_PREVIEW) return { success: true };
  const params = new URLSearchParams();
  params.append('type', type);
  params.append('timestamp', new Date().toISOString());
  // "082 111 2222" with spaces: Google Sheets then keeps it as text and does not drop the 0
  Object.entries(fields).forEach(([k, v]) => params.append(k, v == null ? '' : /phone/.test(k) ? firstPhone(v) || String(v) : String(v)));

  await addFiles(params, files);

  const res = await fetch(API_ENDPOINTS.FORMS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
    redirect: 'follow',
  });
  try {
    return JSON.parse(await res.text());
  } catch {
    return { success: res.ok };
  }
}
