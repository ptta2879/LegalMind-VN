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

// Base API URL
const API_BASE = 'http://localhost:8080/api/chroma';

// Tab switching function
function switchTab(tabName) {
    // Hide all tabs
    $('.tab-content').removeClass('active');
    $('.tab-button').removeClass('active');

    // Show selected tab
    $('#' + tabName + '-tab').addClass('active');
    $(`[onclick="switchTab('${tabName}')"]`).addClass('active');
}

// Test Health Check
function testHealth() {
    const $status = $('#healthStatus');
    const $response = $('#healthResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    $.ajax({
        url: `${API_BASE}/health`,
        type: 'GET',
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            const isHealthy = data.success;
            const statusClass = isHealthy ? 'status-success' : 'status-error';
            const statusText = isHealthy ? 'HEALTHY' : 'UNHEALTHY';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));

            switchTab('health');
        },
        error: function(xhr, status, error) {
            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${error}</small>
            `);
            $response.text(`Error: ${error}\nStatus: ${status}`);
            switchTab('health');
        }
    });
}

// Test Insert
function testInsert() {
    const collectionName = $('#insertCollectionName').val().trim();
    const textsInput = $('#insertTexts').val().trim();
    const embeddingsInput = $('#insertEmbeddings').val().trim();
    const idsInput = $('#insertIds').val().trim();

    // Validation
    if (!collectionName) {
        alert('Collection name is required');
        return;
    }

    if (!textsInput) {
        alert('Texts are required');
        return;
    }

    if (!embeddingsInput) {
        alert('Embeddings are required');
        return;
    }

    let texts, embeddings, ids = null;
    try {
        texts = JSON.parse(textsInput);
        if (!Array.isArray(texts)) {
            throw new Error('Texts must be a JSON array');
        }
    } catch (e) {
        alert('Invalid texts format: ' + e.message);
        return;
    }

    try {
        embeddings = JSON.parse(embeddingsInput);
        if (!Array.isArray(embeddings)) {
            throw new Error('Embeddings must be a JSON array');
        }

        // Validate embeddings structure
        for (let i = 0; i < embeddings.length; i++) {
            if (!Array.isArray(embeddings[i])) {
                throw new Error(`Embedding at index ${i} must be an array`);
            }
            if (embeddings[i].length === 0) {
                throw new Error(`Embedding at index ${i} cannot be empty`);
            }
        }

        // Check if embeddings count matches texts count
        if (embeddings.length !== texts.length) {
            throw new Error(`Number of embeddings (${embeddings.length}) must match number of texts (${texts.length})`);
        }
    } catch (e) {
        alert('Invalid embeddings format: ' + e.message);
        return;
    }

    if (idsInput) {
        try {
            ids = JSON.parse(idsInput);
            if (!Array.isArray(ids)) {
                throw new Error('IDs must be a JSON array');
            }
        } catch (e) {
            alert('Invalid IDs format: ' + e.message);
            return;
        }
    }

    const $status = $('#insertStatus');
    const $response = $('#insertResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    const payload = {
        collectionName: collectionName,
        texts: texts,
        embeddings: embeddings
    };

    if (ids) {
        payload.ids = ids;
    }

    $.ajax({
        url: `${API_BASE}/insert`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        dataType: 'json',
        timeout: 30000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));

            switchTab('insert');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('insert');
        }
    });
}

// Test Search
function testSearch() {
    const collectionName = $('#searchCollectionName').val().trim();
    const queryText = $('#searchQueryText').val().trim();
    const nResults = $('#searchNResults').val() || '5';

    // Validation
    if (!collectionName) {
        alert('Collection name is required');
        return;
    }

    if (!queryText) {
        alert('Query text is required');
        return;
    }

    const $status = $('#searchStatus');
    const $response = $('#searchResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    const payload = {
        collectionName: collectionName,
        queryText: queryText,
        nResults: parseInt(nResults)
    };

    $.ajax({
        url: `${API_BASE}/search`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        dataType: 'json',
        timeout: 30000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));

            switchTab('search');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('search');
        }
    });
}

// Clear Insert Form
function clearInsert() {
    $('#insertCollectionName').val('my_documents');
    $('#insertTexts').val('["Đây là tài liệu thứ nhất về Python", "Đây là tài liệu thứ hai về Java", "Đây là tài liệu thứ ba về JavaScript"]');
    $('#insertEmbeddings').val('[[0.1, 0.2, 0.3, 0.4, 0.5], [0.6, 0.7, 0.8, 0.9, 1.0], [1.1, 1.2, 1.3, 1.4, 1.5]]');
    $('#insertIds').val('["doc1", "doc2", "doc3"]');
}

// Clear Search Form
function clearSearch() {
    $('#searchCollectionName').val('my_documents');
    $('#searchQueryText').val('');
    $('#searchNResults').val('5');
}

// Generate Sample Embeddings
function generateSampleEmbeddings() {
    const textsInput = $('#insertTexts').val().trim();

    if (!textsInput) {
        alert('Please enter texts first to generate corresponding embeddings');
        return;
    }

    let texts;
    try {
        texts = JSON.parse(textsInput);
        if (!Array.isArray(texts)) {
            throw new Error('Texts must be a JSON array');
        }
    } catch (e) {
        alert('Invalid texts format: ' + e.message);
        return;
    }

    // Generate random embeddings (384 dimensions as default for ChromaDB)
    const embeddingDim = 5; // Simplified for demo, use 5 dimensions
    const embeddings = [];

    for (let i = 0; i < texts.length; i++) {
        const embedding = [];
        for (let j = 0; j < embeddingDim; j++) {
            // Generate random values between -1 and 1, rounded to 3 decimal places
            const value = Math.round((Math.random() * 2 - 1) * 1000) / 1000;
            embedding.push(value);
        }
        embeddings.push(embedding);
    }

    $('#insertEmbeddings').val(JSON.stringify(embeddings, null, 2));
}

// Generate Sample Embeddings for Context
function generateSampleEmbeddingsContext() {
    const textsInput = $('#insertContextTexts').val().trim();

    if (!textsInput) {
        alert('Please enter texts first to generate corresponding embeddings');
        return;
    }

    let texts;
    try {
        texts = JSON.parse(textsInput);
        if (!Array.isArray(texts)) {
            throw new Error('Texts must be a JSON array');
        }
    } catch (e) {
        alert('Invalid texts format: ' + e.message);
        return;
    }

    // Generate random embeddings (5 dimensions for demo)
    const embeddingDim = 5;
    const embeddings = [];

    for (let i = 0; i < texts.length; i++) {
        const embedding = [];
        for (let j = 0; j < embeddingDim; j++) {
            // Generate random values between -1 and 1, rounded to 3 decimal places
            const value = Math.round((Math.random() * 2 - 1) * 1000) / 1000;
            embedding.push(value);
        }
        embeddings.push(embedding);
    }

    $('#insertContextEmbeddings').val(JSON.stringify(embeddings, null, 2));
}

// Test Identity
function testIdentity() {
    const $status = $('#identityStatus');
    const $response = $('#identityResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    $.ajax({
        url: `${API_BASE}/identity`,
        type: 'GET',
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
            switchTab('identity');
        },
        error: function(xhr, status, error) {
            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${error}</small>
            `);
            $response.text(`Error: ${error}\nStatus: ${status}`);
            switchTab('identity');
        }
    });
}

// Test Create Tenant
function testCreateTenant() {
    const tenantName = $('#createTenantName').val().trim();

    if (!tenantName) {
        alert('Tenant name is required');
        return;
    }

    const $status = $('#tenantStatus');
    const $response = $('#tenantResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    $.ajax({
        url: `${API_BASE}/tenants`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({name: tenantName}),
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
            switchTab('tenant');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('tenant');
        }
    });
}

// Test Create Database
function testCreateDatabase() {
    const tenantName = $('#dbTenantName').val().trim();
    const databaseName = $('#createDatabaseName').val().trim();

    if (!tenantName || !databaseName) {
        alert('Tenant and database names are required');
        return;
    }

    const $status = $('#databaseStatus');
    const $response = $('#databaseResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    $.ajax({
        url: `${API_BASE}/tenants/${tenantName}/databases`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({name: databaseName}),
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
            switchTab('database');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('database');
        }
    });
}

// Test Create Collection
function testCreateCollection() {
    const tenantName = $('#collTenantName').val().trim();
    const databaseName = $('#collDatabaseName').val().trim();
    const collectionName = $('#createCollectionName').val().trim();

    if (!tenantName || !databaseName || !collectionName) {
        alert('Tenant, database, and collection names are required');
        return;
    }

    const $status = $('#collectionStatus');
    const $response = $('#collectionResponse');

    $status.html('<div class="loading"></div> Testing...');
    $response.html('Testing...');

    $.ajax({
        url: `${API_BASE}/tenants/${tenantName}/databases/${databaseName}/collections`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({name: collectionName}),
        dataType: 'json',
        timeout: 10000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
            switchTab('collection');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('collection');
        }
    });
}

// Toggle embeddings input visibility
function toggleEmbeddingsInput() {
    const autoCompute = document.getElementById('insertContextAutoEmbeddings').checked;
    const embeddingsGroup = document.getElementById('insertContextEmbeddingsGroup');
    embeddingsGroup.style.display = autoCompute ? 'none' : 'block';
}

// Test Insert with Context
function testInsertWithContext() {
    const tenant = $('#insertContextTenant').val().trim();
    const database = $('#insertContextDatabase').val().trim();
    const collection = $('#insertContextCollection').val().trim();
    const textsInput = $('#insertContextTexts').val().trim();
    const autoCompute = document.getElementById('insertContextAutoEmbeddings').checked;
    const embeddingsInput = autoCompute ? '' : $('#insertContextEmbeddings').val().trim();
    const idsInput = $('#insertContextIds').val().trim();

    // Validation
    if (!tenant || !database || !collection) {
        alert('Tenant, database, and collection are required');
        return;
    }

    if (!textsInput) {
        alert('Texts are required');
        return;
    }

    let texts, embeddings = null, ids = null;
    try {
        texts = JSON.parse(textsInput);
        if (!Array.isArray(texts)) {
            throw new Error('Texts must be a JSON array');
        }
    } catch (e) {
        alert('Invalid texts format: ' + e.message);
        return;
    }

    // Chỉ validate embeddings nếu không auto-compute
    if (!autoCompute && embeddingsInput) {
        try {
            embeddings = JSON.parse(embeddingsInput);
            if (!Array.isArray(embeddings)) {
                throw new Error('Embeddings must be a JSON array');
            }

            // Validate embeddings structure
            for (let i = 0; i < embeddings.length; i++) {
                if (!Array.isArray(embeddings[i])) {
                    throw new Error(`Embedding at index ${i} must be an array`);
                }
                if (embeddings[i].length === 0) {
                    throw new Error(`Embedding at index ${i} cannot be empty`);
                }
            }

            // Check if embeddings count matches texts count
            if (embeddings.length !== texts.length) {
                throw new Error(`Number of embeddings (${embeddings.length}) must match number of texts (${texts.length})`);
            }
        } catch (e) {
            alert('Invalid embeddings format: ' + e.message);
            return;
        }
    }

    if (idsInput) {
        try {
            ids = JSON.parse(idsInput);
            if (!Array.isArray(ids)) {
                throw new Error('IDs must be a JSON array');
            }
        } catch (e) {
            alert('Invalid IDs format: ' + e.message);
            return;
        }
    }

    const $status = $('#insertContextStatus');
    const $response = $('#insertContextResponse');

    $status.html('<div class="loading"></div> ' + (autoCompute ? 'Tính toán embeddings và inserting...' : 'Testing...'));
    $response.html(autoCompute ? 'Đang tự động tính toán embeddings từ texts...' : 'Testing...');

    const payload = {
        tenant: tenant,
        database: database,
        collection: collection,
        texts: texts
    };

    // Chỉ gửi embeddings nếu không auto-compute và có dữ liệu
    if (!autoCompute && embeddings) {
        payload.embeddings = embeddings;
    }

    if (ids) {
        payload.ids = ids;
    }

    $.ajax({
        url: `${API_BASE}/insert-with-context`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        dataType: 'json',
        timeout: 30000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
            switchTab('insert-context');
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
            switchTab('insert-context');
        }
    });
}

// Clear functions for new endpoints
function clearTenant() {
    $('#createTenantName').val('my_tenant');
}

function clearDatabase() {
    $('#dbTenantName').val('my_tenant');
    $('#createDatabaseName').val('my_database');
}

function clearCollection() {
    $('#collTenantName').val('my_tenant');
    $('#collDatabaseName').val('my_database');
    $('#createCollectionName').val('my_collection');
}

function clearInsertContext() {
    $('#insertContextTenant').val('my_tenant');
    $('#insertContextDatabase').val('my_database');
    $('#insertContextCollection').val('my_collection');
    $('#insertContextTexts').val('["Document về AI và Machine Learning", "Hướng dẫn sử dụng ChromaDB", "Python programming tutorial"]');
    $('#insertContextEmbeddings').val('');
    $('#insertContextIds').val('["ai-1", "chroma-1", "python-1"]');
    document.getElementById('insertContextAutoEmbeddings').checked = true;
    toggleEmbeddingsInput();
}

function clearSearchContext() {
    $('#searchContextTenant').val('my_tenant');
    $('#searchContextDatabase').val('my_database');
    $('#searchContextCollection').val('my_collection2');
    $('#searchContextQuery').val('AI');
    $('#searchContextNResults').val('5');
}

// Test Search with Context
function testSearchWithContext() {
    const tenant = $('#searchContextTenant').val().trim();
    const database = $('#searchContextDatabase').val().trim();
    const collection = $('#searchContextCollection').val().trim();
    const queryText = $('#searchContextQuery').val().trim();
    const nResults = parseInt($('#searchContextNResults').val()) || 5;

    if (!tenant || !database || !collection) {
        alert('Tenant, database, and collection are required');
        return;
    }

    if (!queryText) {
        alert('Query text is required');
        return;
    }

    const $status = $('#searchContextStatus');
    const $response = $('#searchContextResponse');

    $status.html('<div class="loading"></div> Đang tính embedding và tìm kiếm...');
    $response.html('Đang tự động tính embedding từ query text và search...');

    const payload = {
        tenant: tenant,
        database: database,
        collection: collection,
        queryText: queryText,
        nResults: nResults
    };

    $.ajax({
        url: `${API_BASE}/search-with-context`,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        dataType: 'json',
        timeout: 30000,
        success: function(data) {
            const isSuccess = data.success;
            const statusClass = isSuccess ? 'status-success' : 'status-error';
            const statusText = isSuccess ? 'SUCCESS' : 'FAILED';

            // Hiển thị kết quả chi tiết
            let resultHtml = '';
            if (isSuccess && data.data && data.data.data) {
                const searchData = data.data.data;
                const ids = searchData.ids && searchData.ids[0] ? searchData.ids[0] : [];
                const documents = searchData.documents && searchData.documents[0] ? searchData.documents[0] : [];
                const distances = searchData.distances && searchData.distances[0] ? searchData.distances[0] : [];
                const metadatas = searchData.metadatas && searchData.metadatas[0] ? searchData.metadatas[0] : [];

                if (ids.length > 0) {
                    resultHtml = `Tìm thấy ${ids.length} kết quả cho "${queryText}"`;
                } else {
                    resultHtml = `Không tìm thấy kết quả cho "${queryText}"`;
                }
            }

            $status.html(`
                <span class="status-indicator ${statusClass}"></span>
                ${statusText}<br/>
                <small>${resultHtml || data.message}</small>
            `);
            $response.text(JSON.stringify(data, null, 2));
        },
        error: function(xhr, status, error) {
            let errorMsg = error;
            try {
                const response = JSON.parse(xhr.responseText);
                errorMsg = response.message || error;
            } catch (e) {}

            $status.html(`
                <span class="status-indicator status-error"></span>
                ERROR<br/>
                <small>${errorMsg}</small>
            `);
            $response.text(`Error: ${errorMsg}\nStatus: ${status}`);
        }
    });
}

// Copy URL to clipboard
function copyUrl(endpoint) {
    let url = API_BASE;
    if (endpoint === 'identity') {
        url += '/identity';
    } else if (endpoint === 'health') {
        url += '/health';
    } else if (endpoint === 'insert') {
        url += '/insert';
    } else if (endpoint === 'search') {
        url += '/search';
    }

    navigator.clipboard.writeText(url).then(() => {
        alert('URL copied to clipboard:\n' + url);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// Initialize
$(document).ready(function() {
    console.log('ChromaDB API Tester initialized');
    console.log('API Base URL:', API_BASE);
});
