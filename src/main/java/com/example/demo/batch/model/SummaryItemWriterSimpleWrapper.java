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

package com.example.demo.batch.model;

import java.util.Map;

public record SummaryItemWriterSimpleWrapper(Long batchJobFileId, String fileName, String answer, String geminiId, String status, String errorMessage) {
    // Convenience constructor for successful items
    public SummaryItemWriterSimpleWrapper(Long batchJobFileId, String fileName, String answer, String geminiId) {
        this(batchJobFileId, fileName, answer, geminiId, "SUCCESS", null);
    }
    
    // Constructor for failed items
    public static SummaryItemWriterSimpleWrapper failed(Long batchJobFileId, String fileName, String errorMessage) {
        return new SummaryItemWriterSimpleWrapper(batchJobFileId, fileName, null, null, "FAILED", errorMessage);
    }
    
    public boolean isSuccess() {
        return "SUCCESS".equals(status);
    }
}
