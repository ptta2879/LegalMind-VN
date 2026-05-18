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
import com.example.demo.model.dto.JobExecutionDTO;
import com.example.demo.service.imple.BatchJobService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.job.parameters.InvalidJobParametersException;
import org.springframework.batch.core.launch.JobExecutionAlreadyRunningException;
import org.springframework.batch.core.launch.JobExecutionNotRunningException;
import org.springframework.batch.core.launch.JobInstanceAlreadyCompleteException;
import org.springframework.batch.core.launch.JobRestartException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for triggering batch jobs
 * Provides endpoints to start, stop, restart, and monitor batch jobs
 */
@RestController
@RequestMapping("/v1/batch")
@Slf4j
public class BatchJobController {

    @Autowired
    private BatchJobService service;

    @GetMapping("/status")
    public String monitorBatchJob() {
        return "Batch job is running smoothly!";
    }

    @PostMapping("/start")
    public ResponseEntity<Map<String, String>> startBatchJob(@RequestBody Map<String, String> executionId) {
        var response = new HashMap<String, String>();
        try {
            var status = service.executeBatchJob(executionId);
            response.put("JobName", "judgmentJob");
            response.put("Status", status.toString());
            return ResponseEntity.ok(response);
        } catch (JobInstanceAlreadyCompleteException | JobExecutionAlreadyRunningException |
                 JobRestartException | InvalidJobParametersException e) {
            response.put("error", e.getMessage());
            log.error("Failed to start batch job: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * Start the scanPdfFileJob – reads PDFs with Tika, chunks content, stores in DocumentChuck
     */
    @PostMapping("/start-scan")
    public ResponseEntity<Map<String, String>> startScanPdfJob() {
        var response = new HashMap<String, String>();
        try {
            var status = service.executeScanPdfFileJob();
            response.put("JobName", "scanPdfFileJob");
            response.put("Status", status.toString());
            return ResponseEntity.ok(response);
        } catch (JobInstanceAlreadyCompleteException | JobExecutionAlreadyRunningException |
                 JobRestartException | InvalidJobParametersException e) {
            response.put("error", e.getMessage());
            log.error("Failed to start scanPdfFileJob: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * List all job executions
     */
    @GetMapping("/jobs")
    public ResponseEntity<List<JobExecutionDTO>> listJobs() {
        return ResponseEntity.ok(service.listAllExecutions());
    }

    /**
     * Get files associated with a specific job execution
     */
    @GetMapping("/jobs/{executionId}/files")
    public ResponseEntity<List<BatchJobFileDTO>> getJobFiles(@PathVariable long executionId) {
        return ResponseEntity.ok(service.getFilesByExecutionId(executionId));
    }

    /**
     * Stop a running job execution
     */
    @PostMapping("/stop")
    public ResponseEntity<Map<String, String>> stopJob(@RequestBody long executionId) {
        var response = new HashMap<String, String>();
        try {
            boolean stopped = service.stopJob(executionId);
            response.put("executionId", String.valueOf(executionId));
            response.put("status", stopped ? "STOPPING" : "STOP_REQUESTED");
            response.put("message", "Stop signal sent successfully");
            return ResponseEntity.ok(response);
        } catch (JobExecutionNotRunningException e) {
            response.put("error", "Job execution is not currently running");
            log.error("Error stop bath: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(response);
        } catch (IllegalArgumentException e) {
            response.put("error", e.getMessage());
            log.error("Error stop bath: {}", e.getMessage(), e);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Restart a failed or stopped job execution
     */
    @PostMapping("/restart")
    public ResponseEntity<Map<String, String>> restartJob(@RequestBody long executionId) {
        var response = new HashMap<String, String>();
        try {
            var jobExecution = service.restartJob(executionId);
            response.put("executionId", String.valueOf(jobExecution.getId()));
            response.put("status", jobExecution.getStatus().name());
            response.put("message", "Job restarted successfully");
            return ResponseEntity.ok(response);
        } catch (JobExecutionAlreadyRunningException e) {
            response.put("error", "Job execution is already running");
            log.error("Error restart bath: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(response);
        } catch (IllegalArgumentException e) {
            response.put("error", e.getMessage());
            log.error("Error restart bath: {}", e.getMessage(), e);
            return ResponseEntity.notFound().build();
        }
    }
}
