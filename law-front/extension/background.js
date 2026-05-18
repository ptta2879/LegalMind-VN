/*
 * Copyright 2026 Pham Thai Thien An
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/* =============================================================
   background.js  –  Service Worker (Manifest V3)
   Handles: message routing, extract API helper
   ============================================================= */

const API_BASE = 'https://your-legal-site.example.com';
const STORAGE_KEY = 'lawassist.pendingCaseRepoData';

// ── Message router ────────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'EXTRACT') {
    processExtract(message.payload)
      .then(result => sendResponse({ ok: true, data: result }))
      .catch(err  => sendResponse({ ok: false, error: err.message }));
    return true; // keep channel open for async response
  }

  sendResponse({ ok: false, error: 'Unknown message type' });
});

async function processExtract(payload) {
  const bodyText = payload?.bodyText || '';
  const sourceUrl = payload?.url || '';
  const apiData = await fetchExtract(bodyText, sourceUrl);

  const normalized = normalizeForCaseRepo(apiData, sourceUrl);
  await chrome.storage.local.set({ [STORAGE_KEY]: normalized.storageData });

  return {
    redirectUrl: normalized.redirectUrl,
    storedKey: STORAGE_KEY,
    storedAt: normalized.storageData.storedAt,
  };
}

function normalizeForCaseRepo(apiData, sourceUrl) {
  var redirectUrl = pickString(apiData?.targetUrl);

  var extracted = apiData?.extract || apiData?.data || apiData;
  if (typeof apiData?.result === 'object' && apiData.result) {
    extracted = apiData.result;
  }
  if (typeof apiData?.result === 'string') {
    var parsed = tryParseJson(apiData.result);
    if (parsed) extracted = parsed;
  }

  var storageData = {
    storedAt: new Date().toISOString(),
    sourceUrl: sourceUrl,
    redirectUrl: redirectUrl,
    data: {
      tomTat: pickString(extracted?.summary),
      facts: pickArray(extracted?.facts),
      quanHe: pickArray(extracted?.legalRelations),
      dieuLuat: pickArray(extracted?.articles),
      liDoKhoiKien: pickString(extracted?.causeOfAction)
    }
  };

  return { redirectUrl: redirectUrl, storageData: storageData };
}

function pickString(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function pickArray(v) {
  if (!Array.isArray(v)) return null;
  return v
    .map(function (x) { return (typeof x === 'string' ? x.trim() : ''); })
    .filter(Boolean);
}

function tryParseJson(str) {
  try {
    return JSON.parse(str);
  } catch (_e) {
    return null;
  }
}

// ── API helper ────────────────────────────────────────────────
async function fetchExtract(bodyText, url) {
  const endpoint = `${API_BASE}/app/v1/legal/extract`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: bodyText, url: url }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
