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

package com.example.demo.service;

import com.example.demo.batch.model.BatchJobFile;
import com.example.demo.model.dto.BatchJobFileDTO;
import com.example.demo.repository.BatchJobFileRepository;
import jakarta.annotation.Nonnull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

@Service
@Slf4j
public class IngestManagementService {

    @Autowired
    private BatchJobFileRepository batchJobFileRepository;

    /**
     * Search BATCH_JOB_FILES with filtering by status and optional fileName LIKE.
     * Status values: ALL, NULL, PENDING, COMPLETED, FAILED, PROCESSING
     * fileName: already wrapped with %% by frontend (e.g. "%keyword%")
     */
    public List<BatchJobFileDTO> searchIngestFiles(@Nonnull String status, int page, int pageSize, String fileName) {
        log.info("Searching ingest files with status: {}, fileName: {}", status, fileName);

        Pageable pageable = PageRequest.of(page - 1, pageSize);
        Page<BatchJobFile> pageResult;

        boolean hasFileName = fileName != null && !fileName.isBlank();

        if ("ALL".equalsIgnoreCase(status)) {
            pageResult = hasFileName
                    ? batchJobFileRepository.findByFilenameLikeOrderByLastUpdatedDesc(fileName, pageable)
                    : batchJobFileRepository.findAllByOrderByLastUpdatedDesc(pageable);
        } else if ("NULL".equalsIgnoreCase(status)) {
            pageResult = hasFileName
                    ? batchJobFileRepository.findByFilenameLikeAndStatusIsNull(fileName, pageable)
                    : batchJobFileRepository.findByStatusIsNullOrderByLastUpdatedDesc(pageable);
        } else {
            pageResult = hasFileName
                    ? batchJobFileRepository.findByFilenameLikeAndStatus(fileName, status, pageable)
                    : batchJobFileRepository.findByStatusOrderByLastUpdatedDesc(status, pageable);
        }

        return pageResult.getContent().stream()
                .map(f -> new BatchJobFileDTO(
                        f.getId(),
                        f.getFilename(),
                        f.getStatus(),
                        f.getMessage(),
                        f.getCreateTime(),
                        f.getLastUpdated()
                ))
                .toList();
    }

    /**
     * Get total count of files for pagination, with optional fileName LIKE filter.
     */
    public int getTotalCount(@Nonnull String status, String fileName) {
        boolean hasFileName = fileName != null && !fileName.isBlank();
        if ("ALL".equalsIgnoreCase(status)) {
            return hasFileName
                    ? (int) batchJobFileRepository.countByFilenameLike(fileName)
                    : (int) batchJobFileRepository.count();
        } else if ("NULL".equalsIgnoreCase(status)) {
            return hasFileName
                    ? (int) batchJobFileRepository.countByFilenameLikeAndStatusIsNull(fileName)
                    : (int) batchJobFileRepository.countByStatusIsNull();
        } else {
            return hasFileName
                    ? (int) batchJobFileRepository.countByFilenameLikeAndStatus(fileName, status)
                    : (int) batchJobFileRepository.countByStatus(status);
        }
    }

    /**
     * Start an ingest job - update status to PENDING and clear related fields.
     * 
     * UPDATE BATCH_JOB_FILES
     * SET STATUS='PENDING', MESSAGE=NULL, BATCH_JOB_INSTANCE_ID=NULL, CREATE_TIME=NULL,
     *     LAST_UPDATED='2026-04-30 13:10:00.546', BATCH_JOB_EXECUTION_ID=NULL,
     *     SUMMARIZING_STATUS=NULL, GEMINI_BATCH_ID=NULL, TXT_STATUS=NULL, TXT_FILENAME=NULL
     * WHERE ID=64622;
     */
    @Transactional
    public BatchJobFileDTO startIngestJob(Long fileId) {
        log.info("Starting ingest job for file ID: {}", fileId);
        
        BatchJobFile file = batchJobFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found with ID: " + fileId));
        
        // Reset all fields as per requirement
        file.setStatus("PENDING");
        file.setMessage(null);
        file.setBathJobInstance(null);
        file.setCreateTime(null);
        file.setLastUpdated(Instant.now());
        file.setBathJobExecution(null);
        file.setSummarizingStatus(null);
        file.setGeminiBatchId(null);
        file.setTxtStatus(null);
        file.setTxtFilename(null);
        
        BatchJobFile updatedFile = batchJobFileRepository.save(file);
        log.info("Ingest job started for file ID: {} with status: PENDING", fileId);
        
        return new BatchJobFileDTO(
                updatedFile.getId(),
                updatedFile.getFilename(),
                updatedFile.getStatus(),
                updatedFile.getMessage(),
                updatedFile.getCreateTime(),
                updatedFile.getLastUpdated()
        );
    }

    /**
     * Clear an ingest job - reset all fields to NULL.
     * 
     * UPDATE BATCH_JOB_FILES
     * SET STATUS=NULL, MESSAGE=NULL, BATCH_JOB_INSTANCE_ID=NULL, CREATE_TIME=NULL,
     *     LAST_UPDATED='2026-04-30 13:10:00.546', BATCH_JOB_EXECUTION_ID=NULL,
     *     SUMMARIZING_STATUS=NULL, GEMINI_BATCH_ID=NULL, TXT_STATUS=NULL, TXT_FILENAME=NULL
     * WHERE ID=64622;
     */
    @Transactional
    public BatchJobFileDTO clearIngestJob(Long fileId) {
        log.info("Clearing ingest job for file ID: {}", fileId);
        
        BatchJobFile file = batchJobFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found with ID: " + fileId));
        
        // Reset all fields to NULL as per requirement
        file.setStatus(null);
        file.setMessage(null);
        file.setBathJobInstance(null);
        file.setCreateTime(null);
        file.setLastUpdated(Instant.now());
        file.setBathJobExecution(null);
        file.setSummarizingStatus(null);
        file.setGeminiBatchId(null);
        file.setTxtStatus(null);
        file.setTxtFilename(null);
        
        BatchJobFile updatedFile = batchJobFileRepository.save(file);
        log.info("Ingest job cleared for file ID: {}", fileId);
        
        return new BatchJobFileDTO(
                updatedFile.getId(),
                updatedFile.getFilename(),
                updatedFile.getStatus(),
                updatedFile.getMessage(),
                updatedFile.getCreateTime(),
                updatedFile.getLastUpdated()
        );
    }

    /**
     * Get a single ingest file by ID.
     */
    public BatchJobFileDTO getIngestFileById(Long fileId) {
        BatchJobFile file = batchJobFileRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found with ID: " + fileId));
        
        return new BatchJobFileDTO(
                file.getId(),
                file.getFilename(),
                file.getStatus(),
                file.getMessage(),
                file.getCreateTime(),
                file.getLastUpdated()
        );
    }

    /**
     * Get summary statistics for ingest files.
     * Uses dedicated count methods for better performance.
     */
    public IngestStatistics getIngestStatistics() {
        log.info("Getting ingest statistics...");
        
        long total = batchJobFileRepository.count();
        long pending = batchJobFileRepository.countByStatus("PENDING");
        long completed = batchJobFileRepository.countByStatus("COMPLETED");
        long failed = batchJobFileRepository.countByStatus("FAILED");
        long processing = batchJobFileRepository.countByStatus("PROCESSING");
        long nullStatus = batchJobFileRepository.countByStatusIsNull();
        
        return new IngestStatistics(total, pending, completed, failed, processing, nullStatus);
    }

    /**
     * Statistics record for ingest files.
     */
    public record IngestStatistics(
            long total,
            long pending,
            long completed,
            long failed,
            long processing,
            long nullStatus
    ) {}
}
