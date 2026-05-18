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

// ========================================
// Batch Job Dashboard — dashboard.js
// ========================================

const BATCH_API = '/v1/batch';
let refreshTimer = null;
let allJobs = [];
let currentPage = 1;
const PAGE_SIZE = 10;


// Status → Bootstrap badge mapping
function statusBadge(status) {
    const map = {
        'COMPLETED':  'bg-success',
        'STARTED':    'bg-primary',
        'STARTING':   'bg-info text-dark',
        'STOPPING':   'bg-warning text-dark',
        'STOPPED':    'bg-secondary',
        'FAILED':     'bg-danger',
        'ABANDONED':  'bg-dark',
        'UNKNOWN':    'bg-light text-dark border'
    };
    const cls = map[status] || 'bg-light text-dark border';
    return `<span class="badge badge-status ${cls}">${status}</span>`;
}


// Format date/time string
function formatTime(dt) {
    if (!dt) return '<span class="text-muted">—</span>';
    try {
        const d = new Date(dt);
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ` +
               `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch {
        return dt;
    }
}


// Render file names as tags
function renderFiles(fileNames) {
    if (!fileNames || fileNames.trim() === '') {
        return '<span class="text-muted small">No files</span>';
    }
    return fileNames.split(',').map(f =>
        `<span class="file-tag" title="${f.trim()}">${f.trim()}</span>`
    ).join('');
}


// Build action buttons based on status
function actionButtons(job) {
    const id = job.executionId;
    const status = job.status;
    let btns = '';

    // Stop button — visible when job is running
    if (['STARTED', 'STARTING'].includes(status)) {
        btns += `<button class="btn btn-outline-warning btn-action me-1" title="Stop"
                    onclick="confirmStop(${id})">
                    <i class="bi bi-stop-fill"></i> Stop
                 </button>`;
    }

    // Restart button — visible when job failed or stopped
    if (['FAILED', 'STOPPED'].includes(status)) {
        btns += `<button class="btn btn-outline-info btn-action me-1" title="Restart"
                    onclick="confirmRestart(${id})">
                    <i class="bi bi-arrow-repeat"></i> Restart
                 </button>`;
    }

    if (!btns) {
        btns = '<span class="text-muted small">—</span>';
    }
    return btns;
}


// File status → Bootstrap badge mapping
function fileStatusBadge(status) {
    const map = {
        'COMPLETED':  'bg-success',
        'PROCESSING': 'bg-primary',
        'PENDING':    'bg-warning text-dark',
        'STOPPED':    'bg-secondary',
        'FAILED':     'bg-danger'
    };
    const cls = map[status] || 'bg-light text-dark border';
    return `<span class="badge ${cls}" style="font-size:0.75rem;">${status}</span>`;
}


// Build detail row (hidden by default)
function buildDetailRow(job, colSpan) {
    return `<tr class="detail-row d-none" id="detail-${job.executionId}">
        <td colspan="${colSpan}">
            <div class="detail-content">
                <div class="row g-3">
                    <div class="col-md-6">
                        <div class="mb-2">
                            <span class="detail-label">ID:</span>
                            <span class="detail-value">${job.executionId}</span>
                        </div>
                        <div class="mb-2">
                            <span class="detail-label">Job Name:</span>
                            <span class="detail-value">${job.jobName}</span>
                        </div>
                        <div class="mb-2">
                            <span class="detail-label">Status:</span>
                            <span class="detail-value">${statusBadge(job.status)}</span>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="mb-2">
                            <span class="detail-label">Created:</span>
                            <span class="detail-value">${formatTime(job.createTime)}</span>
                        </div>
                        <div class="mb-2">
                            <span class="detail-label">Start Time:</span>
                            <span class="detail-value">${formatTime(job.startTime)}</span>
                        </div>
                        <div class="mb-2">
                            <span class="detail-label">End Time:</span>
                            <span class="detail-value">${formatTime(job.endTime)}</span>
                        </div>
                    </div>
                    <div class="col-12">
                        <span class="detail-label">
                            <i class="bi bi-files me-1"></i>Files
                        </span>
                        <div id="files-container-${job.executionId}" class="mt-2">
                            <div class="text-center py-3">
                                <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
                                <span class="text-muted ms-2 small">Loading files...</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </td>
    </tr>`;
}

// Cache to avoid reloading files for already-loaded executions
const loadedFileCache = {};
const FILE_PAGE_SIZE = 10;
const fileCurrentPage = {};   // executionId → current page number

// Load files for a specific job execution (on-demand)
function loadJobFiles(executionId) {
    // If already loaded and not a running job, use cache
    if (loadedFileCache[executionId]) {
        renderJobFiles(executionId, loadedFileCache[executionId]);
        return;
    }

    const $container = $(`#files-container-${executionId}`);
    // Show loading spinner
    $container.html(`
        <div class="text-center py-3">
            <div class="spinner-border spinner-border-sm text-primary" role="status"></div>
            <span class="text-muted ms-2 small">Loading files...</span>
        </div>
    `);

    $.ajax({
        url: `${BATCH_API}/jobs/${executionId}/files`,
        type: 'GET',
        dataType: 'json',
        timeout: 15000,
        success: function (files) {
            // Find current job status to decide caching
            const job = allJobs.find(j => j.executionId === executionId);
            const isRunning = job && ['STARTED', 'STARTING'].includes(job.status);
            // Only cache if job is not running (running jobs may update)
            if (!isRunning) {
                loadedFileCache[executionId] = files;
            }
            // Reset to page 1 on fresh load
            fileCurrentPage[executionId] = 1;
            renderJobFiles(executionId, files);
        },
        error: function (xhr, status, error) {
            $container.html(`
                <div class="alert alert-danger py-2 mb-0 small">
                    <i class="bi bi-exclamation-triangle me-1"></i>
                    Failed to load files.
                    <a href="#" class="ms-2" onclick="loadJobFiles(${executionId}); return false;">Retry</a>
                </div>
            `);
            console.error('Load job files error:', error);
        }
    });
}

// Render file list in the detail row (with pagination)
function renderJobFiles(executionId, files) {
    const $container = $(`#files-container-${executionId}`);

    if (!files || files.length === 0) {
        $container.html(`
            <div class="text-muted small py-2">
                <i class="bi bi-inbox me-1"></i>No files associated with this job.
            </div>
        `);
        return;
    }

    // --- Summary bar (always shows totals across all files) ---
    const total = files.length;
    const completed = files.filter(f => f.status === 'COMPLETED').length;
    const processing = files.filter(f => f.status === 'PROCESSING').length;
    const pending = files.filter(f => f.status === 'PENDING').length;
    const failed = files.filter(f => f.status === 'FAILED').length;
    const stopped = files.filter(f => f.status === 'STOPPED').length;

    let summary = `<div class="d-flex flex-wrap gap-3 mb-2 small text-muted">
        <span><strong>${total}</strong> file(s) total</span>`;
    if (completed > 0) summary += `<span class="text-success"><i class="bi bi-check-circle-fill me-1"></i>${completed} completed</span>`;
    if (processing > 0) summary += `<span class="text-primary"><i class="bi bi-arrow-repeat me-1"></i>${processing} processing</span>`;
    if (pending > 0) summary += `<span class="text-warning"><i class="bi bi-clock me-1"></i>${pending} pending</span>`;
    if (failed > 0) summary += `<span class="text-danger"><i class="bi bi-x-circle-fill me-1"></i>${failed} failed</span>`;
    if (stopped > 0) summary += `<span class="text-secondary"><i class="bi bi-stop-circle me-1"></i>${stopped} stopped</span>`;
    summary += `</div>`;

    // --- Pagination calculation ---
    const curPage = fileCurrentPage[executionId] || 1;
    const totalPages = Math.ceil(total / FILE_PAGE_SIZE);
    const startIdx = (curPage - 1) * FILE_PAGE_SIZE;
    const endIdx = Math.min(startIdx + FILE_PAGE_SIZE, total);
    const pageFiles = files.slice(startIdx, endIdx);

    // --- Table ---
    let html = `<div class="table-responsive">
        <table class="table table-sm table-bordered mb-0" style="font-size:0.82rem;">
            <thead class="table-light">
                <tr>
                    <th style="width:40px;">#</th>
                    <th>File Name</th>
                    <th style="width:110px;">Status</th>
                    <th>Message</th>
                    <th style="width:140px;">Last Updated</th>
                </tr>
            </thead>
            <tbody>`;

    pageFiles.forEach((file, idx) => {
        const globalIdx = startIdx + idx + 1;
        const message = file.message
            ? `<span title="${escapeHtml(file.message)}">${escapeHtml(truncate(file.message, 120))}</span>`
            : '<span class="text-muted"><i>—</i></span>';

        html += `<tr>
            <td class="text-muted">${globalIdx}</td>
            <td>
                <i class="bi bi-file-earmark-text me-1 text-secondary"></i>
                <span title="${escapeHtml(file.filename)}">${escapeHtml(file.filename)}</span>
            </td>
            <td class="text-center">${fileStatusBadge(file.status)}</td>
            <td>${message}</td>
            <td class="time-cell">${formatTime(file.lastUpdated)}</td>
        </tr>`;
    });

    html += `</tbody></table></div>`;

    // --- File pagination controls ---
    let paginationHtml = '';
    if (totalPages > 1) {
        paginationHtml = `<div class="d-flex justify-content-between align-items-center mt-2" id="file-pagination-${executionId}">
            <span class="small text-muted">
                Showing <strong>${startIdx + 1}</strong>–<strong>${endIdx}</strong> of <strong>${total}</strong> files
            </span>
            <nav><ul class="pagination pagination-sm mb-0">`;

        // Previous
        paginationHtml += `<li class="page-item ${curPage === 1 ? 'disabled' : ''}">
            <a class="page-link file-page-link" href="#" data-exec="${executionId}" data-page="${curPage - 1}">
                <i class="bi bi-chevron-left"></i>
            </a>
        </li>`;

        // Page numbers
        const pageNums = buildFilePageNumbers(curPage, totalPages);
        pageNums.forEach(p => {
            if (p === '...') {
                paginationHtml += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
            } else {
                paginationHtml += `<li class="page-item ${p === curPage ? 'active' : ''}">
                    <a class="page-link file-page-link" href="#" data-exec="${executionId}" data-page="${p}">${p}</a>
                </li>`;
            }
        });

        // Next
        paginationHtml += `<li class="page-item ${curPage === totalPages ? 'disabled' : ''}">
            <a class="page-link file-page-link" href="#" data-exec="${executionId}" data-page="${curPage + 1}">
                <i class="bi bi-chevron-right"></i>
            </a>
        </li>`;

        paginationHtml += `</ul></nav></div>`;
    }

    $container.html(summary + html + paginationHtml);

    // Bind file page click events
    $container.find('.file-page-link').off('click').on('click', function (e) {
        e.preventDefault();
        const execId = $(this).data('exec');
        const page = parseInt($(this).data('page'));
        const maxPage = Math.ceil((loadedFileCache[execId] || []).length / FILE_PAGE_SIZE);
        if (page >= 1 && page <= maxPage && page !== (fileCurrentPage[execId] || 1)) {
            fileCurrentPage[execId] = page;
            renderJobFiles(execId, loadedFileCache[execId] || files);
        }
    });
}

// Build page numbers with ellipsis for file pagination
function buildFilePageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = [1];
    if (current > 3) pages.push('...');
    const rangeStart = Math.max(2, current - 1);
    const rangeEnd = Math.min(total - 1, current + 1);
    for (let i = rangeStart; i <= rangeEnd; i++) pages.push(i);
    if (current < total - 2) pages.push('...');
    pages.push(total);
    return pages;
}

// Utility: escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

// Utility: truncate text
function truncate(text, maxLen) {
    if (!text) return '';
    return text.length > maxLen ? text.substring(0, maxLen) + '…' : text;
}

// Load all job executions
function loadJobs() {
    $.ajax({
        url: `${BATCH_API}/jobs`,
        type: 'GET',
        dataType: 'json',
        timeout: 15000,
        success: function (data) {
            $('#loadingState').addClass('d-none');

            if (!data || data.length === 0) {
                allJobs = [];
                $('#jobsBody').empty();
                $('#emptyState').removeClass('d-none');
                $('#paginationContainer').addClass('d-none');
                updateStats([]);
                return;
            }

            $('#emptyState').addClass('d-none');
            allJobs = data;

            // Reset to page 1 if current page exceeds total pages
            const totalPages = Math.ceil(allJobs.length / PAGE_SIZE);
            if (currentPage > totalPages) currentPage = totalPages;
            if (currentPage < 1) currentPage = 1;

            renderPage();
            updateStats(data);
            showToast(`Jobs have been loaded successfully!`, 'success');
        },
        error: function (xhr, status, error) {
            $('#loadingState').addClass('d-none');
            $('#emptyState').removeClass('d-none')
                .find('p').text('Failed to load job executions');
            $('#paginationContainer').addClass('d-none');
            console.error('Load jobs error:', error);
        }
    });
}

// Render current page of jobs
function renderPage() {
    const $body = $('#jobsBody');
    $body.empty();

    const totalPages = Math.ceil(allJobs.length / PAGE_SIZE);
    const start = (currentPage - 1) * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, allJobs.length);
    const pageJobs = allJobs.slice(start, end);
    const colSpan = 9;

    pageJobs.forEach(job => {
        const row = `<tr>
            <td>
                <button class="btn btn-sm btn-link p-0 text-secondary toggle-detail"
                        data-id="${job.executionId}" title="Show details">
                    <i class="bi bi-chevron-right"></i>
                </button>
            </td>
            <td><strong>${job.executionId}</strong></td>
            <td>${job.jobName}</td>
            <td>${statusBadge(job.status)}</td>
            <td>${renderFiles(job.fileNames)}</td>
            <td class="time-cell">${formatTime(job.createTime)}</td>
            <td class="time-cell">${formatTime(job.startTime)}</td>
            <td class="time-cell">${formatTime(job.endTime)}</td>
            <td class="text-center">${actionButtons(job)}</td>
        </tr>`;
        $body.append(row);
        $body.append(buildDetailRow(job, colSpan));
    });

    // Attach toggle events
    $('.toggle-detail').off('click').on('click', function () {
        const id = $(this).data('id');
        const $detail = $(`#detail-${id}`);
        const $icon = $(this).find('i');
        const isOpening = $detail.hasClass('d-none');
        $detail.toggleClass('d-none');
        $icon.toggleClass('bi-chevron-right bi-chevron-down');

        // Load files on-demand when opening
        if (isOpening) {
            // For running jobs, always re-fetch; otherwise use cache
            const job = allJobs.find(j => j.executionId === id);
            const isRunning = job && ['STARTED', 'STARTING'].includes(job.status);
            if (isRunning) {
                delete loadedFileCache[id];
            }
            loadJobFiles(id);
        }
    });

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    const $container = $('#paginationContainer');
    const totalItems = allJobs.length;

    if (totalItems === 0) {
        $container.addClass('d-none');
        return;
    }

    $container.removeClass('d-none');

    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, totalItems);

    let html = `<div class="d-flex justify-content-between align-items-center flex-wrap gap-2">`;

    // Info text
    html += `<div class="pagination-info text-muted small">
                Showing <strong>${start}</strong>–<strong>${end}</strong> of <strong>${totalItems}</strong> jobs
             </div>`;

    // Only show page navigation when there are multiple pages
    if (totalPages > 1) {
        html += `<div class="d-flex align-items-center gap-3">`;

        // Pagination nav
        html += `<nav aria-label="Jobs table pagination"><ul class="pagination pagination-sm mb-0">`;

        // Previous button
        html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" data-page="${currentPage - 1}" aria-label="Previous">
                        <i class="bi bi-chevron-left"></i>
                    </a>
                 </li>`;

        // Page numbers with ellipsis
        const pages = buildPageNumbers(currentPage, totalPages);
        pages.forEach(p => {
            if (p === '...') {
                html += `<li class="page-item disabled"><span class="page-link">…</span></li>`;
            } else {
                html += `<li class="page-item ${p === currentPage ? 'active' : ''}">
                            <a class="page-link" href="#" data-page="${p}">${p}</a>
                         </li>`;
            }
        });

        // Next button
        html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" data-page="${currentPage + 1}" aria-label="Next">
                        <i class="bi bi-chevron-right"></i>
                    </a>
                 </li>`;

        html += `</ul></nav>`;
        html += `</div>`;
    }

    html += `</div>`;

    $container.html(html);

    // Bind page click events
    $container.find('.page-link').off('click').on('click', function (e) {
        e.preventDefault();
        const page = parseInt($(this).data('page'));
        if (page && page >= 1 && page <= totalPages && page !== currentPage) {
            currentPage = page;
            renderPage();
        }
    });
}

function buildPageNumbers(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = [];
    pages.push(1);

    if (current > 3) {
        pages.push('...');
    }

    const rangeStart = Math.max(2, current - 1);
    const rangeEnd = Math.min(total - 1, current + 1);

    for (let i = rangeStart; i <= rangeEnd; i++) {
        pages.push(i);
    }

    if (current < total - 2) {
        pages.push('...');
    }

    pages.push(total);

    return pages;
}

function updateStats(jobs) {
    const total     = jobs.length;
    const completed = jobs.filter(j => j.status === 'COMPLETED').length;
    const running   = jobs.filter(j => ['STARTED', 'STARTING'].includes(j.status)).length;
    const failed    = jobs.filter(j => j.status === 'FAILED').length;

    $('#statTotal').text(total);
    $('#statCompleted').text(completed);
    $('#statRunning').text(running);
    $('#statFailed').text(failed);
}

// Submit new job
function submitJob() {
    const selected = $('#jobSelection').val();
    if (!selected) {
        showToast('Please select a job to run.', 'warning');
        return;
    }

    const jobMap = {
        scanPdfFile: { url: `${BATCH_API}/start-scan`, name: 'Scan PDF File' },
        embeddingJob: { url: `${BATCH_API}/start`, name: 'Embedding Job' }
    };

    const job = jobMap[selected];
    if (!job) {
        showToast('Unknown job type selected.', 'danger');
        return;
    }

    const $btn = $('#btnSubmitJob');
    $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-1"></span> Submitting...');

    const ajaxOptions = {
        url: job.url,
        type: 'POST',
        contentType: 'application/json',
        timeout: 30000,
        success: function (data) {
            showToast(`${job.name} submitted successfully! Status: ${data.Status}`, 'success');
            bootstrap.Modal.getInstance(document.getElementById('submitJobModal')).hide();
            $('#jobSelection').val('');
            loadJobs();
        },
        error: function (xhr, status, error) {
            const msg = xhr.responseJSON ? (xhr.responseJSON.error || JSON.stringify(xhr.responseJSON)) : error;
            showToast('Failed to submit job: ' + msg, 'danger');
        },
        complete: function () {
            $btn.prop('disabled', false).html('<i class="bi bi-send me-1"></i>Submit Job');
        }
    };

    // Embedding Job requires a body; Scan PDF does not
    if (selected === 'embeddingJob') {
        const executionId = $('#executionId').val().trim();
        if (!executionId) {
            showToast('Execution ID is required for Embedding Job.', 'warning');
            $btn.prop('disabled', false).html('<i class="bi bi-send me-1"></i>Submit Job');
            return;
        }
        ajaxOptions.data = JSON.stringify({executionId:executionId});
    }

    $.ajax(ajaxOptions);
}

// Stop job — confirmation
function confirmStop(executionId) {
    $('#stopExecId').text(executionId);
    const modal = new bootstrap.Modal(document.getElementById('confirmStopModal'));
    modal.show();

    $('#btnConfirmStop').off('click').on('click', function () {
        modal.hide();
        stopJob(executionId);
    });
}

function stopJob(executionId) {
    $.ajax({
        url: `${BATCH_API}/stop`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ executionId: executionId }),
        timeout: 15000,
        success: function (data) {
            showToast(`Stop signal sent for execution #${executionId}`, 'warning');
            loadJobs();
        },
        error: function (xhr) {
            const msg = xhr.responseJSON ? (xhr.responseJSON.error || JSON.stringify(xhr.responseJSON)) : 'Unknown error';
            showToast('Failed to stop job: ' + msg, 'danger');
        }
    });
}

// Restart job — confirmation
function confirmRestart(executionId) {
    $('#restartExecId').text(executionId);
    const modal = new bootstrap.Modal(document.getElementById('confirmRestartModal'));
    modal.show();

    $('#btnConfirmRestart').off('click').on('click', function () {
        modal.hide();
        restartJob(executionId);
    });
}

function restartJob(executionId) {
    $.ajax({
        url: `${BATCH_API}/restart`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ executionId: executionId }),
        timeout: 30000,
        success: function (data) {
            showToast(`Job #${executionId} restarted successfully! New status: ${data.status}`, 'info');
            loadJobs();
        },
        error: function (xhr) {
            const msg = xhr.responseJSON ? (xhr.responseJSON.error || JSON.stringify(xhr.responseJSON)) : 'Unknown error';
            showToast('Failed to restart job: ' + msg, 'danger');
        }
    });
}

// Toast notification
function showToast(message, type) {
    const colorMap = {
        success: 'text-bg-success',
        danger:  'text-bg-danger',
        warning: 'text-bg-warning',
        info:    'text-bg-info'
    };
    const $toast = $('#toastNotification');
    $toast.removeClass('text-bg-success text-bg-danger text-bg-warning text-bg-info')
          .addClass(colorMap[type] || 'text-bg-secondary');
    $('#toastBody').text(message);
    const toast = new bootstrap.Toast($toast[0], { delay: 4000 });
    toast.show();
}

// ----------------------------------------
// Auto-refresh
// ----------------------------------------
function setupAutoRefresh() {
    const enabled = $('#autoRefreshToggle').is(':checked');
    const interval = parseInt($('#refreshInterval').val());

    if (refreshTimer) {
        clearInterval(refreshTimer);
        refreshTimer = null;
    }

    if (enabled) {
        refreshTimer = setInterval(loadJobs, interval);
    }
}

$(document).ready(function () {
    loadJobs();
    setupAutoRefresh();

    $('#autoRefreshToggle').on('change', setupAutoRefresh);
    $('#refreshInterval').on('change', setupAutoRefresh);

    // Quick-add placeholder (no server-side file listing yet)

    // Show/hide Execution ID field based on job selection
    $('#jobSelection').on('change', function () {
        if ($(this).val() === 'embeddingJob') {
            $('#executionIdGroup').removeClass('d-none');
        } else {
            $('#executionIdGroup').addClass('d-none');
            $('#executionId').val('');
        }
    });
});

