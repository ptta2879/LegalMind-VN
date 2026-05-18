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

package com.example.demo.service.imple;

import com.example.demo.model.RetrieveSettings;
import com.example.demo.model.dto.RetrievalLawRequestDTO;
import com.example.demo.service.RagRetrievalService;
import com.example.demo.service.querytransformer.QueryTransformerCustom;
import com.example.demo.service.retrievalaugmentor.impl.RetrievalAugmentNonLLMImpl;
import com.example.demo.service.router.RagRoutingFactory;
import com.example.demo.service.scoring.impl.ContentAggregatorFactory;
import com.example.demo.service.scoring.model.ContentWrapper;
import dev.langchain4j.rag.query.router.QueryRouter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 *
 * RagRetrievalLawRequestDTO
 * ↓
 * ① QueryTransformer → gắn tag vào mỗi query:
 * [SUMMARY] "tóm tắt vụ án..."
 * [CAUSE]   "nguyên nhân tranh chấp..."
 * [FACTS]   "sự kiện 1..."
 * [LEGAL]   "quan hệ pháp lý..."
 * [ARTICLE] "điều 258 bộ luật dân sự..."
 * ↓
 * ② QueryRouter → nhận từng tagged query, route đến đúng ContentRetriever
 * ↓
 * ③ CategoryAwareContentRetriever (mỗi instance = 1 category):
 * - Strip prefix: "[FACTS] sự kiện..." → "sự kiện..."  ← Solution 3
 * - Apply filter: doc_category = "facts"               ← Solution 2
 * - Embed clean text + search ChromaDB
 * ↓
 * ④ ContentAggregatorCustom → inject tất cả context vào UserMessage
 * ↓
 * ⑤ Parse JSON → List<RagRetrievalLawResponseDTO>
 *
 */

@Slf4j
@Service
@RequiredArgsConstructor
public class RagRetrievalServiceImpl implements RagRetrievalService<List<ContentWrapper>> {

    private final QueryTransformerCustom queryTransformer;
    private final RagRoutingFactory ragRoutingFactory;
    private final ContentAggregatorFactory contentAggregatorFactory;

    @Override
    public List<ContentWrapper> retrieveBaseRagLawDocuments(RetrievalLawRequestDTO request) {
        var settings = request.settings();
        var queryRouter = ragRoutingFactory.create(settings.thresholdVectordb());
        var contentAggregatorCustom = contentAggregatorFactory.create(settings);
        RetrievalAugmentNonLLMImpl retrievalAugmenterNonLLM = RetrievalAugmentNonLLMImpl.builder()
                .queryTransformer(queryTransformer)
                .queryRouter(queryRouter)
                .contentAggregator(contentAggregatorCustom)
                .build();

        return retrievalAugmenterNonLLM.retrievalJudment(request.query());
    }
}
