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

package com.example.demo.batch;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for batch jobs
 * Bind properties from application.yml with prefix "batch"
 */
@Configuration
@EnableConfigurationProperties
@ConfigurationProperties(prefix = "batch")
@Getter
@Setter
public class BatchProperties {

    private Integer chunkSize = 10;
    private Integer maxPoolSize = 5;
    private Boolean skipHeader = false;
    private Integer concurrencyLimit = 10;
    private Integer gridSize = 10;
    
}

