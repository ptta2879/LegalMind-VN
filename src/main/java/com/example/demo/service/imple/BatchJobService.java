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

import com.example.demo.repository.BatchJobFileRepository;
import com.example.demo.model.dto.BatchJobFileDTO;
import com.example.demo.model.dto.JobExecutionDTO;
import jakarta.annotation.Nonnull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.BatchStatus;
import org.springframework.batch.core.configuration.JobRegistry;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.job.parameters.InvalidJobParametersException;
import org.springframework.batch.core.job.parameters.JobParametersBuilder;
import org.springframework.batch.core.launch.*;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
public class BatchJobService {

    @Autowired
    private JobOperator jobOperator;
    @Autowired
    private JobRegistry jobRegistry;
    @Autowired
    private JobRepository jobRepository;
    @Autowired
    private BatchJobFileRepository batchJobFileRepository;

    /**
     * Get all files associated with a job execution.
     */
    public List<BatchJobFileDTO> getFilesByExecutionId(long executionId) {
        return batchJobFileRepository.findByBathJobExecution_IdOrderByIdAsc(executionId)
                .stream()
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
     * Execute a batch job with the given file names.
     */
    public BatchStatus executeBatchJob(@Nonnull Map<String, String> executionId)
            throws JobInstanceAlreadyCompleteException,
            JobExecutionAlreadyRunningException, JobRestartException, InvalidJobParametersException {
        log.info("Starting batch job execution...");


        var jobParameters = new JobParametersBuilder()
                .addString("run.id", String.valueOf(System.currentTimeMillis()), true)
                .addString("schedule.date", LocalDateTime.now().toString(), false)
                .addLong("execution.id", Long.valueOf(executionId.get("executionId")))
                .toJobParameters();

        JobExecution jobExecution = jobOperator
                .start(Objects.requireNonNull(jobRegistry.getJob("judgmentJob")), jobParameters);
        log.info("Batch job submits completed: " + jobExecution.getStatus());

        return jobExecution.getStatus();
    }

    /**
     * Execute the scanPdfFileJob – reads PDFs with Tika, chunks, and stores in DocumentChuck.
     */
    public BatchStatus executeScanPdfFileJob()
            throws JobInstanceAlreadyCompleteException,
            JobExecutionAlreadyRunningException, JobRestartException, InvalidJobParametersException {
        log.info("Starting scanPdfFileJob execution...");



        var jobParameters = new JobParametersBuilder()
                .addString("run.id", String.valueOf(System.currentTimeMillis()), true)
                .addString("schedule.date", LocalDateTime.now().toString(), false)
                .toJobParameters();

        JobExecution jobExecution = jobOperator
                .start(Objects.requireNonNull(jobRegistry.getJob("scanPdfFileJob")), jobParameters);
        log.info("scanPdfFileJob submitted: {}", jobExecution.getStatus());

        return jobExecution.getStatus();
    }

    /**
     * List all job executions across all job names.
     */
    public List<JobExecutionDTO> listAllExecutions() {
        var result = new ArrayList<JobExecutionDTO>();
        //Get all job names from the repository and iterate through them to retrieve job instances and their executions
        jobRepository.getJobNames().forEach(item -> {
            try {
                //Get all Job instances for the current job name
                // and iterate through them to retrieve their executions
                jobRepository.getJobInstances(item, 0,
                                Long.valueOf(jobRepository.getJobInstanceCount(item)).intValue())
                        .forEach(itemJobInstance -> {
                            //Get all Job executions for the current job instance
                            // and add them to the result list as JobExecutionDTO objects
                            jobRepository.getJobExecutions(itemJobInstance)
                                    .forEach(itemExcution -> {
                                        result.add(new JobExecutionDTO(
                                                itemExcution.getId(),
                                                item,
                                                itemExcution.getStatus().name(),
                                                itemExcution.getCreateTime(),
                                                itemExcution.getStartTime(),
                                                itemExcution.getEndTime()
                                        ));
                                    });
                        });
            } catch (NoSuchJobException e) {
                log.error("Failed to retrieve job instances for job: {}", item, e);
                throw new RuntimeException(e);
            }
        });
        return result.stream()
                .sorted(Comparator.comparing(JobExecutionDTO::executionId).reversed())
                .toList();
    }

    /**
     * Stop a running job execution.
     */
    public boolean stopJob(long executionId) throws JobExecutionNotRunningException {
        JobExecution execution = jobRepository.getJobExecution(executionId);
        if (execution == null) {
            throw new IllegalArgumentException("No job execution found with id: " + executionId);
        }
        log.info("Stopping job execution: " + executionId);
        return jobOperator.stop(execution);
    }

    /**
     * Restart (recover) a failed or stopped job execution.
     */
    public JobExecution restartJob(long executionId) throws JobExecutionAlreadyRunningException {
        JobExecution execution = jobRepository.getJobExecution(executionId);
        if (execution == null) {
            throw new IllegalArgumentException("No job execution found with id: " + executionId);
        }
        log.info("Restarting job execution: " + executionId);
        return jobOperator.recover(execution);
    }
}
