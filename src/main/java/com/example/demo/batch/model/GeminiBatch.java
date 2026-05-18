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

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.List;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "GEMINI_BATCH")
public class GeminiBatch {
    @Id
    @Column(name = "ID", nullable = false)
    private Long id;

    @Column(name = "GOOGLE_ID", nullable = false, length = 250)
    private String googleId;

    @Column(name = "BATCH_NAME", nullable = false, length = 250)
    private String batchName;

    @Column(name = "STATUS", nullable = false, length = 10)
    private String status;

    @Column(name = "SUBMIT_AT")
    private Instant submitAt;

    @Column(name = "COMMIT_AT")
    private Instant commitAt;

    @OneToMany(mappedBy = "geminiBatch", fetch = FetchType.LAZY)
    private List<BatchJobFile> batchJobFiles;

    @OneToMany(mappedBy = "geminiBatch", fetch = FetchType.LAZY)
    private List<SummaryFile> summaryFiles;
}
