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

package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@Entity
@Getter
@Setter
@EntityListeners(AuditingEntityListener.class)
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "CATEGORIES")
public class Categories {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", nullable = false)
    @JdbcTypeCode(SqlTypes.INTEGER)
    private Integer id;

    @Column(name = "NAME", nullable = false)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private String name;

    @Column(name = "SLUG", nullable = false, unique = true)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private String slug;

    @Column(name = "DESCRIPTION", columnDefinition = "TEXT")
    private String description;

    @Column(name = "STATUS", columnDefinition = "TINYINT(1) DEFAULT 1")
    @JdbcTypeCode(SqlTypes.BOOLEAN)
    private Boolean status;

    @Column(name = "DEFAULT_ENABLE_YN", columnDefinition = "CHAR(1) DEFAULT 'Y'")
    @JdbcTypeCode(SqlTypes.CHAR)
    private String defaultEnableYn;

    @Column(name = "CREATED_AT")
    @JdbcTypeCode(SqlTypes.TIMESTAMP)
    @CreatedDate
    private Instant createAt;

    @Column(name = "UPDATED_AT")
    @JdbcTypeCode(SqlTypes.TIMESTAMP)
    @LastModifiedDate
    private Instant updateAt;

    @OneToOne(mappedBy = "categories")
    @JsonManagedReference("categories-type")
    private CategoriesType categoriesType;

    @OneToOne(mappedBy = "categories")
    @JsonManagedReference("categories-detail")
    private CategoriesDetail categoriesDetail;
}
