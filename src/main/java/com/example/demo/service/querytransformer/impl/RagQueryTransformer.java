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

package com.example.demo.service.querytransformer.impl;

import com.example.demo.model.dto.RagRetrievalLawRequestDTO;
import com.example.demo.service.querytransformer.QueryTransformerCustom;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.rag.query.Query;
import dev.langchain4j.rag.query.transformer.QueryTransformer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import static com.example.demo.model.enums.CategoryEnum.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class RagQueryTransformer implements QueryTransformerCustom {
    private final ObjectMapper objectMapper;
    @Override
    public Collection<Query> transform(RagRetrievalLawRequestDTO request) {
        List<Query> queries = new ArrayList<>();
        try {
            // Transform the request into a list of queries
            var optionalSummary = Optional.ofNullable(request.getSummary());

            optionalSummary.filter(v -> !v.isBlank())
                    .ifPresent(summary -> queries.add(Query.from(SUMMARY.getPrefix() + request.getSummary())));

            var optionalCauseOfAction = Optional.ofNullable(request.getCauseOfAction());
            optionalCauseOfAction.filter(v -> !v.isBlank())
                    .ifPresent(causeOfAction -> queries.add(Query.from(CAUSE.getPrefix() + request.getCauseOfAction())));

            var optionalFacts = Optional.ofNullable(request.getFacts());
            optionalFacts.filter(v -> !v.isEmpty())
                    .ifPresent(facts -> facts.forEach(fact -> queries.add(Query.from(FACTS.getPrefix() + fact))));

            var optionalLegalRelations = Optional.ofNullable(request.getLegalRelations());
            optionalLegalRelations.filter(v -> !v.isEmpty())
                    .ifPresent(legalRelations ->
                            legalRelations.forEach(legalRelation -> queries.add(Query.from(LEGAL.getPrefix() + legalRelation))));

            var optionalArticles = Optional.ofNullable(request.getArticles());
            optionalArticles.filter(v -> !v.isEmpty())
                    .ifPresent(articles -> articles.forEach(article -> queries.add(Query.from(ARTICLE.getPrefix() + article))));

        } catch (Exception e) {
            log.error("Error parsing query text into RagRetrievalLawRequestDTO: ", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR);
        }
        return queries;
    }
}
