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

import com.example.demo.model.dto.BatchJobFileDTO;
import com.example.demo.service.IngestManagementService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for ingest file management.
 * Provides endpoints to search, start, and clear ingest jobs.
 */
@RestController
@RequestMapping("/v1/ingest")
@Slf4j
public class IngestController {

    @Autowired
    private IngestManagementService ingestManagementService;

    /**
     * Get ingest statistics - summary of all statuses.
     * 
     * Example:
     * GET /v1/ingest/statistics
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics() {
        log.info("Get statistics request");
        
        try {
            var stats = ingestManagementService.getIngestStatistics();
            var response = new HashMap<String, Object>();
            response.put("success", true);
            response.put("data", stats);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting statistics: {}", e.getMessage(), e);
            var response = new HashMap<String, Object>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Search ingest files by status with pagination.
     * 
     * Query Parameters:
     * - status: ALL, NULL, PENDING, COMPLETED, FAILED, PROCESSING (default: ALL)
     * - page: page number (default: 1)
     * - pageSize: items per page (default: 20)
     * 
     * Example:
     * GET /v1/ingest/search?status=PENDING&page=1&pageSize=20
     */
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchIngestFiles(
            @RequestParam(defaultValue = "ALL") String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int pageSize,
            @RequestParam(required = false) String caseType,
            @RequestParam(required = false) String fileName) {

        log.info("Search request: status={}, page={}, pageSize={}, caseType={}, fileName={}", status, page, pageSize, caseType, fileName);

        try {
            List<BatchJobFileDTO> files = ingestManagementService.searchIngestFiles(status, page, pageSize, fileName);
            int total = ingestManagementService.getTotalCount(status, fileName);
            int totalPages = (total + pageSize - 1) / pageSize;
            
            var response = new HashMap<String, Object>();
            response.put("success", true);
            response.put("data", files);
            response.put("pagination", Map.of(
                    "page", page,
                    "pageSize", pageSize,
                    "total", total,
                    "totalPages", totalPages
            ));
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error searching ingest files: {}", e.getMessage(), e);
            var response = new HashMap<String, Object>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Get a single ingest file by ID.
     * 
     * Example:
     * GET /v1/ingest/12345
     */
    @GetMapping("/{fileId}")
    public ResponseEntity<Map<String, Object>> getIngestFile(@PathVariable Long fileId) {
        log.info("Get ingest file request: fileId={}", fileId);
        
        try {
            BatchJobFileDTO file = ingestManagementService.getIngestFileById(fileId);
            var response = new HashMap<String, Object>();
            response.put("success", true);
            response.put("data", file);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error getting ingest file {}: {}", fileId, e.getMessage(), e);
            var response = new HashMap<String, Object>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Start an ingest job - set status to PENDING and clear related fields.
     * 
     * Example:
     * POST /v1/ingest/12345/start
     */
    @PostMapping("/{fileId}/start")
    public ResponseEntity<Map<String, Object>> startIngestJob(@PathVariable Long fileId) {
        log.info("Start ingest job request: fileId={}", fileId);
        
        try {
            BatchJobFileDTO updatedFile = ingestManagementService.startIngestJob(fileId);
            var response = new HashMap<String, Object>();
            response.put("success", true);
            response.put("message", "Ingest job started successfully");
            response.put("data", updatedFile);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error starting ingest job {}: {}", fileId, e.getMessage(), e);
            var response = new HashMap<String, Object>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Clear an ingest job - reset all fields to NULL.
     * 
     * Example:
     * POST /v1/ingest/12345/clear
     */
    @PostMapping("/{fileId}/clear")
    public ResponseEntity<Map<String, Object>> clearIngestJob(@PathVariable Long fileId) {
        log.info("Clear ingest job request: fileId={}", fileId);
        
        try {
            BatchJobFileDTO clearedFile = ingestManagementService.clearIngestJob(fileId);
            var response = new HashMap<String, Object>();
            response.put("success", true);
            response.put("message", "Ingest job cleared successfully");
            response.put("data", clearedFile);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error clearing ingest job {}: {}", fileId, e.getMessage(), e);
            var response = new HashMap<String, Object>();
            response.put("success", false);
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}
