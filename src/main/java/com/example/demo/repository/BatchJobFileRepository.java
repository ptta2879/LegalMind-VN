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

import com.example.demo.batch.model.BatchJobFile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BatchJobFileRepository extends JpaRepository<BatchJobFile, Long> {

    List<BatchJobFile> findByBathJobExecution_IdOrderByIdAsc(Long executionId);

    @EntityGraph(attributePaths = {"geminiBatch"})
    BatchJobFile findByFilename(String filename);
    
    BatchJobFile findByIdAndFilename(Long id, String filename);

    // ============ Performance Optimized Queries ============
    
    /**
     * Find by status with pagination (uses index on STATUS column)
     */
    Page<BatchJobFile> findByStatusOrderByLastUpdatedDesc(String status, Pageable pageable);
    
    /**
     * Find by null status with pagination
     */
    Page<BatchJobFile> findByStatusIsNullOrderByLastUpdatedDesc(Pageable pageable);
    
    /**
     * Count by status
     */
    long countByStatus(String status);
    
    /**
     * Count by null status
     */
    long countByStatusIsNull();
    
    /**
     * Find all with pagination
     */
    Page<BatchJobFile> findAllByOrderByLastUpdatedDesc(Pageable pageable);

    // ============ fileName (LIKE) variants ============

    Page<BatchJobFile> findByFilenameLikeOrderByLastUpdatedDesc(String filename, Pageable pageable);

    @Query("SELECT f FROM BatchJobFile f WHERE f.filename LIKE :filename AND f.status IS NULL ORDER BY f.lastUpdated DESC")
    Page<BatchJobFile> findByFilenameLikeAndStatusIsNull(@Param("filename") String filename, Pageable pageable);

    @Query("SELECT f FROM BatchJobFile f WHERE f.filename LIKE :filename AND f.status = :status ORDER BY f.lastUpdated DESC")
    Page<BatchJobFile> findByFilenameLikeAndStatus(@Param("filename") String filename, @Param("status") String status, Pageable pageable);

    @Query("SELECT COUNT(f) FROM BatchJobFile f WHERE f.filename LIKE :filename")
    long countByFilenameLike(@Param("filename") String filename);

    @Query("SELECT COUNT(f) FROM BatchJobFile f WHERE f.filename LIKE :filename AND f.status IS NULL")
    long countByFilenameLikeAndStatusIsNull(@Param("filename") String filename);

    @Query("SELECT COUNT(f) FROM BatchJobFile f WHERE f.filename LIKE :filename AND f.status = :status")
    long countByFilenameLikeAndStatus(@Param("filename") String filename, @Param("status") String status);
}
