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

package com.example.demo.service.router;

import com.example.demo.service.retriever.CategoryAwareContentRetriever;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.query.Query;
import dev.langchain4j.rag.query.router.QueryRouter;
import dev.langchain4j.store.embedding.EmbeddingStore;
import lombok.RequiredArgsConstructor;

import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static com.example.demo.model.enums.CategoryEnum.*;

@RequiredArgsConstructor
public class RagRouting implements QueryRouter {
    private final Double minScore;
    private final int maxResults;
    private final EmbeddingModel embeddingModel;
    private final EmbeddingStore<TextSegment> embeddingStore;

    @Override
    public Collection<ContentRetriever> route(Query query) {
        var text =query.text();
        var categoryKey = fromPrefix(text);
        return categoryKey == null ? Collections.emptyList() :
                List.of(CategoryAwareContentRetriever.builder()
                        .embeddingModel(embeddingModel)
                        .embeddingStore(embeddingStore)
                        .docCategory(categoryKey.getKey())
                        .maxResults(maxResults)
                        .minScore(Optional.ofNullable(minScore).orElse(0.5))
                        .build());
    }
}
