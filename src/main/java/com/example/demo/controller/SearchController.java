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

import com.example.demo.batch.service.jobs.JudgmentConfigJob;
import com.example.demo.model.*;
import com.example.demo.model.dto.RequestSearchDTO;
import com.example.demo.model.dto.ResponseSearchDTO;
import com.example.demo.model.dto.RetrievalLawRequestDTO;
import com.example.demo.service.RagRetrievalService;
import com.example.demo.service.imple.ChromaDBService;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/app/v1")
@Slf4j
@RequiredArgsConstructor
public class SearchController {
    @Autowired
    private ChromaDBService chromaDBService;

    private final RagRetrievalService<List<ContentWrapper>> retrievalService;

    @Value("${app.document.storage.search-file-path}")
    private String searchFilePath;
    private final ObjectMapper objectMapper;


    @PostMapping("/search")
    public ResponseEntity<List<ResponseSearchDTO>> searchTexts(@RequestBody RequestSearchDTO requestSearchDTO) {


        var request = new ChromaRequest();
        request.setCollectionName(JudgmentConfigJob.COLLECTION_NAME);
        request.setNResults(5);
        request.setQueryText(requestSearchDTO.textSearch());
        try {
            if (request.getQueryText() == null || request.getQueryText().isEmpty()) {
                var response = new ResponseSearchDTO(
                        "ERROR",
                        "Failed to search texts: ",
                        null,
                        false,
                        "",
                        "",
                        "",
                        "",
                        ""
                );
                return ResponseEntity.badRequest().body(List.of(response));
            }
            Map<String, Object> searchResult = chromaDBService.searchTexts(
                    request.getCollectionName(),
                    request.getQueryText(),
                    request.getNResults() != null ? request.getNResults() : 5
            );

            boolean success = (boolean) searchResult.getOrDefault("success", false);
            ChromaResponse response = new ChromaResponse(
                    success ? "OK" : "ERROR",
                    (String) searchResult.get("message"),
                    searchResult,
                    success
            );
            /// Now set code is name of file and urlFile is path to file.
            /// Will change to get file from vectorDB
            var fileName = "document (4).pdf";
            var responseDTO = new ArrayList<ResponseSearchDTO>();
            responseDTO.add(new ResponseSearchDTO(
                    success ? "OK" : "ERROR",
                    (String) searchResult.get("message"),
                    searchFilePath.concat("/").concat(fileName),
                    success,
                    "BA-2020-112",
                    "Tranh chấp hợp đồng mua bán đất nền dự án",
                    "Dân sự",
                    "2025",
                    "100"
            ));

            return success ?
                    ResponseEntity.ok(responseDTO) :
                    ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(responseDTO);
        } catch (Exception e) {
            ChromaResponse response = new ChromaResponse(
                    "ERROR",
                    "Failed to search texts: " + e.getMessage(),
                    false
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(List.of(new ResponseSearchDTO(
                    "ERROR",
                    "Failed to search texts: " + e.getMessage(),
                    null,
                    false,
                    "",
                    "",
                    "",
                    "",
                    ""
            )));
        }
    }
    @PostMapping("/retrieve")
    public ResponseEntity<String> retrievalLaw(@RequestBody RetrievalLawRequestDTO requestDTO) {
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
}
