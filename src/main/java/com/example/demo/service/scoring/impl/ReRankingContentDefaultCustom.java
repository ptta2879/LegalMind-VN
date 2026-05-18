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

import com.example.demo.batch.model.SummaryFileContext;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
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
import java.util.stream.Stream;

import static dev.langchain4j.rag.content.ContentMetadata.RERANKED_SCORE;
import static dev.langchain4j.rag.content.ContentMetadata.SCORE;
import static java.util.Collections.emptyList;
import static java.util.stream.Stream.empty;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReRankingContentDefaultCustom implements ContentAggregatorCustom {

    @Value("${app.rag.scoring.max-result:50}")
    private Integer maxResults;

    @Qualifier("asyncTaskExecutorVirtual")
    private final Executor virtualExecutor;
    private final SummaryFilesRepository summaryFilesRepository;
    private final ObjectMapper objectMapper;


    @Override
    public List<ContentWrapper> aggregate(Map<Query, Collection<List<Content>>> queryToContents) {

        if (queryToContents.isEmpty()) {
            return emptyList();
        }
        // Fuse all contents retrieved using all queries
        Collection<List<Content>> fused = new ArrayList<>();
        for (Query query : queryToContents.keySet()) {
            Collection<List<Content>> listContents = queryToContents.get(query);
            fused.addAll(listContents);
        }
        List<ContentWrapper> fusedContents = ReciprocalRankFuserGlobal.fuse(fused);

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
        var rawFuture = CompletableFuture.supplyAsync(
                () -> getRawInformation(listContentWrapper),
                virtualExecutor
        );

        return scoreFuture.thenCombine(rawFuture, (scored, rawByFilename) ->
                scored.stream().peek(contentWrapper -> {
                            var fileNamePdf = contentWrapper.getFileName() + ".pdf";
                            contentWrapper.setRawData(rawByFilename.getOrDefault(fileNamePdf, List.of()));
                        }).sorted(Comparator
                                .comparingInt((ContentWrapper c) -> c.getCategoryScore().size()).reversed()
                                .thenComparing(ContentWrapper::getReciprocalRankFuserStore, Comparator.reverseOrder())
                                .thenComparing(ContentWrapper::getOverallScore, Comparator.reverseOrder()))
                        .limit(maxResults)
                        .toList()
        ).join();
    }

    private ContentWrapper overAllAndElementScore(ContentWrapper newContentWrapper) {
        Map<String, Double> categoryScore = newContentWrapper.getContentList().stream()
                .collect(Collectors.toMap(
                        content -> content.textSegment().metadata().getString("category"),
                        content -> (Double) content.metadata().get(SCORE),
                        (exit, replace) -> replace > exit ? replace : exit
                ));
        categoryScore.values().stream().max(Double::compareTo).ifPresent(newContentWrapper::setOverallScore);
        newContentWrapper.setCategoryScore(categoryScore);
        newContentWrapper.setContentList(newContentWrapper.getContentList().stream()
                .map(content -> Content.from(content.textSegment(), Map.of(RERANKED_SCORE, content.metadata().get(SCORE)))).toList());
        return newContentWrapper;
    }

    private Map<String, List<SummaryFileContext>> getRawInformation(List<ContentWrapper> contentWrappersList) {
        var listFileNamePdf = contentWrappersList.stream()
                .map(ContentWrapper::getFileName)
                .map(fileName -> fileName + ".pdf")
                .distinct()
                .toList();
        if (listFileNamePdf.isEmpty()) {
            return Map.of();
        }
        return summaryFilesRepository.findRawSummaryByBatchJobFileNames(listFileNamePdf)
                .stream()
                .filter(Objects::nonNull)
                .flatMap(row -> {
                    if (row.length < 3 || row[0] == null || row[2] == null) {
                        return empty();
                    }
                    String fileNamePdf = String.valueOf(row[0]);
                    String summaryContext = String.valueOf(row[2]);
                    if (summaryContext.isBlank()) {
                        return empty();
                    }
                    try {
                        SummaryFileContext context = objectMapper.readValue(summaryContext, SummaryFileContext.class);
                        return Stream.of(Map.entry(fileNamePdf, context));
                    } catch (JsonProcessingException e) {
                        log.error("Error parsing summary context for SummaryFile id={}", row[1], e);
                        return empty();
                    }
                })
                .collect(Collectors.groupingBy(
                        Map.Entry::getKey,
                        Collectors.mapping(Map.Entry::getValue, Collectors.toList())
                ));
    }
}
