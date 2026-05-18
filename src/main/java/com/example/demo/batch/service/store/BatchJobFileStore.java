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
import lombok.Getter;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Getter
@Component
public class BatchJobFileStore {
    private final Map<Long, List<BatchJobFile>> cacheFileStatus = new ConcurrentHashMap<>();


    public void addAll(Long jobExecutionId, List<BatchJobFile> list){
        cacheFileStatus
                .computeIfAbsent(jobExecutionId, k -> new CopyOnWriteArrayList<>())
                .addAll(list);
    }
    public void add(Long jobExecutionId, BatchJobFile batchJobFile){
        cacheFileStatus
                .computeIfAbsent(jobExecutionId, k -> new CopyOnWriteArrayList<>())
                .add(batchJobFile);
    }
    public List<BatchJobFile> get(Long jobExecutionId){
        return cacheFileStatus.getOrDefault(jobExecutionId, new CopyOnWriteArrayList<>());
    }
    public List<BatchJobFile> getStatusPending(Long jobExecutionId){
        var listPending = cacheFileStatus.get(jobExecutionId);
        return listPending
                .stream()
                .filter(f -> BatchFileStatus.PENDING.name().equals(f.getStatus()))
                .toList();
    }

    public void clear(Long jobExecutionId){
        cacheFileStatus.remove(jobExecutionId);
    }
    public void replaceAll(Long jobExecutionId, List<BatchJobFile> list){
        cacheFileStatus.put(jobExecutionId, new CopyOnWriteArrayList<>(list));
    }
    public void updateItems(Long jobExecutionId, List<BatchJobFile> list){
        if (list == null || list.isEmpty()) return;
        List<BatchJobFile> batchJobFiles = cacheFileStatus.get(jobExecutionId);
        if(batchJobFiles == null){
            cacheFileStatus.put(jobExecutionId, new CopyOnWriteArrayList<>(list));
            return;
        }
        Map<Long, BatchJobFile> existingById = batchJobFiles.stream()
                .filter(f -> f.getId() != null)
                .collect(Collectors.toMap(BatchJobFile::getId, f -> f));
        list.forEach(incoming -> {
            BatchJobFile existing = existingById.get(incoming.getId());
            if (existing != null) {
                existing.setStatus(incoming.getStatus());
                existing.setMessage(incoming.getMessage());
                existing.setLastUpdated(incoming.getLastUpdated());
            } else {
                batchJobFiles.add(incoming);
            }
        });
    }
    public void updateItem(Long jobExecutionId,@Nonnull BatchJobFile batchJobFile){
        if (batchJobFile.getId() == null) return;
        List<BatchJobFile> batchJobFiles = cacheFileStatus.get(jobExecutionId);
        if(batchJobFiles == null){
            cacheFileStatus.put(jobExecutionId, new CopyOnWriteArrayList<>(List.of(batchJobFile)));
            return;
        }
        batchJobFiles.stream()
                .filter(f -> f.getId().equals(batchJobFile.getId()))
                .findFirst()
                .ifPresent(existing -> {
                    existing.setStatus(batchJobFile.getStatus());
                    existing.setMessage(batchJobFile.getMessage());
                    existing.setLastUpdated(batchJobFile.getLastUpdated());
                });
    }
}
