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

package com.example.demo.model.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/**
 * DTO for {@link com.example.demo.batch.model.SummaryAnswerPOJO}
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RagRetrievalLawRequestDTO {
    @JsonProperty("summary")
    private String summary;
    @JsonProperty("causeOfAction")
    private String causeOfAction;
    @JsonProperty("facts")
    private List<String> facts;
    @JsonProperty("legalRelations")
    private List<String> legalRelations;
    @JsonProperty("articles")
    private List<String> articles;
}
