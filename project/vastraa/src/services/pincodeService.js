/**
 * Live Indian PIN Code lookup using the official India Post API.
 * Never fabricates or hardcodes fake PIN results: if the service is offline,
 * times out, or returns non-Success, returns { found: false } so the user
 * can manually enter or adjust City and State.
 */
export async function lookupIndianPincode(pin, { timeoutMs = 5000 } = {}) {
  const cleanPin = String(pin || '').replace(/\D/g, '');
  if (!/^\d{6}$/.test(cleanPin)) {
    return { found: false, reason: 'invalid' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      return { found: false, reason: 'unavailable' };
    }

    const data = await response.json();
    const record = Array.isArray(data) ? data[0] : null;
    if (
      !record ||
      record.Status !== 'Success' ||
      !Array.isArray(record.PostOffice) ||
      record.PostOffice.length === 0
    ) {
      return {
        found: false,
        reason: record?.Status === 'Error' ? 'not_found' : 'unavailable',
      };
    }

    const postOffice = record.PostOffice[0];
    const city = String(postOffice.District || postOffice.Division || postOffice.Block || '').trim();
    const state = String(postOffice.State || '').trim();

    if (!city || !state) {
      return { found: false, reason: 'unavailable' };
    }

    return {
      found: true,
      city,
      state,
      area: String(postOffice.Name || '').trim(),
    };
  } catch {
    return { found: false, reason: 'unavailable' };
  } finally {
    clearTimeout(timer);
  }
}
