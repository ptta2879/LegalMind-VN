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

package com.example.demo.service.scoring.impl;

import com.example.demo.model.RetrieveSettings;
import com.example.demo.repository.CategoriesDetailRepository;
import com.example.demo.repository.CategoriesRepository;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.model.scoring.ScoringModel;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.concurrent.Executor;

@Component
@RequiredArgsConstructor
public class ContentAggregatorFactory {

    private final ScoringModel scoringModel;

    @Qualifier("rescoringTask")
    private final Executor rescoringExecutor;

    @Qualifier("asyncTaskExecutorVirtual")
    private final Executor virtualExecutor;

    private final SummaryFilesRepository summaryFilesRepository;
    private final ObjectMapper objectMapper;
    private final ReRankingContentDefaultCustom defaultAggregator;
    private final ReRankingContentDefaultCustomV2 defaultAggregatorV2;
    private final CategoriesDetailRepository categoriesDetailRepository;

    @Value("${app.rag.scoring.max-result:50}")
    private Integer maxResults;

    @Transactional(readOnly = true)
    public ContentAggregatorCustom create(RetrieveSettings settings) {
        if (settings.improveAccuracy()) {
            var minScore = Optional.ofNullable(settings.rescoringMinscore()).orElse(50.0) / 100.0;
            return ReRankingContentAggregatorCustom.builder()
                    .scoringModel(scoringModel)
                    .maxResults(maxResults)
                    .executor(rescoringExecutor)
                    .virtualExecutor(virtualExecutor)
                    .summaryFilesRepository(summaryFilesRepository)
                    .objectMapper(objectMapper)
                    .minScore(minScore)
                    .build();
        }
        return defaultAggregator;
    }

    @Transactional(readOnly = true)
    public ContentAggregatorCustom createVersion2(RetrieveSettings settings) {
        if (settings.improveAccuracy()) {
            var minScore = Optional.ofNullable(settings.rescoringMinscore()).orElse(50.0) / 100.0;
            return ReRankingContentAggregatorCustomV2.builder()
                    .scoringModel(scoringModel)
                    .maxResults(maxResults)
                    .executor(rescoringExecutor)
                    .virtualExecutor(virtualExecutor)
                    .minScore(minScore)
                    .categoriesDetailRepository(categoriesDetailRepository)
                    .build();
        }
        return defaultAggregatorV2;
    }
}

