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

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;

@Getter
@Setter
@Table(name = "SCREEN_SETTINGS")
@Entity
@EntityListeners(AuditingEntityListener.class)
public class ScreenSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID", nullable = false)
    @JdbcTypeCode(SqlTypes.BIGINT)
    private Long id;

    @Column(name = "USER_ID", nullable = false)
    @JdbcTypeCode(SqlTypes.BIGINT)
    private Long userId;

    @Column(name = "SCREEN_NAME", nullable = false, unique = true, length = 100)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private String screenName;

    @Column(name = "CONFIG_DATA", nullable = false)
    @JdbcTypeCode(SqlTypes.JSON)
    private String configData;

    @Column(name = "LAST_MODIFY_BY", length = 50, columnDefinition = "admin")
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private String lastModifyBy;

    @Column(name = "UPDATED_AT")
    @JdbcTypeCode(SqlTypes.TIMESTAMP)
    @LastModifiedDate
    private Instant updateAt;

}
