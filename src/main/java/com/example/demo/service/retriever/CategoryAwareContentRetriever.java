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

import com.example.demo.batch.BatchProperties;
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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 *
 * - Solution 3: Strip prefix [CATEGORY] trước khi embed → embedding
 * - Solution 2: Filter theo category trong ChromaDB metadata
 */
@RequiredArgsConstructor
@Builder
public class CategoryAwareContentRetriever implements ContentRetriever {

    // Pattern: "[SUMMARY] nội dung query..." hoặc "[FACTS] nội dung..."
    public static final Pattern PREFIX_PATTERN =
            Pattern.compile("^\\[([A-Z_]+)\\]\\s*(.+)$", Pattern.DOTALL);

    private final EmbeddingStore<TextSegment> embeddingStore;
    private final EmbeddingModel embeddingModel;

    private final String docCategory;   // category của DOCUMENT trong ChromaDB
    private final int maxResults;
    private final double minScore;

    @Override
    public List<Content> retrieve(Query query) {
        Assert.notNull(docCategory,"category should not be null for CategoryAwareContentRetriever");
        String rawText = query.text();

        // Strip prefix [CATEGORY] → lấy text sạch để embed
        Matcher matcher = PREFIX_PATTERN.matcher(rawText);
        String cleanText = matcher.matches() ? matcher.group(2) : rawText;

        // Filter theo metadata của document trong ChromaDB (Solution 2)
        // Yêu cầu: document phải được lưu kèm metadata: {"doc_category": "facts"}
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
