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

package com.example.demo.batch.service;

import com.example.demo.batch.model.BatchFileStatus;
import com.example.demo.batch.model.BatchJobExecution;
import com.example.demo.batch.model.BatchJobFile;
import com.example.demo.batch.model.BatchJobInstance;
import com.example.demo.repository.BatchJobFileRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@Slf4j
public class BatchJobFileService {
    @Autowired
    private BatchJobFileRepository batchJobFileRepository;
    @Autowired
    private JobRepository jobRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public BatchJobFile updateStatus(Long id, String newStatus, String message) {
        var record = batchJobFileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Record not found: " + id));
        record.setStatus(newStatus);
        record.setMessage(message);
        record.setLastUpdated(Instant.now());
        return batchJobFileRepository.save(record);
    }
    @Transactional
    public List<BatchJobFile> saveAll(List<BatchJobFile> batchJobFileList) {
        return batchJobFileRepository.saveAll(batchJobFileList);
    }
    @Transactional
    public List<BatchJobFile> insertAll(List<BatchJobFile> batchJobFileList,
                                        Long jobInstanceId, Long jobExecutionId) {
        //Verifying job instance and job execution exists
        var jobInstance = jobRepository.getJobInstance(jobInstanceId);
        assert jobInstance != null;
        var jobExecution = jobRepository.getJobExecution(jobExecutionId);
        assert jobExecution != null;

        //Init object for batch job instance and job execution
        var instance = new BatchJobInstance();
        instance.setId(jobInstance.getId());
        instance.setJobName(jobInstance.getJobName());
        var excution = new BatchJobExecution();
        excution.setId(jobExecution.getId());

        //Add more status and message
        //Remove all file with blank filename and set status to pending
        var cleanBatch = batchJobFileList.stream()
                .filter(item -> !item.getFilename().isBlank())
                .peek(file -> {
                    file.setStatus(BatchFileStatus.PENDING.name());
                    file.setMessage("File is pending for processing");
                    file.setCreateTime(Instant.now());
                    file.setLastUpdated(Instant.now());
                    file.setBathJobInstance(instance);
                    file.setBathJobExecution(excution);
                }).toList();
        return batchJobFileRepository.saveAll(cleanBatch);
    }
}
