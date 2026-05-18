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

package com.example.demo.service.retriever;

import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.content.retriever.ContentRetriever;
import dev.langchain4j.rag.content.retriever.EmbeddingStoreContentRetriever;
import dev.langchain4j.rag.query.Query;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.filter.Filter;
import dev.langchain4j.store.embedding.filter.MetadataFilterBuilder;
import lombok.Builder;
import lombok.RequiredArgsConstructor;
import org.springframework.util.Assert;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RequiredArgsConstructor
@Builder
public class CategoryAwareContentRetrieverV2 implements ContentRetriever {

    // Match first category marker in text: ---key--- (new) or [KEY] (legacy)
    public static final Pattern PREFIX_PATTERN =
            Pattern.compile("---([a-zA-Z0-9_-]+)---", Pattern.DOTALL);

    private final EmbeddingStore<TextSegment> embeddingStore;
    private final EmbeddingModel embeddingModel;
    private final int maxResults;
    private final double minScore;

    @Override
    public List<Content> retrieve(Query query) {
        String rawText = query.text();
        Matcher matcher = PREFIX_PATTERN.matcher(rawText);
        boolean found = matcher.find();
        String docCategory = found ? matcher.group(1) : null;
        String cleanText = found ? rawText.substring(matcher.end()).trim() : rawText;
        Assert.notNull(docCategory, "Document category not found in query prefix");
        Filter categoryFilter = MetadataFilterBuilder
                .metadataKey("category")
                .isEqualTo(docCategory);

        // Tạo retriever với filter và text đã clean
        EmbeddingStoreContentRetriever retriever = EmbeddingStoreContentRetriever.builder()
                .embeddingStore(embeddingStore)
                .embeddingModel(embeddingModel)
                .maxResults(maxResults)
                .minScore(minScore)
                .filter(categoryFilter)
                .build();

        // Query bằng clean text (không có prefix)
        return retriever.retrieve(Query.from(cleanText));
    }
}
