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


import com.example.demo.model.dto.ExtractRequestDTO;
import com.example.demo.service.ExtractContentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/app/v2/legal")
@RequiredArgsConstructor
@Slf4j
public class ExtractContentControllerV2{

    @Qualifier("extractContentServiceImplV2")
    private final ExtractContentService extractContentService;

    @PostMapping("/extract")
    public ResponseEntity<String> extractContent(@RequestBody ExtractRequestDTO extractRequestDTO) {
        // Implement your content extraction logic here
        // For example, you can use regular expressions or NLP techniques to extract relevant information from the text
        String result;
        try{
            result = extractContentService.extractContentV2(extractRequestDTO.content());
        }catch (Exception e) {
            log.error("Error extracting content: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error extracting content");
        }
        if(result == null) return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        else return ResponseEntity.ok(result);

    }
    @PostMapping(value = "/pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> extractContentFromPdf(@RequestParam("file") MultipartFile request){
        String responeDTO;
        try(var streamPdfFile = request.getInputStream()){
            responeDTO = extractContentService.extractContentFromPdfV2(streamPdfFile);
        } catch (Exception e) {
            log.info("Received file: {}, size: {} bytes, contentType: {}",
                    request.getOriginalFilename(),
                    request.getSize(),
                    request.getContentType());
            log.error("Error extracting content from PDF: {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error extracting content from PDF");
        }
        if(responeDTO == null) return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        else return ResponseEntity.ok(responeDTO);
    }


}
