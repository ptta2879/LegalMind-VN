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

package com.example.demo.service.injector.impl;

import com.example.demo.batch.model.SummaryFileContext;
import com.example.demo.model.Categories;
import com.example.demo.repository.CategoriesRepository;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.injector.RawDataInjector;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.example.demo.util.ParsedQueryUtil;
import com.example.demo.util.RerankUtil;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.content.ContentMetadata;
import dev.langchain4j.rag.query.Query;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static java.util.stream.Stream.empty;

@Component
@Slf4j
@RequiredArgsConstructor
public class RawDataInjectorImpl implements RawDataInjector<List<ContentWrapper>> {

    private final CategoriesRepository categoriesRepository;
    private final SummaryFilesRepository summaryFilesRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void injectRawData(List<ContentWrapper> contentWrappers) {
        var listKey = categoriesRepository.findByStatus(true).stream()
                .filter(Objects::nonNull)
                .map(Categories::getSlug)
                .toList();
        var listFileNamePdf = contentWrappers.stream()
                .map(ContentWrapper::getFileName)
                .map(fileName -> fileName + ".pdf")
                .distinct()
                .toList();
        if (listFileNamePdf.isEmpty()) {
            log.warn("No file name found in content wrappers, skipping raw data injection");
            return;
        }
        // Map filename -> SummaryFilesContext(type, context) context can be string or array
        var mapSummaryFiles = summaryFilesRepository.findRawSummaryByBatchJobFileNames(listFileNamePdf)
                .stream()
                .filter(Objects::nonNull)
                .flatMap(row -> {
                    if (row.length < 3 || row[0] == null || row[1] == null || row[2] == null) {
                        return empty();
                    }
                    String fileNamePdf = String.valueOf(row[0]);
                    String summaryContext = String.valueOf(row[2]);
                    if (summaryContext.isBlank()) {
                        return empty();
                    }
                    try {

                        SummaryFileContext context = Optional.ofNullable(objectMapper.readValue(summaryContext, SummaryFileContext.class))
                                .filter(value -> listKey.contains(value.type()))
                                .orElse(new SummaryFileContext("unknow", null));
                        return Stream.of(Map.entry(fileNamePdf, context));
                    } catch (JsonProcessingException e) {
                        log.error("Error parsing summary context for SummaryFile id={}", row[1], e);
                        return empty();
                    }
                })
                .filter(entry -> !entry.getValue().type().equals("unknow"))
                .collect(Collectors.groupingBy(
                        Map.Entry::getKey,
                        Collectors.collectingAndThen(
                                Collectors.toMap(
                                        entry -> entry.getValue().type(),
                                        Map.Entry::getValue,
                                        (existing, replacement) -> existing
                                ),
                                typeMap -> typeMap.values().stream().toList()
                        )
                ));
        // mapSummaryFiles match with queryContentMap in content wrapper then set raw data to content wrapper
        // Query -> List Content(TextSegment, metadata), metadata contain score which use for percentage injector
        // TextSegment contains text and metadata which have category information
        // We need match item in queryContentMap with mapSummaryFiles to get type then set raw data to content wrapper
        contentWrappers.forEach(contentWrapper -> {
            List<SummaryFileContext> summaryContextList = mapSummaryFiles.get(contentWrapper.getFileName() + ".pdf");
            if (summaryContextList == null || summaryContextList.isEmpty()) return;

            Map<String, Map<Query, List<Content>>> queryByCategory = contentWrapper.getQueryContentMap().entrySet()
                    .stream()
                    .collect(Collectors.groupingBy(entry ->
                                    Optional.ofNullable(ParsedQueryUtil.getKey(entry.getKey().text())).orElseThrow(() -> {
                                        log.error("Cannot get category key from query: {}", entry.getKey().text());
                                        return new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error get key");
                                    }),
                            Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue)));

            Map<String, Map<String, List<Map<String, Double>>>> rawDataMap = summaryContextList.stream()
                    .collect(Collectors.toMap(
                            SummaryFileContext::type,
                            ctx -> {
                                // get rawContext
                                List<String> rawItems = switch (ctx.context()) {
                                    case String s -> List.of(s);
                                    case List<?> list -> list.stream()
                                            .filter(Objects::nonNull)
                                            .map(Object::toString)
                                            .filter(str -> !str.isBlank())
                                            .toList();
                                    default -> List.of();
                                };
                                Map<Query, List<Content>> relatedQueries =
                                        queryByCategory.getOrDefault(ctx.type(), Map.of());
                                return rawItems.stream().collect(Collectors.toMap(
                                        rawItem -> rawItem,
                                        rawItem -> relatedQueries.entrySet()
                                                .stream()
                                                .flatMap(e -> e.getValue().stream()
                                                        .filter(content -> content.textSegment().text().contains(rawItem))
                                                        .map(content -> {
                                                            Double score;
                                                            if(content.metadata().get(ContentMetadata.RERANKED_SCORE) == null){
                                                                score = (Double) content.metadata().get(ContentMetadata.SCORE);
                                                            }else{
                                                                score = RerankUtil.convertToPercentage((Double) content.metadata().get(ContentMetadata.RERANKED_SCORE));
                                                            }
                                                            return Map.of(ParsedQueryUtil.getRawtext(e.getKey().text()), score);
                                                        }))
                                                .distinct()
                                                .toList(),
                                        (a, b) -> a
                                ));

                            },
                            (existing, replacement) -> existing
                    ));
            contentWrapper.setRawDataMap(rawDataMap);
        });
    }

}
