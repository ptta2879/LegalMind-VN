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
import com.example.demo.model.enums.CategoryEnum;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.example.demo.util.RerankUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.model.scoring.ScoringModel;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.query.Query;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.util.Assert;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import java.util.regex.Matcher;
import java.util.stream.Collectors;

import static com.example.demo.model.enums.CategoryEnum.*;
import static com.example.demo.service.retriever.CategoryAwareContentRetriever.PREFIX_PATTERN;
import static dev.langchain4j.rag.content.ContentMetadata.RERANKED_SCORE;
import static java.util.Collections.emptyList;

@Slf4j
@Builder
public class ReRankingContentAggregatorCustom implements ContentAggregatorCustom {

    private final ScoringModel scoringModel;
    private final Integer maxResults;
    private final Executor executor;
    private final Executor virtualExecutor;
    private final SummaryFilesRepository summaryFilesRepository;
    private final ObjectMapper objectMapper;

    private final Double minScore;

    // Define prefix reranking prompt
    private final Map<CategoryEnum, String> prefixRerankingPrompt = Map.of(
            SUMMARY, "Nội dung tóm tắt là: ",
            FACTS, "Các sự kiện pháp lý liên quan gồm: ",
            LEGAL, "Quan hệ pháp lý liên quan gồm: ",
            ARTICLE, "Các điều luật gồm: ",
            CAUSE, "Nguyên nhân tranh chấp là: "
    );


    @Override
    public List<ContentWrapper> aggregate(Map<Query, Collection<List<Content>>> queryToContents) {

        if (queryToContents.isEmpty()) {
            return emptyList();
        }
        // Fuse all contents retrieved using all queries
        Collection<List<Content>> fused = new ArrayList<>();
        List<Query> listQuery = new ArrayList<>();
        for (Query query : queryToContents.keySet()) {
            listQuery.add(query);
            Collection<List<Content>> listContents = queryToContents.get(query);
            fused.addAll(listContents);
        }
        List<ContentWrapper> fusedContents = ReciprocalRankFuserGlobal.fuse(fused);

        if (fusedContents.isEmpty()) {
            return emptyList();
        }
        // Rewrite query
        Map<CategoryEnum, Query> rewriteQuery = listQuery.stream()
                .collect(Collectors.toMap(this::reWriteQueryKey, this::reWriteQueryValue, this::handleExistingItem));
        // Re-rank all the fused contents against the query selected by the query selector
        return reRankAndFilter(fusedContents, rewriteQuery);
    }


    private List<ContentWrapper> reRankAndFilter(List<ContentWrapper> contents, Map<CategoryEnum, Query> query) {
        List<CompletableFuture<ContentWrapper>> future = contents.stream()
                .map(contentWrapper -> CompletableFuture.supplyAsync(() -> rescoring(contentWrapper, query), executor)
                        .exceptionally(ex -> {
                            log.error("Error while scoring content with fileName {}: {}", contentWrapper.getFileName(), ex.getMessage());
                            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Có lỗi xảy ra khi thực hiện chấm điểm lại nội dung");
                        })
                        .thenApplyAsync(this::overAllAndElementScore, virtualExecutor)
                        .thenApplyAsync(this::getRawInformation, virtualExecutor)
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
    private CategoryEnum reWriteQueryKey(Query query) {
        var categoryEnum = fromPrefix(query.text());
        return categoryEnum != null ? categoryEnum : UNDEFINED;
    }

    private Query reWriteQueryValue(Query query) {
        Assert.notNull(query, "Query must not be null");
        String rawText = getRawtext(query.text());
        var categoryEnum = fromPrefix(query.text());
        String newText = prefixRerankingPrompt.get(categoryEnum) + rawText;
        return query.metadata() == null ? Query.from(newText) :
                Query.from(newText, query.metadata());
    }

    private Query handleExistingItem(Query oldItemQuery, Query newItemQuery) {
        if (oldItemQuery.text().startsWith(prefixRerankingPrompt.get(SUMMARY)) ||
                oldItemQuery.text().startsWith(prefixRerankingPrompt.get(CAUSE))) {
            log.error("Query with prefix SUMMARY and CAUSE already exists, cannot handle existing item");
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Có lỗi xảy ra khi thực hiện chuyển hóa câu truy vấn");
        }
        return Query.from(oldItemQuery.text() + ", " + getRawtext(newItemQuery.text()));
    }

    private String getRawtext(String query) {
        Matcher matcher = PREFIX_PATTERN.matcher(query);
        return matcher.matches() ? matcher.group(2) : query;
    }
    // End---

    // rescoring logic
    private ContentWrapper rescoring(ContentWrapper contentWrapper, Map<CategoryEnum, Query> query) {
        log.info("Start rescoring fileName: {}", contentWrapper.getFileName());
        var keyMap = getAllKeyToMap();
        var newListContentWithScoring = contentWrapper.getContentList().stream()
                .map(content -> {
                    var category = content.textSegment().metadata().getString("category");
                    Double score = scoringModel.score(content.textSegment(),
                            query.get(keyMap.get(category)).text()).content();
                    return Content.from(content.textSegment(), Map.of(RERANKED_SCORE, score));
                }).toList();
        contentWrapper.setContentList(newListContentWithScoring);
        return contentWrapper;
    }

    private ContentWrapper overAllAndElementScore(ContentWrapper newContentWrapper) {
        Map<String, Double> categoryScore = newContentWrapper.getContentList().stream().collect(Collectors.toMap(
                content -> content.textSegment().metadata().getString("category"),
                content -> (Double) content.metadata().get(RERANKED_SCORE),
                (exit, replace) -> replace > exit ? replace : exit
        ));
        categoryScore.values().stream().max(Double::compareTo).ifPresent(max -> newContentWrapper.setOverallScore(RerankUtil.convertToPercentage(max)));
        for (Map.Entry<String,Double> entry : categoryScore.entrySet()) {
            entry.setValue(RerankUtil.convertToPercentage(entry.getValue()));
        }
        newContentWrapper.setCategoryScore(categoryScore);
        return newContentWrapper;
    }

    private ContentWrapper getRawInformation(ContentWrapper contentWrapper) {
        var fileNamePdf = contentWrapper.getFileName()+ ".pdf";
        var listSummary = summaryFilesRepository.findByGeminiBatch_BatchJobFiles_Filename(fileNamePdf);
        var listSummaryFileContext = listSummary.stream()
                .filter(Objects::nonNull)
                .filter(value -> value.getSummaryContext() != null && !value.getSummaryContext().isBlank())
                .map(value -> {
                    try {
                        return objectMapper.readValue(value.getSummaryContext(), SummaryFileContext.class);
                    } catch (JsonProcessingException e) {
                        log.error("Error parsing summary context for SummaryFile id: {}", value.getId(), e);
                        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi khi phân tích dữ liệu tóm tắt của file: " + contentWrapper.getFileName());
                    }
                }).toList();
        // set data
        contentWrapper.setRawData(listSummaryFileContext);
        return contentWrapper;
    }
}
