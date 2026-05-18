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
   popup.js  –  Popup script
   Drives the extract feature: reads page body, sends to backend.
   ============================================================= */

(async function () {
  'use strict';

  const extractBtn  = document.getElementById('extract-btn');
  const resultsEl   = document.getElementById('results');
  const resultsCard = document.getElementById('results-card');

  // ── Extract button ──────────────────────────────────────────
  extractBtn.addEventListener('click', () => runExtract());


  // ── Core extract flow ───────────────────────────────────────
  async function runExtract() {
    extractBtn.disabled = true;
    setLoading(true, 'Đang trích xuất trang…');

    try {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) throw new Error('Không tìm thấy tab hiện tại.');
      ensureExtractableTab(tab.url);

      // Ask content.js to return the page body text
      const bodyRes = await getBodyWithAutoInject(tab.id);

      if (!bodyRes?.bodyText) throw new Error('Không thể đọc nội dung trang.');

      // Send to backend for LLM extraction
      chrome.runtime.sendMessage(
        { type: 'EXTRACT', payload: { bodyText: bodyRes.bodyText, url: tab.url } },
        response => {
          extractBtn.disabled = false;
          setLoading(false);

          if (chrome.runtime.lastError || !response?.ok) {
            showError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại.');
            return;
          }

          var redirectUrl = response?.data?.redirectUrl;
          if (!redirectUrl) {
            showError('Máy chủ chưa trả về URL điều hướng.');
            return;
          }

          showSuccess('Đã lưu dữ liệu vào bộ nhớ extension. Đang chuyển trang...');
          openRedirectInNewTab(redirectUrl);
        }
      );
    } catch (err) {
      extractBtn.disabled = false;
      showError(err.message);
    }
  }

  function ensureExtractableTab(url) {
    if (!url) return;
    if (/^(chrome|chrome-extension|edge|about|moz-extension):/i.test(url)) {
      throw new Error('Trang hiện tại không cho phép extension đọc nội dung. Hãy mở một trang web thông thường (http/https) rồi thử lại.');
    }
    if (/^https:\/\/chrome\.google\.com\/webstore\//i.test(url)) {
      throw new Error('Chrome Web Store không cho phép content script. Hãy chuyển sang tab khác rồi thử lại.');
    }
  }

  async function getBodyWithAutoInject(tabId) {
    try {
      return await sendGetBody(tabId);
    } catch (err) {
      // If content script is missing (common after extension reload), inject and retry once.
      if (!/Receiving end does not exist/i.test(String(err?.message || ''))) {
        throw err;
      }

      await chrome.scripting.insertCSS({
        target: { tabId: tabId },
        files: ['content.css']
      });

      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      });

      return sendGetBody(tabId);
    }
  }

  function sendGetBody(tabId) {
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tabId, { type: 'GET_BODY' }, response => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve(response);
      });
    });
  }

  function showResultsCard() {
    if (resultsCard) resultsCard.style.display = 'block';
  }

  function setLoading(on, msg) {
    showResultsCard();
    if (!resultsEl) return;
    resultsEl.innerHTML = on
      ? `<p class="status-msg"><span class="spinner"></span>${sanitize(msg || 'Đang xử lý…')}</p>`
      : '';
  }

  function showSuccess(msg) {
    showResultsCard();
    if (!resultsEl) return;
    resultsEl.innerHTML = `<p class="status-msg"><span class="status-icon">✅</span>${sanitize(msg)}</p>`;
  }

  function showError(msg) {
    showResultsCard();
    if (!resultsEl) return;
    resultsEl.innerHTML = `<p class="status-msg error"><span class="status-icon">⚠️</span>${sanitize(msg)}</p>`;
  }

  function openRedirectInNewTab(url) {
    chrome.tabs.create({ url: url, active: true }, () => {
      if (chrome.runtime.lastError) {
        showError('Không thể mở tab mới. Vui lòng thử lại.');
        return;
      }
      window.close();
    });
  }

  // Basic XSS prevention — never insert user/API text as raw HTML
  function sanitize(str) {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }
})();
