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

import com.example.demo.model.CategoriesDetail;
import com.example.demo.repository.CategoriesDetailRepository;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.example.demo.util.ParsedQueryUtil;
import com.example.demo.util.RerankUtil;
import dev.langchain4j.model.scoring.ScoringModel;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.query.Query;
import lombok.Builder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.util.Assert;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.stream.Collectors;

import static com.example.demo.util.ParsedQueryUtil.getKey;
import static com.example.demo.util.ParsedQueryUtil.getRawtext;
import static dev.langchain4j.rag.content.ContentMetadata.RERANKED_SCORE;
import static java.util.Collections.emptyList;

@Slf4j
@Builder
public class ReRankingContentAggregatorCustomV2 implements ContentAggregatorCustom {

    private final ScoringModel scoringModel;
    private final Integer maxResults;
    private final Executor executor;
    private final Executor virtualExecutor;
    private final CategoriesDetailRepository categoriesDetailRepository;

    private final Double minScore;


    private Map<String, String> promptRescoring;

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
        // Rewrite query
        promptRescoring = categoriesDetailRepository.findByCategories_SlugIn(queryToContents.keySet()
                        .stream()
                        .map(Query::text)
                        .map(ParsedQueryUtil::getKey)
                        .toList())
                .stream()
                .collect(Collectors.toMap(value -> value.getCategories().getSlug(), CategoriesDetail::getPromptRescoring, (oldValue, newValue) -> oldValue));
        Map<String, Query> rewriteQuery = queryToContents.keySet()
                .stream()
                .collect(Collectors.toMap(this::reWriteQueryKey, this::reWriteQueryValue, this::handleExistingItem));
        // Re-rank all the fused contents against the query selected by the query selector
        return reRankAndFilter(fusedContents, rewriteQuery);
    }


    private List<ContentWrapper> reRankAndFilter(List<ContentWrapper> contents, Map<String, Query> query) {
        List<CompletableFuture<ContentWrapper>> future = contents.stream()
                .map(contentWrapper -> CompletableFuture.supplyAsync(() -> rescoring(contentWrapper, query), executor)
                        .exceptionally(ex -> {
                            log.error("Error while scoring content with fileName {}: {}", contentWrapper.getFileName(), ex.getMessage());
                            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Có lỗi xảy ra khi thực hiện chấm điểm lại nội dung");
                        })
                        .thenApplyAsync(this::overAllAndElementScore, virtualExecutor)

                ).toList();
        return CompletableFuture.allOf(future.toArray(new CompletableFuture[0]))
                .thenApply(fakeValue -> future.stream()
                        .map(CompletableFuture::join)
                        .filter(contentWrapper -> contentWrapper.getOverallScore() >= Optional.ofNullable(minScore).orElse(0.5))
                        .sorted(Comparator
                                .comparingInt((ContentWrapper c) -> c.getCategoryScore().size()).reversed()
                                .thenComparing(ContentWrapper::getReciprocalRankFuserStore, Comparator.reverseOrder())
                                .thenComparing(ContentWrapper::getOverallScore, Comparator.reverseOrder()))
                        .limit(maxResults)
                        .toList())
                .join();
    }

    // Logic handle rewrite query
    // Start---
    private String reWriteQueryKey(Query query) {
        Assert.notNull(query, "Query must not be null");
        return Optional.ofNullable(getKey(query.text()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot get key from query:"));
    }

    private Query reWriteQueryValue(Query query) {
        Assert.notNull(query, "Query must not be null");
        Assert.notEmpty(promptRescoring, "Prompt map must not be empty");
        String rawText = getRawtext(query.text());
        var categoryEnum = Optional.ofNullable(getKey(query.text()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot get key from query:"));
        String newText = promptRescoring.get(categoryEnum) + rawText;
        return query.metadata() == null ? Query.from(newText) :
                Query.from(newText, query.metadata());
    }

    private Query handleExistingItem(Query oldItemQuery, Query newItemQuery) {
        return Query.from(oldItemQuery.text() + ", " + getRawtext(newItemQuery.text()));
    }

    // End---

    // rescoring logic
    private ContentWrapper rescoring(ContentWrapper contentWrapper, Map<String, Query> rewriteQuery) {
        log.info("Start rescoring fileName: {}", contentWrapper.getFileName());
        contentWrapper.getQueryContentMap()
                .entrySet()
                .forEach(entry -> {
                    String category = getKey(entry.getKey().text());
                    Query queryForScoring = rewriteQuery.getOrDefault(category, entry.getKey());
                    entry.setValue(entry.getValue().stream().map(content -> {
                        Double score = scoringModel.score(content.textSegment(), queryForScoring.text()).content();
                        return Content.from(content.textSegment(), Map.of(RERANKED_SCORE, score));
                    }).toList());
                });
        return contentWrapper;
    }

    private ContentWrapper overAllAndElementScore(ContentWrapper newContentWrapper) {

        Map<String, Double> categoryScore = newContentWrapper.getQueryContentMap()
                .entrySet()
                .stream()
                .flatMap(entry -> entry.getValue()
                        .stream()
                        .map(content -> Map.entry(
                                Objects.requireNonNull(content.textSegment().metadata().getString("category")),
                                (Double) content.metadata().get(RERANKED_SCORE))))
                .collect(Collectors.toMap(
                        Map.Entry::getKey,
                        Map.Entry::getValue,
                        (existing, replacement) -> replacement > existing ? replacement : existing
                ));
        categoryScore.values().stream()
                .max(Double::compareTo)
                .ifPresent(max -> newContentWrapper.setOverallScore(RerankUtil.convertToPercentage(max)));
        categoryScore.replaceAll((k, v) -> RerankUtil.convertToPercentage(v));
        newContentWrapper.setCategoryScore(categoryScore);
        return newContentWrapper;
    }
}
