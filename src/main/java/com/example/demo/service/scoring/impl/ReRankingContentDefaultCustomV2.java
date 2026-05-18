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

import com.example.demo.model.Categories;
import com.example.demo.repository.CategoriesRepository;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.query.Query;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.stream.Collectors;

import static dev.langchain4j.rag.content.ContentMetadata.SCORE;
import static java.util.Collections.emptyList;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReRankingContentDefaultCustomV2 implements ContentAggregatorCustom {
    @Value("${app.rag.scoring.max-result:50}")
    private Integer maxResults;

    @Qualifier("asyncTaskExecutorVirtual")
    private final Executor virtualExecutor;

    @Override
    public List<ContentWrapper> aggregate(Map<Query, Collection<List<Content>>> queryToContents) {

        if (queryToContents.isEmpty()) {
            return emptyList();
        }
        // Fuse all contents retrieved using all queries
        List<ContentWrapper> fusedContents = ReciprocalRankFuserGlobalV2.fuse(queryToContents);

        if (fusedContents.isEmpty()) {
            return emptyList();
        }

        // Re-rank all the fused contents against the query selected by the query selector
        return scoringDefault(fusedContents);
    }

    private List<ContentWrapper> scoringDefault(List<ContentWrapper> listContentWrapper) {

        var scoreFuture = CompletableFuture.supplyAsync(
                () -> listContentWrapper.stream().map(this::overAllAndElementScore).toList(),
                virtualExecutor
        );

        return scoreFuture.thenApply(scored ->
                scored.stream().peek(contentWrapper -> {
                            var fileNamePdf = contentWrapper.getFileName() + ".pdf";
                        }).sorted(Comparator
                                .comparingInt((ContentWrapper c) -> c.getCategoryScore().size()).reversed()
                                .thenComparing(ContentWrapper::getReciprocalRankFuserStore, Comparator.reverseOrder())
                                .thenComparing(ContentWrapper::getOverallScore, Comparator.reverseOrder()))
                        .limit(maxResults)
                        .toList()
        ).join();
    }

    private ContentWrapper overAllAndElementScore(ContentWrapper newContentWrapper) {
        Map<String, Double> categoryScore = newContentWrapper.getQueryContentMap().entrySet().stream()
                .flatMap(entry -> entry
                        .getValue()
                        .stream()
                        .map(content -> Map
                                .entry(Objects.requireNonNull(content.textSegment().metadata().getString("category")),
                                        (Double) content.metadata().get(SCORE))))
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (exit, replace) -> replace > exit ? replace : exit
                ));
        categoryScore.values().stream().max(Double::compareTo).ifPresent(newContentWrapper::setOverallScore);
        newContentWrapper.setCategoryScore(categoryScore);
        return newContentWrapper;
    }

//    private Map<String, List<SummaryFileContext>> getRawInformation(List<ContentWrapper> contentWrappersList) {
//        Assert.notEmpty(listKey, "List key must not be empty");
//        var listFileNamePdf = contentWrappersList.stream()
//                .map(ContentWrapper::getFileName)
//                .map(fileName -> fileName + ".pdf")
//                .distinct()
//                .toList();
//        if (listFileNamePdf.isEmpty()) {
//            return Map.of();
//        }
//        return summaryFilesRepository.findRawSummaryByBatchJobFileNames(listFileNamePdf)
//                .stream()
//                .filter(Objects::nonNull)
//                .flatMap(row -> {
//                    if (row.length < 3 || row[0] == null || row[2] == null) {
//                        return empty();
//                    }
//                    String fileNamePdf = String.valueOf(row[0]);
//                    String summaryContext = String.valueOf(row[2]);
//                    if (summaryContext.isBlank()) {
//                        return empty();
//                    }
//                    try {
//
//                        SummaryFileContext context = Optional.ofNullable(objectMapper.readValue(summaryContext, SummaryFileContext.class))
//                                .filter(value -> listKey.contains(value.type()))
//                                .orElse(new SummaryFileContext("unknow", null));
//                        return Stream.of(Map.entry(fileNamePdf, context));
//                    } catch (JsonProcessingException e) {
//                        log.error("Error parsing summary context for SummaryFile id={}", row[1], e);
//                        return empty();
//                    }
//                })
//                .filter(entry -> !entry.getValue().type().equals("unknow"))
//                .collect(Collectors.groupingBy(
//                        Map.Entry::getKey,
//                        Collectors.collectingAndThen(
//                                Collectors.toMap(
//                                        entry -> entry.getValue().type(),
//                                        Map.Entry::getValue,                 // value = SummaryFileContext
//                                        (existing, replacement) -> existing
//                                ),
//                                typeMap -> new ArrayList<>(typeMap.values())
//                        )
//                ));
//    }
}
