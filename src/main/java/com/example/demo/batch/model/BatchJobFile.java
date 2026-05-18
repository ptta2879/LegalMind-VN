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
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.NotFound;
import org.hibernate.annotations.NotFoundAction;

import java.time.Instant;

@Getter
@Setter
@Entity
@Builder
@Table(name = "BATCH_JOB_FILES")
@NoArgsConstructor
@AllArgsConstructor
public class BatchJobFile {
    @Id
    @Column(name = "ID", nullable = false)
    private Long id;

    @Column(name = "FILENAME", nullable = false, length = 500)
    private String filename;

    @Column(name = "STATUS", nullable = false, length = 10)
    private String status;

    @Column(name = "MESSAGE", length = 2500)
    private String message;

    @Column(name = "CREATE_TIME")
    private Instant createTime;

    @Column(name = "LAST_UPDATED")
    private Instant lastUpdated;
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "BATCH_JOB_INSTANCE_ID", nullable = true)
    private BatchJobInstance bathJobInstance;
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "BATCH_JOB_EXECUTION_ID", nullable = true)
    private BatchJobExecution bathJobExecution;
    @Column(name = "SUMMARIZING_STATUS", length = 10)
    private String summarizingStatus;
    @Column(name = "GEMINI_BATCH_ID")
    private Long geminiBatchId;
    @Column(name = "TXT_STATUS")
    private String txtStatus;
    @Column(name = "TXT_FILENAME", length = 500)
    private String txtFilename;

    @ManyToOne
    @JoinColumn(name = "GEMINI_BATCH_ID", insertable = false, updatable = false)
    @NotFound(action = NotFoundAction.IGNORE)
    private GeminiBatch geminiBatch;
}
