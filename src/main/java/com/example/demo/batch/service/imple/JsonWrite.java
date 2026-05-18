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

package com.example.demo.batch.service.imple;

import com.example.demo.batch.model.BatchFileStatus;
import com.example.demo.batch.model.SummaryAnswerPOJO;
import com.example.demo.batch.model.SummaryFileContext;
import com.example.demo.batch.service.JsonWritable;
import com.example.demo.model.Categories;
import com.example.demo.model.enums.CategoryType;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Consumer;

@Component
@Qualifier("jsonWriteSimple")
@Lazy
@Slf4j
@RequiredArgsConstructor
public class JsonWrite implements JsonWritable {

    public static final String PARAM_FILE_NAME = "fileName";
    public static final String PARAM_STATUS = "status";
    public static final String PARAM_MESSAGE = "message";
    public static final String PARAM_CONTEXT = "context";

    private final ObjectMapper objectMapper;


    @Override
    public void writeJson(@NonNull String target, @NonNull String pojo, ObjectMapper mapper, @Nullable Consumer<Map<String, String>> updateLogic, @NonNull List<Categories> categoriesList) {
        var fileName = Path.of(target).getFileName().toString();
        fileName = fileName.substring(0, fileName.lastIndexOf(".txt"));
        try {
            JsonNode dataNote = objectMapper.readTree(pojo);
            String finalFileName = fileName;
            categoriesList.forEach(category -> {
                if(CategoryType.STRING == category.getCategoriesType().getType()){
                    writeAtomic(prepareFileName(target, category.getSlug()),
                            prepareValue(finalFileName, category.getSlug(), dataNote.path(category.getSlug()).asText()),
                            mapper,
                            updateLogic,
                            new SummaryFileContext(category.getSlug(), dataNote.path(category.getSlug()).asText()));
                } else if(CategoryType.ARRAY == category.getCategoriesType().getType() && dataNote.path(category.getSlug()).isArray()){
                    writeAtomic(prepareFileName(target, category.getSlug()),
                            prepareValue(finalFileName, category.getSlug(), objectMapper.convertValue(dataNote.path(category.getSlug()), new TypeReference<List<String>>() {
                            })),
                            mapper,
                            updateLogic,
                            new SummaryFileContext(category.getSlug(), objectMapper.convertValue(dataNote.path(category.getSlug()), new TypeReference<List<String>>() {})));

                }
            });
        } catch (Exception e) {
            log.error("Failed to parse JSON for file '{}': {}", fileName, e.getMessage(), e);
            throw new RuntimeException(e);
        }
    }

    private Path prepareFileName(String target, String fileName) {
        var pathResult = target.concat("_").concat(fileName).concat(".json");
        return Path.of(pathResult);
    }

    private WriteJsonPOJO prepareValue(Object... value) {

        return WriteJsonPOJO.builder()
                .fileName((String) value[0])
                .category((String) value[1])
                .mainContent(value[2])
                .build();
    }

    private void writeAtomic(Path target, Object value, ObjectMapper mapper, Consumer<Map<String, String>> updateLogic) {
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp");
        var optionalUpdateLogic = Optional.ofNullable(updateLogic);
        try (OutputStream os = Files.newOutputStream(tmp)) {
            mapper.writeValue(os, value);
            Files.move(tmp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            optionalUpdateLogic.ifPresent(logic ->
                    logic.accept(Map.of(PARAM_FILE_NAME, target.getFileName().toString(),
                            PARAM_STATUS, BatchFileStatus.COMPLETED.name(),
                            PARAM_MESSAGE, "File written successfully")));
        } catch (IOException e) {
            log.error("Failed to write temp file '{}' for target file '{}'", tmp, target, e);
            optionalUpdateLogic.ifPresent(logic ->
                    logic.accept(Map.of(PARAM_FILE_NAME, target.getFileName().toString(),
                            PARAM_STATUS, BatchFileStatus.FAILED.name(),
                            PARAM_MESSAGE, "Failed to write file: " + e.getMessage())));
        }
    }

    private void writeAtomic(Path target, Object value, ObjectMapper mapper, Consumer<Map<String, String>> updateLogic, SummaryFileContext context) {
        Path tmp = target.resolveSibling(target.getFileName() + ".tmp");
        var optionalUpdateLogic = Optional.ofNullable(updateLogic);
        try (OutputStream os = Files.newOutputStream(tmp)) {
            mapper.writeValue(os, value);
            Files.move(tmp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
            var jsonContext = mapper.writeValueAsString(context);
            optionalUpdateLogic.ifPresent(logic ->logic.accept(Map.of(PARAM_FILE_NAME, target.getFileName().toString(),
                    PARAM_STATUS, BatchFileStatus.COMPLETED.name(),
                    PARAM_MESSAGE, "File written successfully",
                    PARAM_CONTEXT, jsonContext)));
        } catch (IOException e) {
            log.error("Failed to write temp file '{}' for target file '{}'", tmp, target, e);
            optionalUpdateLogic.ifPresent(logic ->
                    logic.accept(Map.of(PARAM_FILE_NAME, target.getFileName().toString(),
                            PARAM_STATUS, BatchFileStatus.FAILED.name(),
                            PARAM_MESSAGE, "Failed to write file: " + e.getMessage())));
        }
    }

    @Data
    @Builder
    @AllArgsConstructor
    @NoArgsConstructor
    public static class WriteJsonPOJO {
        private String fileName;
        private String category;
        private Object mainContent;
    }
}
