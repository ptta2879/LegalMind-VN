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

package com.example.demo.repository;

import com.example.demo.batch.model.GeminiBatch;
import com.example.demo.batch.model.SummaryFile;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SummaryFilesRepository extends JpaRepository<SummaryFile, Long> {

    @EntityGraph(attributePaths = {"geminiBatch"})
    List<SummaryFile> findByGeminiBatch(GeminiBatch geminiBatch);

    @EntityGraph(attributePaths = {"geminiBatch"})
    List<SummaryFile> findByGeminiBatch_BatchJobFiles_Filename(String fileName);
    @Query("""
            SELECT bjf.filename, sf.id, sf.summaryContext
            FROM SummaryFile sf
            JOIN sf.geminiBatch gb
            JOIN gb.batchJobFiles bjf
            WHERE bjf.filename IN :fileNames
            ORDER BY sf.lastUpdated DESC
            """)
    List<Object[]> findRawSummaryByBatchJobFileNames(@Param("fileNames") List<String> fileNames);
    @EntityGraph(attributePaths = {"geminiBatch"})
    List<SummaryFile> findByGeminiBatch_BatchJobFiles_FilenameOrderByLastUpdatedDesc(String filename);
}
