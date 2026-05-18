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
import com.example.demo.batch.model.DocumentChunk;
import dev.langchain4j.data.segment.TextSegment;
import jakarta.annotation.Nonnull;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Component
public class DocumentChunkCache {
    private final ConcurrentMap<Long, ConcurrentMap<String, DocumentChunk>> jobCaches = new ConcurrentHashMap<>();
    private final ConcurrentMap<Long, ConcurrentMap<String, String>> jobChunksStatusDb = new ConcurrentHashMap<>();

    public void cacheStatus(@Nonnull Long jobExecutionId, @Nonnull String chunkFilePath, @Nonnull String status) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(chunkFilePath, "chunkFilePath must not be blank");
        Assert.hasText(status, "status must not be blank");
        jobChunksStatusDb
                .computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>())
                .putIfAbsent(chunkFilePath, status);
    }

    public void updateJobChunksStatusDb(@Nonnull Long jobExecutionId, @Nonnull String chunkFilePath, @Nonnull String status) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(chunkFilePath, "chunkFilePath must not be blank");
        Assert.hasText(status, "status must not be blank");
        jobChunksStatusDb.computeIfPresent(jobExecutionId, (jobId, statusMap) -> {
            statusMap.computeIfPresent(chunkFilePath, (name, oldStatus) -> status);
            return statusMap;
        });
    }

    public String getJobChunksStatusDb(@Nonnull Long jobExecutionId, @Nonnull String chunkFilePath) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(chunkFilePath, "chunkFilePath must not be blank");
        return jobChunksStatusDb
                .getOrDefault(jobExecutionId, new ConcurrentHashMap<>())
                .getOrDefault(chunkFilePath, "EMPTY");
    }

    public void addDocumentChunkCache(@Nonnull Long jobExecutionId, @Nonnull DocumentChunk data) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notNull(data, "DocumentChunk data must not be null");
        Assert.hasText(data.getChunkFileName(), "chunkFilePath must not be blank");
        jobCaches.computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>())
                .putIfAbsent(data.getChunkFileName(), data);
    }

    public void clear(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        jobCaches.remove(jobExecutionId);
        jobChunksStatusDb.remove(jobExecutionId);
    }

    public ConcurrentMap<String, DocumentChunk> getCache(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return jobCaches.getOrDefault(jobExecutionId, new ConcurrentHashMap<>());
    }

    public void addAllDocumentChunkCache(@Nonnull Long jobExecutionId, @Nonnull List<DocumentChunk> data) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notEmpty(data, "data list must not be empty");
        ConcurrentMap<String, DocumentChunk> cache = jobCaches.computeIfAbsent(jobExecutionId, k -> new ConcurrentHashMap<>());
        data.forEach(item -> {
            Assert.notNull(item, "DocumentChunk item must not be null");
            Assert.hasText(item.getChunkFilePath(), "chunkFilePath must not be blank");
            cache.putIfAbsent(item.getChunkFilePath(), item);
        });
    }

    public DocumentChunk getDocumentChunk(@Nonnull Long jobExecutionId, @Nonnull String chunkFilePath) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.hasText(chunkFilePath, "chunkFilePath must not be blank");
        return getCache(jobExecutionId).get(chunkFilePath);
    }

    public List<DocumentChunk> getAllDocumentChunks(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return new CopyOnWriteArrayList<>(getCache(jobExecutionId).values());
    }

    public List<DocumentChunk> getStatusProcessing(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        return getCache(jobExecutionId).values().stream()
                .filter(f -> f != null && "PROCESSING".equals(f.getStatus()))
                .sorted(Comparator.comparing(DocumentChunk::getId))
                .toList();
    }

    public void updateItem(@Nonnull Long jobExecutionId, @Nonnull DocumentChunk chunk) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        Assert.notNull(chunk, "DocumentChunk must not be null");
        Assert.hasText(chunk.getChunkFilePath(), "chunkFilePath must not be blank");
        ConcurrentMap<String, DocumentChunk> cache = getCache(jobExecutionId);
        cache.computeIfPresent(chunk.getChunkFilePath(), (fileName, existing) -> {
            existing.setStatus(chunk.getStatus());
            existing.setChromaVectorId(chunk.getChromaVectorId());
            existing.setTokenCount(chunk.getTokenCount());
            existing.setPageStart(chunk.getPageStart());
            existing.setPageEnd(chunk.getPageEnd());
            existing.setLastUpdated(Instant.now());
            return existing;
        });
    }

    public List<DocumentChunk> getStatusCompleted(@Nonnull Long jobExecutionId) {
        Assert.notNull(jobExecutionId, "jobExecutionId must not be null");
        List<DocumentChunk> completedChunks = new ArrayList<>();
        getCache(jobExecutionId).values().forEach(item->{
            if(BatchFileStatus.COMPLETED.name().equals(item.getStatus())){
                completedChunks.add(item);
            }
        });
//        listFile.forEach(filePath -> {
//            var fileName = filePath.metadata().getString("file_name");
//            DocumentChunk chunk = getCache(jobExecutionId).remove(fileName);
//            if (chunk != null && BatchFileStatus.COMPLETED.name().equals(chunk.getStatus())) {
//                completedChunks.add(chunk);
//            }else{
//                getCache(jobExecutionId).put(fileName, chunk);
//            }
//        });
        return completedChunks;
    }
}

