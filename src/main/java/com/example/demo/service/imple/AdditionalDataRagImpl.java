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

import com.example.demo.batch.model.BatchJobFile;
import com.example.demo.batch.model.SummaryFile;
import com.example.demo.batch.model.SummaryFileContext;
import com.example.demo.repository.BatchJobFileRepository;
import com.example.demo.repository.DocumentChuckRepository;
import com.example.demo.repository.GeminiBatchRepository;
import com.example.demo.repository.SummaryFilesRepository;
import com.example.demo.service.AdditionalDataRag;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.model.embedding.EmbeddingModel;
import lombok.Builder;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
@Slf4j
@Builder
public class AdditionalDataRagImpl implements AdditionalDataRag<List<SummaryFileContext>> {
    private final BatchJobFileRepository batchJobFileRepository;
    private final SummaryFilesRepository summaryFilesRepository;
    private final GeminiBatchRepository geminiBatchRepository;
    private final DocumentChuckRepository documentChuckRepository;
    private final ObjectMapper objectMapper;

    @Override
    public List<SummaryFileContext> searchAdditionalData(String filename, @Nullable Long id) {
        Assert.notNull(filename, "Filename must not be null");
        List<SummaryFileContext> summaryFiles = new ArrayList<>();
        var fileNamePdf = filename.concat(".pdf");
        Optional.ofNullable(id).ifPresentOrElse(idValue -> {
                    var batchJobFile = Optional.ofNullable(batchJobFileRepository.findByIdAndFilename(idValue, fileNamePdf))
                            .orElseThrow(() -> new RuntimeException("BatchJobFile not found for id: " + idValue + " and filename: " + filename));
                    var geminiBatch = geminiBatchRepository.findById(batchJobFile.getGeminiBatchId())
                            .orElseThrow(() -> new RuntimeException("GeminiBatch not found for id: " + batchJobFile.getBathJobExecution().getId()));

                    var listSummaryFile = Optional.ofNullable(summaryFilesRepository.findByGeminiBatch(geminiBatch))
                            .orElseThrow(() -> new RuntimeException("SummaryFiles not found for GeminiBatch id: " + geminiBatch.getId()));
                    listSummaryFile.forEach(value -> Optional.ofNullable(value.getSummaryContext())
                            .filter(valueOptional -> !valueOptional.isBlank())
                            .ifPresent(item -> {
                                try {
                                    SummaryFileContext fileContext = objectMapper.readValue(item, SummaryFileContext.class);
                                    summaryFiles.add(fileContext);
                                } catch (JsonProcessingException e) {
                                    log.error("Error parsing summary context for SummaryFile id: {}", value.getId(), e);
                                    throw new RuntimeException(e);
                                }
                            }));


                }
                , () -> {
                    var documentChunk = Optional.ofNullable(documentChuckRepository.findFirstBySourceFileOrderByIdDesc(fileNamePdf))
                            .orElseThrow(() -> new RuntimeException("DocumentChunk not found for source file: " + fileNamePdf));
                    var batchJobFile = Optional.ofNullable(batchJobFileRepository.findByIdAndFilename(documentChunk.getBatchJobFile().getId(), documentChunk.getBatchJobFile().getFilename()))
                            .orElseThrow(() -> new RuntimeException("BatchJobFile not found for filename: " + filename));
                    var geminiBatch = geminiBatchRepository.findById(batchJobFile.getGeminiBatchId())
                            .orElseThrow(() -> new RuntimeException("GeminiBatch not found for id: " + batchJobFile.getBathJobExecution().getId()));
                    var listSummaryFile = Optional.ofNullable(summaryFilesRepository.findByGeminiBatch(geminiBatch))
                            .orElseThrow(() -> new RuntimeException("SummaryFiles not found for GeminiBatch id: " + geminiBatch.getId()));
                    listSummaryFile.forEach(value -> Optional.ofNullable(value.getSummaryContext())
                            .filter(valueOptional -> !valueOptional.isBlank())
                            .ifPresent(item -> {
                                try {
                                    SummaryFileContext fileContext = objectMapper.readValue(item, SummaryFileContext.class);
                                    summaryFiles.add(fileContext);
                                } catch (JsonProcessingException e) {
                                    log.error("Error parsing summary context for SummaryFile id: {}", value.getId(), e);
                                    throw new RuntimeException(e);
                                }
                            }));
                });

        return summaryFiles;
    }

}
