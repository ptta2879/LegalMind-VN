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

import com.example.demo.model.Categories;
import com.example.demo.model.enums.CategoryEnum;
import com.example.demo.model.enums.CategoryType;
import com.example.demo.repository.CategoriesRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.rag.query.Query;
import dev.langchain4j.rag.query.transformer.QueryTransformer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Component
@Slf4j
@RequiredArgsConstructor
public class QueryTransformerV2 implements QueryTransformer {

    private final ObjectMapper objectMapper;
    private final CategoriesRepository categoriesRepository;

    @Override
    @Transactional(readOnly = true)
    public Collection<Query> transform(Query query) {
        String queryString = query.text();
        List<Query> result = new ArrayList<>();
        JsonNode root;
        try {
            root = objectMapper.readTree(queryString);
        } catch (Exception e) {
            log.error("QueryTransformerV2: query isn't json. input='{}'", queryString);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Input query phải là JSON hợp lệ.");
        }

        var listCategory = categoriesRepository.findByStatus(true);
        listCategory.stream()
                .filter(Objects::nonNull)
                .filter(category -> !"N".equalsIgnoreCase(category.getDefaultEnableYn()))
                .filter(category -> root.has(category.getSlug()))
                .forEach(categories -> {
                    var element = root.path(categories.getSlug());
                    if (CategoryType.ARRAY == categories.getCategoriesType().getType() && element.isArray()) {
                        var convertToList = objectMapper.convertValue(element, new TypeReference<List<String>>() {});
                        convertToList.forEach(item -> result.add(Query.from("---"+ categories.getSlug() +"---" + item)));
                    } else if (categories.getCategoriesType().getType() == CategoryType.STRING && !element.asText().isBlank() && element.isTextual()) {
                        result.add(Query.from("---"+ categories.getSlug() +"---" + element.asText()));
                    }
                });

        if (result.isEmpty()) {
            log.error("QueryTransformerV2: cannot generate query.");
            return Collections.emptyList();
        }
        log.info("QueryTransformerV2: generating {} queries from input JSON.", result.size());
        return result;
    }
}
