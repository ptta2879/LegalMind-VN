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

import com.example.demo.model.dto.RetrievalLawRequestDTO;
import com.example.demo.model.dto.RetrievalLawRequestDTOV2;
import com.example.demo.repository.ScreenSettingsRepository;
import com.example.demo.service.RetrievalService;
import com.example.demo.service.injector.ContentInjectorCustom;
import com.example.demo.service.injector.impl.CustomInjector;
import com.example.demo.service.querytransformer.QueryTransformerCustom;
import com.example.demo.service.retrievalaugmentor.impl.RetrievalAugmentNonLLMImpl;
import com.example.demo.service.retrievalaugmentor.impl.RetrievalAugmentNonLLMImplV2;
import com.example.demo.service.router.RagRoutingFactory;
import com.example.demo.service.scoring.impl.ContentAggregatorFactory;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.rag.query.transformer.QueryTransformer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RetrievalServiceImpl implements RetrievalService {
    @Qualifier("queryTransformerV2")
    private final QueryTransformer queryTransformer;
    private final RagRoutingFactory ragRoutingFactory;
    private final ContentAggregatorFactory contentAggregatorFactory;
    private final ObjectMapper objectMapper;
    private final ContentInjectorCustom<List<ContentWrapper>, List<ContentWrapper>> contentInjectorCustom;

    @Override
    public List<ContentWrapper> retrieveBaseRagLawDocuments(RetrievalLawRequestDTOV2 request) {
        var settings = request.settings();
        var queryRouter = ragRoutingFactory.createVersion2(settings.thresholdVectordb());
        var contentAggregatorCustom = contentAggregatorFactory.createVersion2(settings);
        var retrievalAugmenterNonLLM = RetrievalAugmentNonLLMImplV2.builder()
                .queryTransformer(queryTransformer)
                .queryRouter(queryRouter)
                .contentAggregator(contentAggregatorCustom)
                .contentInjector(contentInjectorCustom)
                .build();
        String queryJson;
        try{
            queryJson = objectMapper.writeValueAsString(request.query());
        } catch (JsonProcessingException e) {
            log.error("Error serializing query: {}", e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Invalid query format");
        }
        return retrievalAugmenterNonLLM.retrievalJudment(queryJson);

    }
}
