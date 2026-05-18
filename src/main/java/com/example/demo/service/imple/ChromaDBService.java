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

package com.example.demo.service.imple;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.apache.hc.client5.http.classic.HttpClient;
import org.apache.hc.client5.http.classic.methods.HttpDelete;
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.classic.methods.HttpPost;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.core5.http.io.entity.StringEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.*;

@Service
public class ChromaDBService {

    @Autowired
    private EmbeddingService embeddingService;

    @Value("${chroma.server.url:http://thoicuatieuthuong:8000}")
    private String chromaServerUrl;

    @Value("${chroma.tenant:default_tenant}")
    private String chromaTenant;

    @Value("${chroma.database:default_database}")
    private String chromaDatabase;

    @Value("${chroma.api.key:}")
    private String chromaApiKey;
    
    private static final ObjectMapper objectMapper = new ObjectMapper();
    private static final HttpClient httpClient = HttpClients.createDefault();

    // Cache cho tenant và database info
    private String cachedTenant = null;
    private String cachedDatabase = null;

    /**
     * Lấy thông tin tenant và database từ API identity
     * Endpoint: GET /api/v2/auth/identity
     */
    private void fetchIdentity() {
        if (cachedTenant != null && cachedDatabase != null) {
            return; // Đã có cache
        }

        try {
            String url = chromaServerUrl + "/api/v2/auth/identity";
            HttpGet request = new HttpGet(url);
            request.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                request.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(request, response -> {
                if (response.getCode() == 200 && response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();

                    try {
                        Map<?, ?> responseMap = objectMapper.readValue(content.toString(), Map.class);
                        if (responseMap.containsKey("tenant")) {
                            cachedTenant = responseMap.get("tenant").toString();
                        }
                        if (responseMap.containsKey("databases")) {
                            Object databases = responseMap.get("databases");
                            if (databases instanceof List && !((List<?>)databases).isEmpty()) {
                                cachedDatabase = ((List<?>)databases).get(0).toString();
                            }
                        }
                        System.out.println("Fetched identity - Tenant: " + cachedTenant + ", Database: " + cachedDatabase);
                    } catch (Exception e) {
                        System.err.println("Error parsing identity response: " + e.getMessage());
                    }
                } else {
                    System.out.println("Identity endpoint returned: " + response.getCode() + ", using defaults");
                }
                return null;
            });
        } catch (Exception e) {
            System.err.println("Error fetching identity: " + e.getMessage());
        }

        // Fallback to config values
        if (cachedTenant == null) {
            cachedTenant = chromaTenant;
        }
        if (cachedDatabase == null) {
            cachedDatabase = chromaDatabase;
        }
    }

    private String getTenant() {
        fetchIdentity();
        return cachedTenant;
    }

    private String getDatabase() {
        fetchIdentity();
        return cachedDatabase;
    }

    /**
     * Kiểm tra trạng thái ChromaDB sử dụng ChromaDB Frontend API v2
     * Endpoint: GET /api/v2/healthcheck
     */
    public Map<String, Object> checkHealth() {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/healthcheck";
            HttpGet request = new HttpGet(url);
            request.setHeader("Accept", "application/json");

            httpClient.execute(request, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("healthy", statusCode == 200);
                result.put("message", statusCode == 200 ? "ChromaDB is running" : "ChromaDB is not responding (Status: " + statusCode + ")");

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("healthy", false);
            result.put("message", "Error checking ChromaDB health: " + e.getMessage());
            result.put("error", e.getMessage());
            return result;
        }
    }

    /**
     * Thêm text vào ChromaDB sử dụng ChromaDB Frontend API v2
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/upsert
     */
    public Map<String, Object> insertTexts(String collectionName, List<String> texts, List<String> ids, List<List<Double>> embeddings) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (texts == null || texts.isEmpty()) {
                result.put("success", false);
                result.put("message", "Texts list cannot be empty");
                return result;
            }

            List<String> finalIds = ids;
            if (finalIds == null || finalIds.isEmpty()) {
                // Tạo ID tự động nếu không có
                finalIds = new ArrayList<>();
                for (int i = 0; i < texts.size(); i++) {
                    finalIds.add(UUID.randomUUID().toString());
                }
            }

            // Sử dụng tenant và database từ identity hoặc config
            String tenant = getTenant();
            String database = getDatabase();
            System.out.println("insertTexts - Using tenant: " + tenant + ", database: " + database);

            // Tạo hoặc lấy collection và lấy UUID
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Failed to create or get collection");
                return result;
            }

            // Thêm documents vào collection theo ChromaDB Frontend API v2
            // Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/upsert
            String addUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/upsert";
            HttpPost postRequest = new HttpPost(addUrl);

            // Xây dựng payload theo chuẩn ChromaDB Frontend API (không gửi embeddings)
            ObjectNode payload = objectMapper.createObjectNode();
            ArrayNode idsArray = objectMapper.createArrayNode();
            ArrayNode documentsArray = objectMapper.createArrayNode();
            ArrayNode metadatasArray = objectMapper.createArrayNode();
            ArrayNode embeddingsArray = objectMapper.createArrayNode();

            for (int i = 0; i < texts.size(); i++) {
                idsArray.add(finalIds.get(i));
                documentsArray.add(texts.get(i));

                ObjectNode metadata = objectMapper.createObjectNode();
                metadata.put("source", "api");
                metadata.put("index", i);
                metadatasArray.add(metadata);

                // Sử dụng embeddings từ request nếu có, ngược lại tạo embeddings giả
                ArrayNode embedding = objectMapper.createArrayNode();
                if (embeddings != null && embeddings.size() > i && embeddings.get(i) != null) {
                    // Sử dụng embeddings được cung cấp
                    List<Double> providedEmbedding = embeddings.get(i);
                    for (Double value : providedEmbedding) {
                        embedding.add(value);
                    }
                } else {
                    // Tạo embeddings giả (vector 0) vì API yêu cầu embeddings
                    // ChromaDB sẽ override với embeddings thật từ text nếu không cung cấp
                    for (int j = 0; j < 384; j++) { // 384-dim vector (common embedding size)
                        embedding.add(0.0f);
                    }
                }
                embeddingsArray.add(embedding);
            }

            payload.set("ids", idsArray);
            payload.set("documents", documentsArray);
            payload.set("metadatas", metadatasArray);
            payload.set("embeddings", embeddingsArray);

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            // Thêm Authorization header nếu cần (theo API_INFO.md)
            // postRequest.setHeader("Authorization", "Bearer " + token);

            final List<String> idsToReturn = finalIds;
            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                result.put("collectionName", collectionName);
                result.put("documentsAdded", texts.size());

                if (statusCode >= 200 && statusCode < 300) {
                    result.put("message", "Texts inserted successfully");
                    result.put("ids", idsToReturn);
                } else {
                    result.put("message", "Failed to insert texts. Status code: " + statusCode);
                }

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error inserting texts: " + e.getMessage());
            result.put("error", e.getMessage());
            return result;
        }
    }

    /**
     * Overloaded method for backward compatibility - calls main method with null embeddings
     */
    public Map<String, Object> insertTexts(String collectionName, List<String> texts, List<String> ids) {
        return insertTexts(collectionName, texts, ids, null);
    }

    /**
     * Tìm kiếm semantic trong ChromaDB sử dụng ChromaDB Frontend API v2
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/query
     * Note: API này yêu cầu query_embeddings (vector) chứ không phải query_texts
     * Demo này sử dụng dummy vector - trong thực tế cần embedding function để convert text to vector
     */
    public Map<String, Object> searchTexts(String collectionName, String queryText, Integer nResults) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (queryText == null || queryText.isEmpty()) {
                result.put("success", false);
                result.put("message", "Query text cannot be empty");
                return result;
            }

            if (nResults == null || nResults <= 0) {
                nResults = 5;
            }

            // Sử dụng tenant và database từ identity hoặc config
            String tenant = getTenant();
            String database = getDatabase();
            System.out.println("searchTexts - Using tenant: " + tenant + ", database: " + database);

            // Lấy collection UUID
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Failed to get collection UUID");
                return result;
            }

            String searchUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/query";
            HttpPost postRequest = new HttpPost(searchUrl);

            ObjectNode payload = objectMapper.createObjectNode();

            // Tính embedding thực tế từ queryText bằng EmbeddingService
            // Sử dụng cùng phương pháp embedding đã dùng khi insert
            List<Double> queryVector = embeddingService.computeEmbedding(queryText);

            ArrayNode queryEmbeddings = objectMapper.createArrayNode();
            ArrayNode embeddingVector = objectMapper.createArrayNode();
            for (Double value : queryVector) {
                embeddingVector.add(value);
            }
            queryEmbeddings.add(embeddingVector);

            payload.set("query_embeddings", queryEmbeddings);
            payload.put("n_results", nResults);

            // Thêm include để lấy documents, distances và metadatas
            ArrayNode includeArray = objectMapper.createArrayNode();
            includeArray.add("documents");
            includeArray.add("distances");
            includeArray.add("metadatas");
            payload.set("include", includeArray);

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            // postRequest.setHeader("Authorization", "Bearer " + token);

            final int finalNResults = nResults;
            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                result.put("collectionName", collectionName);
                result.put("queryText", queryText);
                result.put("nResults", finalNResults);

                if (statusCode >= 200 && statusCode < 300) {
                    result.put("message", "Search completed successfully");
                } else {
                    result.put("message", "Search failed. Status code: " + statusCode);
                }

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    try {
                        Object responseData = objectMapper.readValue(content.toString(), Object.class);
                        result.put("data", responseData);
                    } catch (Exception e) {
                        result.put("rawResponse", content.toString());
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error searching texts: " + e.getMessage());
            result.put("error", e.getMessage());
            return result;
        }
    }

    /**
     * Tìm kiếm semantic với tenant/database/collection context
     * Tự động tính embedding từ queryText bằng EmbeddingService
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/query
     */
    public Map<String, Object> searchTextsWithContext(String tenant, String database, String collectionName,
                                                       String queryText, Integer nResults) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (queryText == null || queryText.isEmpty()) {
                result.put("success", false);
                result.put("message", "Query text cannot be empty");
                return result;
            }

            if (nResults == null || nResults <= 0) {
                nResults = 5;
            }

            // Lấy collection UUID
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Failed to get collection UUID");
                return result;
            }

            String searchUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/query";
            HttpPost postRequest = new HttpPost(searchUrl);

            ObjectNode payload = objectMapper.createObjectNode();

            // Tính embedding thực tế từ queryText bằng EmbeddingService
            List<Double> queryVector = embeddingService.computeEmbedding(queryText);

            ArrayNode queryEmbeddings = objectMapper.createArrayNode();
            ArrayNode embeddingVector = objectMapper.createArrayNode();
            for (Double value : queryVector) {
                embeddingVector.add(value);
            }
            queryEmbeddings.add(embeddingVector);

            payload.set("query_embeddings", queryEmbeddings);
            payload.put("n_results", nResults);

            // Thêm include để lấy documents, distances và metadatas
            ArrayNode includeArray = objectMapper.createArrayNode();
            includeArray.add("documents");
            includeArray.add("distances");
            includeArray.add("metadatas");
            payload.set("include", includeArray);

            System.out.println("searchTextsWithContext - URL: " + searchUrl);
            System.out.println("searchTextsWithContext - Query: " + queryText);
            System.out.println("searchTextsWithContext - Embedding dimension: " + queryVector.size());

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            final int finalNResults = nResults;
            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                result.put("tenant", tenant);
                result.put("database", database);
                result.put("collectionName", collectionName);
                result.put("queryText", queryText);
                result.put("nResults", finalNResults);
                result.put("embeddingDimension", queryVector.size());

                if (statusCode >= 200 && statusCode < 300) {
                    result.put("message", "Search completed successfully");
                } else {
                    result.put("message", "Search failed. Status code: " + statusCode);
                }

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    String responseStr = content.toString();
                    System.out.println("searchTextsWithContext - Response: " + responseStr);
                    try {
                        Object responseData = objectMapper.readValue(responseStr, Object.class);
                        result.put("data", responseData);
                    } catch (Exception e) {
                        result.put("rawResponse", responseStr);
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error searching texts: " + e.getMessage());
            result.put("error", e.getMessage());
            return result;
        }
    }

    /**
     * Tạo collection nếu chưa tồn tại hoặc lấy UUID của collection đã có
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections
     */
    private String createOrGetCollection(String tenant, String database, String collectionName) {
        try {
            String createUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database + "/collections";
            System.out.println("Creating/Getting collection at: " + createUrl);

            HttpPost postRequest = new HttpPost(createUrl);

            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("name", collectionName);
            payload.put("get_or_create", true); // Tạo mới hoặc lấy existing

            String payloadStr = payload.toString();
            System.out.println("Request payload: " + payloadStr);

            postRequest.setEntity(new StringEntity(payloadStr));
            postRequest.setHeader("Content-Type", "application/json");
            postRequest.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            final String[] collectionId = {null};
            final String[] errorMsg = {null};

            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                System.out.println("Create collection response status: " + statusCode);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();

                    String responseStr = content.toString();
                    System.out.println("Create collection response: " + responseStr);

                    // Parse JSON response để lấy collection ID
                    try {
                        Object responseData = objectMapper.readValue(responseStr, Object.class);
                        if (responseData instanceof Map) {
                            Map<?, ?> responseMap = (Map<?, ?>) responseData;

                            // Kiểm tra lỗi
                            if (responseMap.containsKey("error")) {
                                errorMsg[0] = "Error: " + responseMap.get("error") + " - " + responseMap.get("message");
                                System.err.println(errorMsg[0]);
                            }

                            // Lấy ID từ response
                            Object id = responseMap.get("id");
                            if (id != null) {
                                collectionId[0] = id.toString();
                                System.out.println("Collection ID: " + collectionId[0]);
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("Error parsing collection response: " + e.getMessage());
                        System.err.println("Raw response: " + responseStr);
                    }
                }
                return null;
            });

            return collectionId[0];
        } catch (Exception e) {
            System.err.println("Error creating/getting collection: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Public wrapper cho createOrGetCollection method
     */
    public String createOrGetCollectionPublic(String tenant, String database, String collectionName) {
        return createOrGetCollection(tenant, database, collectionName);
    }

    /**
     * Tạo tenant mới
     * Endpoint: POST /api/v2/tenants
     */
    public Map<String, Object> createTenant(String tenantName) {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/tenants";
            HttpPost postRequest = new HttpPost(url);

            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("name", tenantName);

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());

                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Tenant created successfully");
                    } else {
                        result.put("message", "Failed to create tenant");
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error creating tenant: " + e.getMessage());
            return result;
        }
    }

    /**
     * Tạo database mới trong tenant
     * Endpoint: POST /api/v2/tenants/{tenant}/databases
     */
    public Map<String, Object> createDatabase(String tenant, String databaseName) {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases";
            HttpPost postRequest = new HttpPost(url);

            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("name", databaseName);

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());

                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Database created successfully");
                    } else {
                        result.put("message", "Failed to create database");
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error creating database: " + e.getMessage());
            return result;
        }
    }

    /**
     * Lấy danh sách tenants từ user identity
     * Endpoint: GET /api/v2/auth/identity
     */
    public Map<String, Object> getUserIdentity() {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/auth/identity";
            HttpGet request = new HttpGet(url);
            request.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                request.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(request, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());

                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Identity retrieved successfully");
                        try {
                            Object responseData = objectMapper.readValue(content.toString(), Object.class);
                            result.put("data", responseData);
                        } catch (Exception e) {
                            result.put("rawResponse", content.toString());
                        }
                    } else {
                        result.put("message", "Failed to get identity");
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error getting identity: " + e.getMessage());
            return result;
        }
    }

    /**
     * Lấy danh sách databases trong tenant
     * Endpoint: GET /api/v2/tenants/{tenant}/databases
     */
    public Map<String, Object> listDatabases(String tenant) {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases";
            HttpGet request = new HttpGet(url);
            request.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                request.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(request, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());

                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Databases listed successfully");
                        try {
                            Object responseData = objectMapper.readValue(content.toString(), Object.class);
                            result.put("data", responseData);
                        } catch (Exception e) {
                            result.put("rawResponse", content.toString());
                        }
                    } else {
                        result.put("message", "Failed to list databases");
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error listing databases: " + e.getMessage());
            return result;
        }
    }

    /**
     * Lấy danh sách collections trong database
     * Endpoint: GET /api/v2/tenants/{tenant}/databases/{database}/collections
     */
    public Map<String, Object> listCollections(String tenant, String database) {
        Map<String, Object> result = new HashMap<>();
        try {
            String url = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database + "/collections";
            HttpGet request = new HttpGet(url);
            request.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                request.setHeader("x-chroma-token", chromaApiKey);
            }

            httpClient.execute(request, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());

                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Collections listed successfully");
                        try {
                            Object responseData = objectMapper.readValue(content.toString(), Object.class);
                            result.put("data", responseData);
                        } catch (Exception e) {
                            result.put("rawResponse", content.toString());
                        }
                    } else {
                        result.put("message", "Failed to list collections");
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error listing collections: " + e.getMessage());
            return result;
        }
    }

    /**
     * Lấy danh sách records từ collection với phân trang
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/get
     */
    public Map<String, Object> getCollectionRecords(String tenant, String database, String collectionName, int limit, int offset) {
        Map<String, Object> result = new HashMap<>();
        try {
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Collection not found: " + collectionName);
                return result;
            }

            String getUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/get";

            HttpPost postRequest = new HttpPost(getUrl);
            postRequest.setHeader("Content-Type", "application/json");
            postRequest.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            ObjectNode payload = objectMapper.createObjectNode();
            payload.put("limit", limit);
            payload.put("offset", offset);
            ArrayNode includeArray = objectMapper.createArrayNode();
            includeArray.add("documents");
            includeArray.add("metadatas");
            payload.set("include", includeArray);
            postRequest.setEntity(new StringEntity(payload.toString()));

            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Records fetched successfully");
                        try {
                            Object responseData = objectMapper.readValue(content.toString(), Object.class);
                            result.put("data", responseData);
                        } catch (Exception e) {
                            result.put("rawResponse", content.toString());
                        }
                    } else {
                        result.put("message", "Failed to get records. Status: " + statusCode);
                        result.put("rawResponse", content.toString());
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error getting records: " + e.getMessage());
            return result;
        }
    }

    /**
     * Xóa records theo danh sách IDs
     * Endpoint: POST /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}/delete
     */
    public Map<String, Object> deleteRecordsByIds(String tenant, String database, String collectionName, List<String> ids) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (ids == null || ids.isEmpty()) {
                result.put("success", false);
                result.put("message", "IDs list cannot be empty");
                return result;
            }

            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Collection not found: " + collectionName);
                return result;
            }

            String deleteUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/delete";

            HttpPost postRequest = new HttpPost(deleteUrl);
            postRequest.setHeader("Content-Type", "application/json");
            postRequest.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            ObjectNode payload = objectMapper.createObjectNode();
            ArrayNode idsArray = objectMapper.createArrayNode();
            ids.forEach(idsArray::add);
            payload.set("ids", idsArray);
            postRequest.setEntity(new StringEntity(payload.toString()));

            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    if (statusCode >= 200 && statusCode < 300) {
                        try {
                            com.fasterxml.jackson.databind.JsonNode node = objectMapper.readTree(content.toString());
                            int deleted = node.has("deleted") ? node.get("deleted").asInt(ids.size()) : ids.size();
                            result.put("message", "Deleted " + deleted + " records successfully");
                            result.put("deletedCount", deleted);
                        } catch (Exception ignored) {
                            result.put("message", "Deleted " + ids.size() + " records successfully");
                            result.put("deletedCount", ids.size());
                        }
                    } else {
                        result.put("message", "Failed to delete records. Status: " + statusCode);
                        result.put("rawResponse", content.toString());
                    }
                } else {
                    if (statusCode >= 200 && statusCode < 300) {
                        result.put("message", "Deleted " + ids.size() + " records successfully");
                        result.put("deletedCount", ids.size());
                    } else {
                        result.put("message", "Failed to delete records. Status: " + statusCode);
                    }
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error deleting records: " + e.getMessage());
            return result;
        }
    }

    /**
     * Clone (fork) collection sang một collection mới bằng cách copy từng batch records.
     * ChromaDB self-hosted không hỗ trợ /fork endpoint (trả 501), nên phải thực hiện thủ công:
     * 1. Đếm tổng số records trong source
     * 2. Tạo destination collection
     * 3. Lấy từng batch (ids + documents + metadatas + embeddings) rồi upsert sang dest
     */
    public Map<String, Object> forkCollection(String tenant, String database, String sourceCollectionName, String newCollectionName) {
        Map<String, Object> result = new HashMap<>();
        final int BATCH_SIZE = 500;
        try {
            // 1. Lấy UUID source
            String srcUuid = createOrGetCollection(tenant, database, sourceCollectionName);
            if (srcUuid == null) {
                result.put("success", false);
                result.put("message", "Source collection not found: " + sourceCollectionName);
                return result;
            }

            // 2. Đếm tổng records
            int total = fetchCollectionCount(tenant, database, srcUuid);
            if (total < 0) {
                result.put("success", false);
                result.put("message", "Could not determine record count of source collection");
                return result;
            }

            // 3. Tạo destination collection
            String dstUuid = createOrGetCollection(tenant, database, newCollectionName);
            if (dstUuid == null) {
                result.put("success", false);
                result.put("message", "Could not create destination collection: " + newCollectionName);
                return result;
            }

            // 4. Copy theo batch
            String getUrl    = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database + "/collections/" + srcUuid + "/get";
            String upsertUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database + "/collections/" + dstUuid + "/upsert";

            int copied = 0;
            for (int offset = 0; offset < total; offset += BATCH_SIZE) {
                // Fetch batch từ source (gồm cả embeddings)
                ObjectNode getPayload = objectMapper.createObjectNode();
                getPayload.put("limit",  Math.min(BATCH_SIZE, total - offset));
                getPayload.put("offset", offset);
                ArrayNode include = objectMapper.createArrayNode();
                include.add("documents");
                include.add("metadatas");
                include.add("embeddings");
                getPayload.set("include", include);

                HttpPost getReq = new HttpPost(getUrl);
                getReq.setHeader("Content-Type", "application/json");
                getReq.setHeader("Accept", "application/json");
                if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                    getReq.setHeader("x-chroma-token", chromaApiKey);
                }
                getReq.setEntity(new StringEntity(getPayload.toString()));

                final int currentOffset = offset;
                final int[] batchCopied = {0};
                final String[] batchError = {null};

                httpClient.execute(getReq, getResp -> {
                    int getStatus = getResp.getCode();
                    if (getResp.getEntity() == null || getStatus >= 300) {
                        batchError[0] = "GET batch failed with status " + getStatus + " at offset " + currentOffset;
                        return null;
                    }
                    BufferedReader rdr = new BufferedReader(new InputStreamReader(getResp.getEntity().getContent()));
                    StringBuilder sb = new StringBuilder();
                    String ln;
                    while ((ln = rdr.readLine()) != null) sb.append(ln);
                    rdr.close();

                    com.fasterxml.jackson.databind.JsonNode batchNode = objectMapper.readTree(sb.toString());
                    com.fasterxml.jackson.databind.JsonNode ids        = batchNode.get("ids");
                    com.fasterxml.jackson.databind.JsonNode documents  = batchNode.get("documents");
                    com.fasterxml.jackson.databind.JsonNode metadatas  = batchNode.get("metadatas");
                    com.fasterxml.jackson.databind.JsonNode embeddings = batchNode.get("embeddings");

                    if (ids == null || ids.size() == 0) return null;

                    // Build upsert payload
                    ObjectNode upsertPayload = objectMapper.createObjectNode();
                    upsertPayload.set("ids", ids);
                    if (documents  != null && !documents.isNull())  upsertPayload.set("documents",  documents);
                    if (metadatas  != null && !metadatas.isNull())  upsertPayload.set("metadatas",  metadatas);
                    if (embeddings != null && !embeddings.isNull()) upsertPayload.set("embeddings", embeddings);

                    HttpPost upsertReq = new HttpPost(upsertUrl);
                    upsertReq.setHeader("Content-Type", "application/json");
                    upsertReq.setHeader("Accept", "application/json");
                    if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                        upsertReq.setHeader("x-chroma-token", chromaApiKey);
                    }
                    upsertReq.setEntity(new StringEntity(upsertPayload.toString()));

                    httpClient.execute(upsertReq, upsertResp -> {
                        int upsertStatus = upsertResp.getCode();
                        if (upsertStatus >= 200 && upsertStatus < 300) {
                            batchCopied[0] = ids.size();
                        } else {
                            BufferedReader er = new BufferedReader(new InputStreamReader(upsertResp.getEntity().getContent()));
                            StringBuilder esb = new StringBuilder();
                            String el;
                            while ((el = er.readLine()) != null) esb.append(el);
                            er.close();
                            batchError[0] = "UPSERT batch failed (status " + upsertStatus + "): " + esb;
                        }
                        return null;
                    });
                    return null;
                });

                if (batchError[0] != null) {
                    result.put("success", false);
                    result.put("message", batchError[0]);
                    result.put("copiedSoFar", copied);
                    return result;
                }
                copied += batchCopied[0];
            }

            result.put("success", true);
            result.put("message", "Collection cloned successfully from '" + sourceCollectionName + "' to '" + newCollectionName + "' (" + copied + "/" + total + " records)");
            result.put("sourceCollection", sourceCollectionName);
            result.put("destinationCollection", newCollectionName);
            result.put("totalRecords", total);
            result.put("copiedRecords", copied);
            return result;

        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error cloning collection: " + e.getMessage());
            return result;
        }
    }

    /**
     * Đếm số records trong một collection qua GET /count
     * Trả về -1 nếu lỗi.
     */
    private int fetchCollectionCount(String tenant, String database, String collectionUuid) {
        try {
            String countUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/count";
            HttpGet req = new HttpGet(countUrl);
            req.setHeader("Accept", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                req.setHeader("x-chroma-token", chromaApiKey);
            }
            int[] count = {-1};
            httpClient.execute(req, resp -> {
                if (resp.getCode() == 200 && resp.getEntity() != null) {
                    BufferedReader rdr = new BufferedReader(new InputStreamReader(resp.getEntity().getContent()));
                    StringBuilder sb = new StringBuilder();
                    String ln;
                    while ((ln = rdr.readLine()) != null) sb.append(ln);
                    rdr.close();
                    count[0] = Integer.parseInt(sb.toString().trim());
                }
                return null;
            });
            return count[0];
        } catch (Exception e) {
            return -1;
        }
    }

    /**
     * Xóa collection theo UUID
     * Endpoint: DELETE /api/v2/tenants/{tenant}/databases/{database}/collections/{collection_id}
     */
    private boolean deleteCollection(String tenant, String database, String collectionUuid) {
        try {
            String deleteUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid;
            System.out.println("Deleting collection at: " + deleteUrl);

            HttpDelete deleteRequest = new HttpDelete(deleteUrl);
            deleteRequest.setHeader("Content-Type", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                deleteRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            final boolean[] success = {false};
            httpClient.execute(deleteRequest, response -> {
                int statusCode = response.getCode();
                success[0] = statusCode >= 200 && statusCode < 300;
                System.out.println("Delete collection response status: " + statusCode);
                return null;
            });
            return success[0];
        } catch (Exception e) {
            System.err.println("Error deleting collection: " + e.getMessage());
            return false;
        }
    }

    /**
     * Xây dựng payload cho upsert request
     */
    private ObjectNode buildUpsertPayload(List<String> finalIds, List<String> texts, List<List<Double>> embeddings) {
        ObjectNode payload = objectMapper.createObjectNode();
        ArrayNode idsArray = objectMapper.createArrayNode();
        ArrayNode documentsArray = objectMapper.createArrayNode();
        ArrayNode metadatasArray = objectMapper.createArrayNode();
        ArrayNode embeddingsArray = objectMapper.createArrayNode();

        for (int i = 0; i < texts.size(); i++) {
            idsArray.add(finalIds.get(i));
            documentsArray.add(texts.get(i));

            ObjectNode metadata = objectMapper.createObjectNode();
            metadata.put("source", "api");
            metadata.put("index", i);
            metadatasArray.add(metadata);

            // Sử dụng embeddings được cung cấp
            ArrayNode embedding = objectMapper.createArrayNode();
            for (Double value : embeddings.get(i)) {
                embedding.add(value);
            }
            embeddingsArray.add(embedding);
        }

        payload.set("ids", idsArray);
        payload.set("documents", documentsArray);
        payload.set("metadatas", metadatasArray);
        payload.set("embeddings", embeddingsArray);
        return payload;
    }

    /**
     * Thực hiện upsert request đến ChromaDB
     * @return response body string
     */
    private String executeUpsert(String upsertUrl, ObjectNode payload, Map<String, Object> result,
                                  String tenant, String database, String collectionName,
                                  List<String> idsToReturn, List<String> texts) throws Exception {
        HttpPost postRequest = new HttpPost(upsertUrl);
        postRequest.setEntity(new StringEntity(payload.toString()));
        postRequest.setHeader("Content-Type", "application/json");
        if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
            postRequest.setHeader("x-chroma-token", chromaApiKey);
        }

        System.out.println("insertTextsWithContext - Upsert URL: " + upsertUrl);
        System.out.println("insertTextsWithContext - Payload: " + payload);

        final String[] responseBodyHolder = {""};
        httpClient.execute(postRequest, response -> {
            int statusCode = response.getCode();
            result.put("statusCode", statusCode);
            result.put("success", statusCode >= 200 && statusCode < 300);
            result.put("tenant", tenant);
            result.put("database", database);
            result.put("collection", collectionName);
            result.put("documentsAdded", texts.size());
            result.put("ids", idsToReturn);

            // Đọc response body để lấy thông tin lỗi từ ChromaDB
            if (response.getEntity() != null) {
                BufferedReader reader = new BufferedReader(
                    new InputStreamReader(response.getEntity().getContent())
                );
                StringBuilder content = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    content.append(line);
                }
                reader.close();
                responseBodyHolder[0] = content.toString();
                result.put("chromaResponse", responseBodyHolder[0]);
                System.out.println("insertTextsWithContext - ChromaDB response (" + statusCode + "): " + responseBodyHolder[0]);
            }

            if (statusCode >= 200 && statusCode < 300) {
                result.put("message", "Texts inserted successfully with context");
            } else {
                result.put("message", "Failed to insert texts with context. Status: " + statusCode + ". ChromaDB response: " + responseBodyHolder[0]);
            }

            return null;
        });

        return responseBodyHolder[0];
    }

    public Map<String, Object> insertTextsWithContext(String tenant, String database, String collectionName, List<String> texts, List<String> ids, List<List<Double>> embeddings) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (texts == null || texts.isEmpty()) {
                result.put("success", false);
                result.put("message", "Texts list cannot be empty");
                return result;
            }

            if (embeddings == null || embeddings.isEmpty()) {
                result.put("success", false);
                result.put("message", "Embeddings list cannot be empty");
                return result;
            }

            if (embeddings.size() != texts.size()) {
                result.put("success", false);
                result.put("message", "Number of embeddings must match number of texts");
                return result;
            }

            List<String> finalIds = ids;
            if (finalIds == null || finalIds.isEmpty()) {
                finalIds = new ArrayList<>();
                for (int i = 0; i < texts.size(); i++) {
                    finalIds.add(UUID.randomUUID().toString());
                }
            }

            // Tạo collection trước nếu chưa có
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Failed to create or get collection");
                return result;
            }

            // Xây dựng payload
            ObjectNode payload = buildUpsertPayload(finalIds, texts, embeddings);

            // Insert texts vào collection
            String upsertUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/upsert";

            String responseBody = executeUpsert(upsertUrl, payload, result, tenant, database, collectionName, finalIds, texts);

            // Kiểm tra nếu lỗi dimension mismatch -> xóa collection cũ, tạo lại và retry
            int statusCode = (int) result.getOrDefault("statusCode", 0);
            if (statusCode == 400 && responseBody.contains("dimension")) {
                System.out.println("Dimension mismatch detected. Deleting old collection and recreating...");

                // Xóa collection cũ
                boolean deleted = deleteCollection(tenant, database, collectionUuid);
                if (!deleted) {
                    result.put("success", false);
                    result.put("message", "Failed to delete old collection with mismatched dimension");
                    return result;
                }

                // Tạo lại collection mới (sẽ tự động nhận dimension từ embeddings mới)
                String newCollectionUuid = createOrGetCollection(tenant, database, collectionName);
                if (newCollectionUuid == null) {
                    result.put("success", false);
                    result.put("message", "Failed to recreate collection after dimension mismatch");
                    return result;
                }

                // Retry upsert với collection mới
                String newUpsertUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                    + "/collections/" + newCollectionUuid + "/upsert";

                // Clear result trước khi retry
                result.clear();
                executeUpsert(newUpsertUrl, payload, result, tenant, database, collectionName, finalIds, texts);

                boolean retrySuccess = (boolean) result.getOrDefault("success", false);
                if (retrySuccess) {
                    result.put("message", "Texts inserted successfully with context (collection was recreated due to dimension change)");
                }
            }

        } catch (Exception e) {
            System.err.println("Error inserting texts with context: " + e.getMessage());
            e.printStackTrace();
            result.put("success", false);
            result.put("message", "Error inserting texts with context: " + e.getMessage());
        }

        return result;
    }

    /**
     * Insert texts với tenant, database, collection được chỉ định
     */
    public Map<String, Object> insertTextsWithContext(String tenant, String database, String collectionName, List<String> texts, List<String> ids) {
        Map<String, Object> result = new HashMap<>();
        try {
            if (texts == null || texts.isEmpty()) {
                result.put("success", false);
                result.put("message", "Texts list cannot be empty");
                return result;
            }

            List<String> finalIds = ids;
            if (finalIds == null || finalIds.isEmpty()) {
                finalIds = new ArrayList<>();
                for (int i = 0; i < texts.size(); i++) {
                    finalIds.add(UUID.randomUUID().toString());
                }
            }

            // Tạo collection trước nếu chưa có
            String collectionUuid = createOrGetCollection(tenant, database, collectionName);
            if (collectionUuid == null) {
                result.put("success", false);
                result.put("message", "Failed to create or get collection");
                return result;
            }

            // Insert texts vào collection
            String addUrl = chromaServerUrl + "/api/v2/tenants/" + tenant + "/databases/" + database
                + "/collections/" + collectionUuid + "/upsert";
            HttpPost postRequest = new HttpPost(addUrl);

            ObjectNode payload = objectMapper.createObjectNode();
            ArrayNode idsArray = objectMapper.createArrayNode();
            ArrayNode documentsArray = objectMapper.createArrayNode();
            ArrayNode metadatasArray = objectMapper.createArrayNode();
            ArrayNode embeddingsArray = objectMapper.createArrayNode();

            for (int i = 0; i < texts.size(); i++) {
                idsArray.add(finalIds.get(i));
                documentsArray.add(texts.get(i));

                ObjectNode metadata = objectMapper.createObjectNode();
                metadata.put("source", "api");
                metadata.put("index", i);
                metadatasArray.add(metadata);

                // Tạo embeddings giả (vector 384-dim)
                ArrayNode embedding = objectMapper.createArrayNode();
                for (int j = 0; j < 384; j++) {
                    embedding.add(0.0f);
                }
                embeddingsArray.add(embedding);
            }

            payload.set("ids", idsArray);
            payload.set("documents", documentsArray);
            payload.set("metadatas", metadatasArray);
            payload.set("embeddings", embeddingsArray);

            postRequest.setEntity(new StringEntity(payload.toString()));
            postRequest.setHeader("Content-Type", "application/json");
            if (chromaApiKey != null && !chromaApiKey.isEmpty()) {
                postRequest.setHeader("x-chroma-token", chromaApiKey);
            }

            final List<String> idsToReturn = finalIds;
            httpClient.execute(postRequest, response -> {
                int statusCode = response.getCode();
                result.put("statusCode", statusCode);
                result.put("success", statusCode >= 200 && statusCode < 300);
                result.put("tenant", tenant);
                result.put("database", database);
                result.put("collectionName", collectionName);
                result.put("documentsAdded", texts.size());

                if (statusCode >= 200 && statusCode < 300) {
                    result.put("message", "Texts inserted successfully");
                    result.put("ids", idsToReturn);
                } else {
                    result.put("message", "Failed to insert texts. Status code: " + statusCode);
                }

                if (response.getEntity() != null) {
                    BufferedReader reader = new BufferedReader(
                        new InputStreamReader(response.getEntity().getContent())
                    );
                    StringBuilder content = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) {
                        content.append(line);
                    }
                    reader.close();
                    result.put("response", content.toString());
                }
                return null;
            });

            return result;
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "Error inserting texts: " + e.getMessage());
            result.put("error", e.getMessage());
            return result;
        }
    }
}
