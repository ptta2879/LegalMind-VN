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

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "CATEGORIES_DETAIL")
@EntityListeners(AuditingEntityListener.class)
public class CategoriesDetail {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", nullable = false)
    private Integer id;

    @Column(name = "SCREEN_LABEL", nullable = false)
    private String screenLabel;

    @Column(name = "PROMPT_RESCORING", nullable = false)
    private String promptRescoring;

    @Column(name = "CREATED_AT")
    @JdbcTypeCode(SqlTypes.TIMESTAMP)
    @CreatedDate
    private Instant createAt;

    @Column(name = "UPDATED_AT")
    @JdbcTypeCode(SqlTypes.TIMESTAMP)
    @LastModifiedDate
    private Instant updateAt;

    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "CATEGORY_ID", referencedColumnName = "ID")
    @JsonBackReference("categories-detail")
    private Categories categories;
}
