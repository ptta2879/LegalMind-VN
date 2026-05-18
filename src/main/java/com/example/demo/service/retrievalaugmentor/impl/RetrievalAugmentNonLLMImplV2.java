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

package com.example.demo.service.retrievalaugmentor.impl;

import com.example.demo.model.dto.RagRetrievalLawRequestDTO;
import com.example.demo.service.injector.ContentInjectorCustom;
import com.example.demo.service.retrievalaugmentor.RetrievalAugmentorNonLLM;
import com.example.demo.service.scoring.ContentAggregatorCustom;
import com.example.demo.service.scoring.model.ContentWrapper;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.content.injector.ContentInjector;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.query.Query;
import dev.langchain4j.rag.query.router.QueryRouter;
import dev.langchain4j.rag.query.transformer.QueryTransformer;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.apache.tomcat.util.threads.VirtualThreadExecutor;
import org.springframework.beans.factory.annotation.Qualifier;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.stream.Collectors;

import static java.util.Collections.*;
import static java.util.Collections.emptyMap;
import static java.util.concurrent.CompletableFuture.allOf;
import static java.util.concurrent.CompletableFuture.supplyAsync;
import static java.util.stream.Collectors.toMap;

@RequiredArgsConstructor
@Builder
public class RetrievalAugmentNonLLMImplV2 implements RetrievalAugmentorNonLLM {

    @Qualifier("queryTransformerV2")
    private final QueryTransformer queryTransformer;
    private final QueryRouter queryRouter;
    private final ContentAggregatorCustom contentAggregator;
    private final ContentInjectorCustom<List<ContentWrapper>, List<ContentWrapper>> contentInjector;

    @Builder.Default
    private final ExecutorService executor = new VirtualThreadExecutor("Retrieval_Augmenter-");

    @Override
    public List<ContentWrapper> retrievalJudment(RagRetrievalLawRequestDTO query) {
        throw new UnsupportedOperationException("Obsolete method. Use retrievalJudment(String query) instead.");
    }

    @Override
    public List<ContentWrapper> retrievalJudment(String query) {
        Collection<Query> queries = queryTransformer.transform(Query.from(query));
        Map<Query, Collection<List<Content>>> queryToContents = process(queries);
        var rescoredContentWrapper = contentAggregator.aggregate(queryToContents);
        return contentInjector.inject(rescoredContentWrapper);
    }

    private Map<Query, Collection<List<Content>>> process(Collection<Query> queries) {
        if (queries.size() == 1) {
            Query query = queries.iterator().next();
            Collection<ContentRetriever> retrievers = queryRouter.route(query);
            if (retrievers.size() == 1) {
                ContentRetriever contentRetriever = retrievers.iterator().next();
                List<Content> contents = contentRetriever.retrieve(query);
                return singletonMap(query, singletonList(contents));
            } else if (retrievers.size() > 1) {
                Collection<List<Content>> contents = retrieveFromAll(retrievers, query).join();
                return singletonMap(query, contents);
            } else {
                return emptyMap();
            }
        } else if (queries.size() > 1) {
            Map<Query, CompletableFuture<Collection<List<Content>>>> queryToFutureContents = new ConcurrentHashMap<>();
            queries.forEach(query -> {
                CompletableFuture<Collection<List<Content>>> futureContents =
                        supplyAsync(() -> queryRouter.route(query), executor)
                                .thenCompose(retrievers -> retrieveFromAll(retrievers, query));
                queryToFutureContents.put(query, futureContents);
            });
            return join(queryToFutureContents);
        } else {
            return emptyMap();
        }
    }

    private CompletableFuture<Collection<List<Content>>> retrieveFromAll(Collection<ContentRetriever> retrievers,
                                                                         Query query) {
        List<CompletableFuture<List<Content>>> futureContents = retrievers.stream()
                .map(retriever -> supplyAsync(() -> retriever.retrieve(query), executor))
                .toList();

        return allOf(futureContents.toArray(new CompletableFuture[0]))
                .thenApply(ignored ->
                        futureContents.stream()
                                .map(CompletableFuture::join)
                                .collect(Collectors.toList()));
    }

    private static Map<Query, Collection<List<Content>>> join(
            Map<Query, CompletableFuture<Collection<List<Content>>>> queryToFutureContents) {
        return allOf(queryToFutureContents.values().toArray(new CompletableFuture[0]))
                .thenApply(ignored ->
                        queryToFutureContents.entrySet().stream()
                                .collect(toMap(
                                        Map.Entry::getKey,
                                        entry -> entry.getValue().join()
                                ))
                ).join();
    }
}
