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
   content.js  –  Content Script
   Returns page body and hydrates CaseRepo fields from storage.
   ============================================================= */

const STORAGE_KEY = 'lawassist.pendingCaseRepoData';

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_BODY') {
    sendResponse({ bodyText: document.body.innerText });
  }
});

hydrateCaseRepoFromStorage();

function hydrateCaseRepoFromStorage() {
  chrome.storage.local.get(STORAGE_KEY, result => {
    const pending = result && result[STORAGE_KEY];
    if (!pending || !pending.data) return;

    waitForCaseRepoFields(30000, ready => {
      if (!ready) return;
      applyCaseRepoData(pending.data);
      chrome.storage.local.remove(STORAGE_KEY);
    });
  });
}

function waitForCaseRepoFields(timeoutMs, done) {
  const start = Date.now();
  const timer = setInterval(() => {
    if (isCaseRepoReady()) {
      clearInterval(timer);
      done(true);
      return;
    }
    if (Date.now() - start > timeoutMs) {
      clearInterval(timer);
      done(false);
    }
  }, 300);
}

function isCaseRepoReady() {
  return !!document.getElementById('cr-tomtat') &&
    !!document.getElementById('cr-facts-list') &&
    !!document.getElementById('cr-quanhe-list') &&
    !!document.getElementById('cr-dieuLuat-list') &&
    !!document.getElementById('cr-lydokhoi');
}

function applyCaseRepoData(data) {
  clickIfExists('#btn-mode-manual');

  fillText('cr-tomtat', data.tomTat || '');
  fillList('cr-facts', data.facts || []);
  fillList('cr-quanhe', data.quanHe || []);
  fillList('cr-dieuLuat', data.dieuLuat || []);
  fillText('cr-lydokhoi', data.liDoKhoiKien || '');
}

function clickIfExists(selector) {
  const el = document.querySelector(selector);
  if (el) el.click();
}

function fillText(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function fillList(prefix, values) {
  const list = document.getElementById(prefix + '-list');
  if (!list) return;

  const cleanValues = Array.isArray(values)
    ? values.map(v => (typeof v === 'string' ? v.trim() : '')).filter(Boolean)
    : [];

  list.querySelectorAll('.item-row').forEach((row, idx) => {
    if (idx > 0) row.remove();
  });

  const firstInput = list.querySelector('.item-input');
  if (firstInput) {
    firstInput.value = '';
    firstInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  if (!cleanValues.length) return;

  const addBtn = document.querySelector('.btn-add-item[data-target="' + prefix + '"]');
  while (list.querySelectorAll('.item-input').length < cleanValues.length && addBtn) {
    addBtn.click();
  }

  const inputs = list.querySelectorAll('.item-input');
  cleanValues.forEach((text, idx) => {
    if (!inputs[idx]) return;
    inputs[idx].value = text;
    inputs[idx].dispatchEvent(new Event('input', { bubbles: true }));
    inputs[idx].dispatchEvent(new Event('change', { bubbles: true }));
  });
}
