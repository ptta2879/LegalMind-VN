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

package com.example.demo.controller;

import com.example.demo.model.Categories;
import com.example.demo.model.dto.RetrievalLawRequestDTOV2;
import com.example.demo.service.CategoriesService;
import com.example.demo.service.RetrievalService;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/app/v2")
@Slf4j
@RequiredArgsConstructor
public class RetrievalController {
    private final ObjectMapper objectMapper;

    private final RetrievalService retrievalService;

    private final CategoriesService categoriesService;

    @PostMapping("/retrieve")
    public ResponseEntity<String> retrievalLaw(@RequestBody RetrievalLawRequestDTOV2 requestDTO) {
        List<ContentWrapper> result = retrievalService.retrieveBaseRagLawDocuments(requestDTO);
        String resultJson;
        try {
            resultJson = objectMapper.writeValueAsString(result);
        } catch (JsonProcessingException e){
            log.error("Error retrievalLaw() {}",e.getMessage(), e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to retrieve law documents: " + e.getMessage(), e);
        }
        return ResponseEntity.ok(resultJson);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Categories>> getActiveCategories() {
        List<Categories> categories = categoriesService.getActiveCategories();
        return ResponseEntity.ok(categories);
    }
}
