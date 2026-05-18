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

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "DOCUMENT_CHUNKS")
public class DocumentChunk {
    @Id
    @Column(name = "ID", nullable = false)
    private Long id;

    @Column(name = "SOURCE_FILE", nullable = false)
    private String sourceFile;

    @Column(name = "PAGE_START")
    private Integer pageStart;

    @Column(name = "PAGE_END")
    private Integer pageEnd;

    @Column(name = "CHUNK_FILE_NAME", length = 255)
    private String chunkFileName;
    @Column(name = "CHUNK_FILE_PATH", length = 500)
    private String chunkFilePath;

    @Column(name = "CHROMA_VECTOR_ID", length = 100)
    private String chromaVectorId;

    @Column(name = "STATUS", length = 20)
    private String status;

    @Column(name = "TOKEN_COUNT")
    private Integer tokenCount;

    @Column(name = "CREATE_TIME")
    private Instant createTime;

    @Column(name = "LAST_UPDATED")
    private Instant lastUpdated;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BATCH_JOB_FILE_ID")
    private BatchJobFile batchJobFile;


}
