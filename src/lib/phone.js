/**
 * South African phone numbers, always shown as "082 111 2222".
 * Google Sheets drops the 0 in front (821112222), and some listings use +27, so both are put right here.
 */
export function saDigits(part) {
  let d = String(part || '').replace(/\D/g, '').replace(/^00/, '');
  if (/^27\d{9}$/.test(d)) d = `0${d.slice(2)}`;
  else if (/^270\d{9}$/.test(d)) d = d.slice(2);
  else if (/^[1-9]\d{8}$/.test(d)) d = `0${d}`;
  return /^0[1-9]\d{8}$/.test(d) ? d : '';
}
const parts = (phone) => String(phone || '').split(/[/,;]/).map((p) => p.trim()).filter(Boolean);
export const formatDigits = (d) => `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
/** The first usable number as 0821112222, or ''. */
export function phoneDigits(phone) {
  return parts(phone).map(saDigits).find(Boolean) || '';
}
/** For showing: "082 111 2222". Anything that is not a full South African number stays as written. */
export function firstPhone(phone) {
  const d = phoneDigits(phone);
  return d ? formatDigits(d) : parts(phone)[0] || '';
}
