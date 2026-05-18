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

package com.example.demo.batch.service.store;

import com.example.demo.batch.model.BatchFileStatus;
import com.example.demo.batch.model.BatchJobFile;
import jakarta.annotation.Nonnull;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class BatchJobFilesCache {
    private final ConcurrentMap<Long, ConcurrentMap<String, BatchJobFile>> jobCaches
            = new ConcurrentHashMap<>();
    private final ConcurrentMap<Long, ConcurrentMap<String, String>> jobFilesSatusDb = new ConcurrentHashMap<>();

    public void cacheStatus(@Nonnull Long jobExecutionId, @Nonnull String fileName, @Nonnull String status) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(fileName, "fileName must not be blank");
        Assert.hasText(status, "status must not be blank");

        jobFilesSatusDb
                .computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>())
                .putIfAbsent(fileName, status);
    }
    // ============ SAFE: Check for null before compute ============
    public void updateJobFilesSatusDb(@Nonnull Long jobExecutionId, @Nonnull String fileName, @Nonnull String status) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(fileName, "fileName must not be blank");
        Assert.hasText(status, "status must not be blank");

        jobFilesSatusDb.computeIfPresent(jobExecutionId, (jobId, statusMap) -> {
            statusMap.computeIfPresent(fileName, (name, oldStatus) -> status);
            return statusMap;
        });
    }
    public String getJobFilesSatusDb(@Nonnull Long jobExecutionId, @Nonnull String fileName) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(fileName, "fileName must not be blank");

        return jobFilesSatusDb
                .getOrDefault(jobExecutionId, new ConcurrentHashMap<>())
                .getOrDefault(fileName, BatchFileStatus.EMPTY.name());
    }
    public void addBatchJobFilesCache(@Nonnull Long jobExecutionId, @Nonnull BatchJobFile data) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notNull(data, "BatchJobFile data must not be null");
        Assert.hasText(data.getFilename(), "filename must not be blank");

        jobCaches.computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>())
                .putIfAbsent(data.getFilename(), data);
    }

    public void clear(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");

        jobCaches.remove(jobExecutionId);
        jobFilesSatusDb.remove(jobExecutionId);
    }
    public ConcurrentMap<String, BatchJobFile> getCache(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return jobCaches.getOrDefault(jobExecutionId, new ConcurrentHashMap<>());
    }


    public void addAllBatchJobFilesCache(@Nonnull Long jobExecutionId, @Nonnull List<BatchJobFile> data) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notEmpty(data, "data list must not be empty");

        ConcurrentMap<String, BatchJobFile> cache = jobCaches.computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>());
        data.forEach(item -> {
            Assert.notNull(item, "BatchJobFile item must not be null");
            Assert.hasText(item.getFilename(), "filename must not be blank");
            cache.putIfAbsent(item.getFilename(), item);
        });
    }
    public BatchJobFile getBatchJobFile(@Nonnull Long jobExecutionId, @Nonnull String fileName) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(fileName, "fileName must not be blank");

        return getCache(jobExecutionId).get(fileName);
    }
    public List<BatchJobFile> getAllBatchJobFiles(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return new CopyOnWriteArrayList<>(getCache(jobExecutionId).values());
    }
    public List<BatchJobFile> getStatusProcessing(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return getCache(jobExecutionId).values().stream()
                .filter(f -> f != null && BatchFileStatus.PROCESSING.name().equals(f.getStatus()))
                .sorted(Comparator.comparing(BatchJobFile::getId))
                .toList();
    }
    public void updateItem(@Nonnull Long jobExecutionId, @Nonnull BatchJobFile file) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notNull(file, "BatchJobFile must not be null");
        Assert.hasText(file.getFilename(), "filename must not be blank");

        ConcurrentMap<String, BatchJobFile> cache = getCache(jobExecutionId);
        cache.computeIfPresent(file.getFilename(), (fileName, existing) -> {
            existing.setStatus(file.getStatus());
            existing.setMessage(file.getMessage());
            existing.setLastUpdated(Instant.now());
            return existing;
        });
    }

    public List<BatchJobFile> getStatusCompleted(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return getCache(jobExecutionId).values().stream()
                .filter(f -> f != null && BatchFileStatus.COMPLETED.name().equals(f.getStatus()))
                .toList();
    }
}
