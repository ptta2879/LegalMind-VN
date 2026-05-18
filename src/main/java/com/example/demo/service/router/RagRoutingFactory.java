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

import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.rag.query.router.QueryRouter;
import dev.langchain4j.store.embedding.EmbeddingStore;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RagRoutingFactory {

    private final EmbeddingModel embeddingModel;
    private final EmbeddingStore<TextSegment> embeddingStore;

    @Value("${app.rag.vector-db.max-result:10}")
    private int maxResults;

    public QueryRouter create(Double minScore) {
        var minScorePercent = Optional.ofNullable(minScore).orElse(50.0) / 100.0;
        return new RagRouting(minScorePercent, maxResults, embeddingModel, embeddingStore);
    }

    public QueryRouter createVersion2(Double minScore) {
        var minScorePercent = Optional.ofNullable(minScore).orElse(50.0) / 100.0;
        return new RagRoutingV2(minScorePercent, maxResults, embeddingModel, embeddingStore);
    }
}

