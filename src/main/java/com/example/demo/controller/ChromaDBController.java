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

package com.example.demo.controller;

import com.example.demo.model.*;
import com.example.demo.model.dto.EmbeddingMatchDTO;
import com.example.demo.model.dto.ResponseVectorSearchDTO;
import com.example.demo.model.dto.TextSegmentDTO;
import com.example.demo.repository.DocumentChuckRepository;
import com.example.demo.service.VectorDBSearchable;
import com.example.demo.service.imple.ChromaDBService;
import com.example.demo.service.imple.EmbeddingService;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.store.embedding.EmbeddingMatch;
import dev.langchain4j.store.embedding.EmbeddingSearchRequest;
import dev.langchain4j.store.embedding.EmbeddingStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chroma")
public class ChromaDBController {

    @Autowired
    private ChromaDBService chromaDBService;

    @Autowired
    private EmbeddingService embeddingService;
    @Autowired
    private EmbeddingModel embeddingModel;
    @Autowired
    private EmbeddingStore<TextSegment> embeddingStore;
    @Autowired
    private DocumentChuckRepository documentChuckRepository;

    /**
     * Endpoint 1: Kiểm tra trạng thái ChromaDB
     * GET /api/chroma/health
     */
    @GetMapping("/health")
    public ResponseEntity<ChromaResponse> checkHealth() {
        try {
            Map<String, Object> healthStatus = chromaDBService.checkHealth();
            boolean isHealthy = (boolean) healthStatus.getOrDefault("healthy", false);

            ChromaResponse response = new ChromaResponse(
                    isHealthy ? "OK" : "UNAVAILABLE",
                    (String) healthStatus.get("message"),
                    healthStatus,
                    isHealthy
            );

            return isHealthy ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to check ChromaDB health: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint 2: Thêm text vào ChromaDB
     * POST /api/chroma/insert
     * <p>
     * Request body:
     * {
     * "collectionName": "my_collection",
     * "texts": ["text1", "text2", ...],
     * "embeddings": [[0.1, 0.2, ...], [0.3, 0.4, ...], ...] (required),
     * "ids": ["id1", "id2", ...] (optional - nếu không có sẽ tự động generate)
     * }
     */
    @PostMapping("/insert")
    public ResponseEntity<ChromaResponse> insertTexts(@RequestBody ChromaRequest request) {
        try {
            if (request.getCollectionName() == null || request.getCollectionName().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Collection name is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getTexts() == null || request.getTexts().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Texts list is required and cannot be empty",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            // Validation cho embeddings - BẮT BUỘC
            if (request.getEmbeddings() == null || request.getEmbeddings().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Embeddings list is required and cannot be empty",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            // Kiểm tra số lượng embeddings phải khớp với số lượng texts
            if (request.getEmbeddings().size() != request.getTexts().size()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Number of embeddings (" + request.getEmbeddings().size() +
                                ") must match number of texts (" + request.getTexts().size() + ")",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            // Kiểm tra mỗi embedding không được null hoặc rỗng
            for (int i = 0; i < request.getEmbeddings().size(); i++) {
                List<Double> embedding = request.getEmbeddings().get(i);
                if (embedding == null || embedding.isEmpty()) {
                    ChromaResponse response = new ChromaResponse(
                            "BAD_REQUEST",
                            "Embedding at index " + i + " is null or empty",
                            false
                    );
                    return ResponseEntity.badRequest().body(response);
                }
            }

            Map<String, Object> insertResult = chromaDBService.insertTexts(
                    request.getCollectionName(),
                    request.getTexts(),
                    request.getIds(),
                    request.getEmbeddings()
            );

            boolean success = (boolean) insertResult.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) insertResult.get("message"),
                    insertResult,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to insert texts: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint 3: Tìm kiếm semantic text
     * POST /api/chroma/search
     * <p>
     * Request body:
     * {
     * "collectionName": "my_collection",
     * "queryText": "search query",
     * "nResults": 5 (optional - default 5)
     * }
     */
    @PostMapping("/search")
    public ResponseEntity<ChromaResponse> searchTexts(@RequestBody ChromaRequest request) {
        try {
            if (request.getCollectionName() == null || request.getCollectionName().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Collection name is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getQueryText() == null || request.getQueryText().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Query text is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }


            Map<String, Object> searchResult = chromaDBService.searchTexts(
                    request.getCollectionName(),
                    request.getQueryText(),
                    request.getNResults() != null ? request.getNResults() : 5
            );

            boolean success = (boolean) searchResult.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) searchResult.get("message"),
                    searchResult,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to search texts: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Helper endpoint: Kiểm tra collection
     * GET /api/chroma/info/{collectionName}
     */
    @GetMapping("/info/{collectionName}")
    public ResponseEntity<ChromaResponse> getCollectionInfo(@PathVariable String collectionName) {
        ChromaResponse response = new ChromaResponse(
                "OK",
                "Collection info endpoint - implement to get collection details",
                true
        );
        return ResponseEntity.ok(response);
    }

    /**
     * Endpoint: Tạo tenant mới
     * POST /api/chroma/tenants
     */
    @PostMapping("/tenants")
    public ResponseEntity<ChromaResponse> createTenant(@RequestBody TenantRequest request) {
        try {
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Tenant name is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            Map<String, Object> result = chromaDBService.createTenant(request.getName().trim());
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to create tenant: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Tạo database mới
     * POST /api/chroma/tenants/{tenant}/databases
     */
    @PostMapping("/tenants/{tenant}/databases")
    public ResponseEntity<ChromaResponse> createDatabase(
            @PathVariable String tenant,
            @RequestBody DatabaseRequest request) {
        try {
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Database name is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            Map<String, Object> result = chromaDBService.createDatabase(tenant, request.getName().trim());
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to create database: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Tạo collection mới
     * POST /api/chroma/tenants/{tenant}/databases/{database}/collections
     */
    @PostMapping("/tenants/{tenant}/databases/{database}/collections")
    public ResponseEntity<ChromaResponse> createCollection(
            @PathVariable String tenant,
            @PathVariable String database,
            @RequestBody CollectionRequest request) {
        try {
            if (request.getName() == null || request.getName().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse(
                        "BAD_REQUEST",
                        "Collection name is required",
                        false
                );
                return ResponseEntity.badRequest().body(response);
            }

            // Sử dụng method createOrGetCollection từ service
            // Tạo một wrapper method trong service để expose nó
            String collectionId = chromaDBService.createOrGetCollectionPublic(tenant, database, request.getName().trim());

            if (collectionId != null) {
                Map<String, Object> result = new HashMap<>();
                result.put("id", collectionId);
                result.put("name", request.getName().trim());
                result.put("tenant", tenant);
                result.put("database", database);
                result.put("success", true);
                result.put("message", "Collection created/retrieved successfully");

                ChromaResponse response = new ChromaResponse("OK", "Collection created successfully", result, true);
                return ResponseEntity.ok(response);
            } else {
                ChromaResponse response = new ChromaResponse("ERROR", "Failed to create collection", false);
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to create collection: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Lấy user identity (tenant, databases)
     * GET /api/chroma/identity
     */
    @GetMapping("/identity")
    public ResponseEntity<ChromaResponse> getUserIdentity() {
        try {
            Map<String, Object> result = chromaDBService.getUserIdentity();
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to get user identity: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Lấy danh sách databases
     * GET /api/chroma/tenants/{tenant}/databases
     */
    @GetMapping("/tenants/{tenant}/databases")
    public ResponseEntity<ChromaResponse> listDatabases(@PathVariable String tenant) {
        try {
            Map<String, Object> result = chromaDBService.listDatabases(tenant);
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to list databases: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Lấy danh sách collections
     * GET /api/chroma/tenants/{tenant}/databases/{database}/collections
     */
    @GetMapping("/tenants/{tenant}/databases/{database}/collections")
    public ResponseEntity<ChromaResponse> listCollections(
            @PathVariable String tenant,
            @PathVariable String database) {
        try {
            Map<String, Object> result = chromaDBService.listCollections(tenant, database);
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to list collections: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Fork collection
     * POST /api/chroma/tenants/{tenant}/databases/{database}/collections/{sourceCollectionName}/fork
     */
    @PostMapping("/tenants/{tenant}/databases/{database}/collections/{sourceCollectionName}/fork")
    public ResponseEntity<ChromaResponse> forkCollection(
            @PathVariable String tenant,
            @PathVariable String database,
            @PathVariable String sourceCollectionName,
            @RequestParam String newName) {
        try {
            if (newName == null || newName.trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse("BAD_REQUEST", "newName query parameter is required", false);
                return ResponseEntity.badRequest().body(response);
            }

            Map<String, Object> result = chromaDBService.forkCollection(tenant, database, sourceCollectionName, newName.trim());
            boolean success = (boolean) result.getOrDefault("success", false);

            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to fork collection: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Insert texts với tenant/database/collection context
     * POST /api/chroma/insert-with-context
     * Embeddings sẽ được tự động tính toán từ texts nếu không được cung cấp
     */
    @PostMapping("/insert-with-context")
    public ResponseEntity<ChromaResponse> insertTextsWithContext(@RequestBody InsertRequest request) {
        try {
            // Validation
            if (request.getTenant() == null || request.getTenant().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse("BAD_REQUEST", "Tenant is required", false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getDatabase() == null || request.getDatabase().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse("BAD_REQUEST", "Database is required", false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getCollection() == null || request.getCollection().trim().isEmpty()) {
                ChromaResponse response = new ChromaResponse("BAD_REQUEST", "Collection is required", false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getTexts() == null || request.getTexts().isEmpty()) {
                ChromaResponse response = new ChromaResponse("BAD_REQUEST", "Texts list is required and cannot be empty", false);
                return ResponseEntity.badRequest().body(response);
            }

            // Xác định embeddings: sử dụng embeddings từ request hoặc tự động tính toán
            List<List<Double>> embeddings = request.getEmbeddings();
            boolean autoComputed = false;

            if (embeddings == null || embeddings.isEmpty()) {
                // Tự động tính toán embeddings từ texts
                embeddings = embeddingService.computeEmbeddings(request.getTexts());
                autoComputed = true;
                System.out.println("Auto-computed embeddings for " + request.getTexts().size() + " texts (dimension: " + embeddingService.getDefaultDimension() + ")");
            } else {
                // Validation cho embeddings nếu được cung cấp thủ công
                if (embeddings.size() != request.getTexts().size()) {
                    ChromaResponse response = new ChromaResponse("BAD_REQUEST",
                            "Number of embeddings (" + embeddings.size() +
                                    ") must match number of texts (" + request.getTexts().size() + ")", false);
                    return ResponseEntity.badRequest().body(response);
                }

                for (int i = 0; i < embeddings.size(); i++) {
                    List<Double> embedding = embeddings.get(i);
                    if (embedding == null || embedding.isEmpty()) {
                        ChromaResponse response = new ChromaResponse("BAD_REQUEST",
                                "Embedding at index " + i + " is null or empty", false);
                        return ResponseEntity.badRequest().body(response);
                    }
                }
            }

            Map<String, Object> result = chromaDBService.insertTextsWithContext(
                    request.getTenant().trim(),
                    request.getDatabase().trim(),
                    request.getCollection().trim(),
                    request.getTexts(),
                    request.getIds(),
                    embeddings
            );

            if (autoComputed) {
                result.put("embeddingsAutoComputed", true);
                result.put("embeddingDimension", embeddingService.getDefaultDimension());
            }

            boolean success = (boolean) result.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );

            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to insert texts with context: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Search texts với tenant/database/collection context
     * POST /api/chroma/search-with-context
     * Embeddings tự động tính toán từ queryText
     * <p>
     * Request body:
     * {
     * "tenant": "my_tenant",
     * "database": "my_database",
     * "collection": "my_collection",
     * "queryText": "search query",
     * "nResults": 5
     * }
     */
    @PostMapping("/search-with-context")
    public ResponseEntity<ResponseVectorSearchDTO> searchTextsWithContext(@RequestBody InsertRequest request) {
        try {
            // Validation
            if (request.getTenant() == null || request.getTenant().trim().isEmpty()) {
                ResponseVectorSearchDTO response = new ResponseVectorSearchDTO("BAD_REQUEST", "Tenant is required", null, false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getDatabase() == null || request.getDatabase().trim().isEmpty()) {
                ResponseVectorSearchDTO response = new ResponseVectorSearchDTO("BAD_REQUEST", "Database is required", null, false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getCollection() == null || request.getCollection().trim().isEmpty()) {
                ResponseVectorSearchDTO response = new ResponseVectorSearchDTO("BAD_REQUEST", "Collection is required", null, false);
                return ResponseEntity.badRequest().body(response);
            }

            if (request.getQueryText() == null || request.getQueryText().trim().isEmpty()) {
                ResponseVectorSearchDTO response = new ResponseVectorSearchDTO("BAD_REQUEST", "Query text is required", null, false);
                return ResponseEntity.badRequest().body(response);
            }

            int nResults = (request.getNResults() != null && request.getNResults() > 0) ? request.getNResults() : 5;

            VectorDBSearchable searchable = query -> {
                Embedding queryEmbedding = embeddingModel.embed(query).content();
                EmbeddingSearchRequest embeddingSearchRequest = EmbeddingSearchRequest.builder()
                        .queryEmbedding(queryEmbedding)
                        .maxResults(VectorDBSearchable.MAX_RESULT)
                        .build();
                return embeddingStore.search(embeddingSearchRequest).matches();
            };
            List<EmbeddingMatch<TextSegment>> result = searchable.searchInVectorDB(request.getQueryText());

            var resultDTO = result.stream().map(match ->new EmbeddingMatchDTO(match.score(),
                    new TextSegmentDTO(match.embedded().text(), match.embedded().metadata().toMap()))).toList();
            boolean success = !result.isEmpty();
//            ChromaResponse response = new ChromaResponse(
//                    success ? "OK" : "ERROR",
//                    "message",
//                    result,
//                    success
//            );

            ResponseVectorSearchDTO response = new ResponseVectorSearchDTO(
                    success ? "OK" : "ERROR",
                    "Search completed with " + result.size() + " results",
                    resultDTO,
                    true
            );
            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            ResponseVectorSearchDTO response = new ResponseVectorSearchDTO(
                    "ERROR",
                    "Failed to search texts with context: " + e.getMessage(),
                    null,
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Endpoint: Lấy records từ collection với phân trang
     * GET /api/chroma/tenants/{tenant}/databases/{database}/collections/{collectionName}/records?limit=50&offset=0
     */
    @GetMapping("/tenants/{tenant}/databases/{database}/collections/{collectionName}/records")
    public ResponseEntity<ChromaResponse> getCollectionRecords(
            @PathVariable String tenant,
            @PathVariable String database,
            @PathVariable String collectionName,
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(defaultValue = "0") int offset) {
        try {
            Map<String, Object> result = chromaDBService.getCollectionRecords(tenant, database, collectionName, limit, offset);
            boolean success = (boolean) result.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );
            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ChromaResponse("ERROR", "Failed to get records: " + e.getMessage(), false));
        }
    }

    /**
     * Endpoint: Xóa records theo danh sách IDs
     * DELETE /api/chroma/tenants/{tenant}/databases/{database}/collections/{collectionName}/records
     * Body: { "ids": ["id1", "id2", ...] }
     */
    @DeleteMapping("/tenants/{tenant}/databases/{database}/collections/{collectionName}/records")
    public ResponseEntity<ChromaResponse> deleteCollectionRecords(
            @PathVariable String tenant,
            @PathVariable String database,
            @PathVariable String collectionName,
            @RequestBody Map<String, List<String>> body) {
        try {
            List<String> ids = body.get("ids");
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(new ChromaResponse("BAD_REQUEST", "ids list is required", false));
            }
            Map<String, Object> result = chromaDBService.deleteRecordsByIds(tenant, database, collectionName, ids);
            boolean success = (boolean) result.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) result.get("message"),
                    result,
                    success
            );
            return success ?
                    ResponseEntity.ok(response) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ChromaResponse("ERROR", "Failed to delete records: " + e.getMessage(), false));
        }
    }

    /**
     * Endpoint: Tìm DocumentChunk theo khoảng ngày (từ MariaDB)
     * GET /api/chroma/data-management/chunks?from=2026-01-01&to=2026-12-31
     */
    @GetMapping("/data-management/chunks")
    public ResponseEntity<?> getChunksByDateRange(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        try {
            java.time.Instant fromInstant = java.time.LocalDate.parse(from)
                    .atStartOfDay(java.time.ZoneOffset.UTC).toInstant();
            java.time.Instant toInstant = java.time.LocalDate.parse(to)
                    .atTime(23, 59, 59).atOffset(java.time.ZoneOffset.UTC).toInstant();

            org.springframework.data.domain.Pageable pageable =
                    org.springframework.data.domain.PageRequest.of(page, size);
            org.springframework.data.domain.Page<com.example.demo.batch.model.DocumentChunk> pageResult =
                    documentChuckRepository.findByCreateTimeBetweenOrderByCreateTimeDesc(fromInstant, toInstant, pageable);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("totalElements", pageResult.getTotalElements());
            result.put("totalPages", pageResult.getTotalPages());
            result.put("currentPage", page);
            result.put("data", pageResult.getContent().stream().map(chunk -> {
                Map<String, Object> item = new HashMap<>();
                item.put("id", chunk.getId());
                item.put("sourceFile", chunk.getSourceFile());
                item.put("chunkFileName", chunk.getChunkFileName());
                item.put("chromaVectorId", chunk.getChromaVectorId());
                item.put("status", chunk.getStatus());
                item.put("tokenCount", chunk.getTokenCount());
                item.put("createTime", chunk.getCreateTime() != null ? chunk.getCreateTime().toString() : null);
                item.put("lastUpdated", chunk.getLastUpdated() != null ? chunk.getLastUpdated().toString() : null);
                return item;
            }).toList());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Error: " + e.getMessage()));
        }
    }

    /**
     * Endpoint: Xóa DocumentChunk (MariaDB) + vector tương ứng khỏi ChromaDB
     * DELETE /api/chroma/data-management/chunks
     * Params: tenant, database, collectionName
     * Body:   { "ids": [1, 2, 3] }   ← MariaDB DocumentChunk.id
     */
    @DeleteMapping("/data-management/chunks")
    public ResponseEntity<?> deleteChunksAndVectors(
            @RequestParam(defaultValue = "default_tenant") String tenant,
            @RequestParam(defaultValue = "default_database") String database,
            @RequestParam(defaultValue = "legal-documents-dynamic-chunks") String collectionName,
            @RequestBody Map<String, List<Long>> body) {
        try {
            List<Long> ids = body.get("ids");
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("success", false, "message", "ids list is required"));
            }

            // 1. Load chunks từ MariaDB
            List<com.example.demo.batch.model.DocumentChunk> chunks =
                    documentChuckRepository.findAllById(ids);

            // 2. Thu thập chromaVectorId hợp lệ
            List<String> vectorIds = chunks.stream()
                    .map(c -> c.getChromaVectorId())
                    .filter(v -> v != null && !v.isBlank())
                    .distinct()
                    .toList();

            Map<String, Object> result = new HashMap<>();
            int chromaDeleted = 0;

            // 3. Xóa khỏi ChromaDB nếu có vector IDs
            if (!vectorIds.isEmpty()) {
                Map<String, Object> chromaResult =
                        chromaDBService.deleteRecordsByIds(tenant, database, collectionName, vectorIds);
                boolean chromaOk = (boolean) chromaResult.getOrDefault("success", false);
                if (chromaOk) {
                    chromaDeleted = vectorIds.size();
                } else {
                    result.put("chromaWarning", "ChromaDB: " + chromaResult.get("message"));
                }
            }

            // 4. Xóa khỏi MariaDB
            documentChuckRepository.deleteAllById(ids);

            result.put("success", true);
            result.put("message", "Đã xóa " + ids.size() + " bản ghi (DB) và " + chromaDeleted + " vector (ChromaDB)");
            result.put("dbDeleted", ids.size());
            result.put("chromaDeleted", chromaDeleted);
            result.put("noVectorCount", ids.size() - chunks.stream().filter(c -> c.getChromaVectorId() != null && !c.getChromaVectorId().isBlank()).count());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("success", false, "message", "Lỗi khi xóa: " + e.getMessage()));
        }
    }
}
