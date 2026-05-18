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

package com.example.demo.config;

import org.springframework.boot.task.ThreadPoolTaskExecutorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.VirtualThreadTaskExecutor;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.time.Duration;
import java.util.concurrent.Executor;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.ThreadPoolExecutor;

@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean(name = "asyncTaskExecutorVirtual")
    public Executor asyncTask() {
        return new VirtualThreadTaskExecutor("Async_Task-");
    }

    @Bean(name = "rescoringTask")
    public Executor rescoringTaskExecutor() {
        int numberOfCores = Runtime.getRuntime().availableProcessors();
        return new ThreadPoolTaskExecutorBuilder()
                .corePoolSize(numberOfCores)
                .maxPoolSize(numberOfCores + 1)
                .queueCapacity(500)
                .threadNamePrefix("Rescoring_task-")
                .keepAlive(Duration.ofSeconds(10))
                .customizers(executor -> executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy()))
                .build();
    }
}
