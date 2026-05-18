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

package com.example.demo.config.quartz;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.quartz.DisallowConcurrentExecution;
import org.quartz.JobDataMap;
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;
import org.springframework.batch.core.configuration.JobRegistry;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.parameters.JobParametersBuilder;
import org.springframework.batch.core.launch.JobOperator;
import org.springframework.scheduling.quartz.QuartzJobBean;

import java.time.LocalDateTime;
import java.util.Optional;

@Slf4j
@DisallowConcurrentExecution
@RequiredArgsConstructor
public class QuartzJobLauncher extends QuartzJobBean {
    private final JobOperator jobOperator;
    private final JobRegistry jobRegistry;
    @Override
    protected void executeInternal(JobExecutionContext context) throws JobExecutionException {
        JobDataMap dataMap = context.getMergedJobDataMap();
        String jobName = dataMap.getString("jobName"); // e.g. "scanPdfFileJob" or "judgmentJob"
        log.info("Quartz triggered job: {}", jobName);
        Optional<Job> jobOptional = Optional.ofNullable(jobRegistry.getJob(jobName));
        var params = new JobParametersBuilder()
                .addLong("run.id", System.currentTimeMillis(), true)
                .addString("schedule.date", LocalDateTime.now().toString(), false)
                .toJobParameters();

        try {
            jobOperator.start(jobOptional.orElseThrow(()->
                    new IllegalStateException("Cannot find any Spring Batch Job with name: " + jobName)), params);
        } catch (Exception e) {
            // log and handle exceptions (JobExecutionAlreadyRunningException, etc.)
            throw new RuntimeException("Failed to run job: " + jobName, e);
        }
    }
}
