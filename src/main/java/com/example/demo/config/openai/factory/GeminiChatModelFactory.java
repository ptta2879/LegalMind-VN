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

package com.example.demo.config.openai.factory;

import com.example.demo.model.Categories;
import com.example.demo.model.enums.CategoryType;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.model.chat.request.ResponseFormat;
import dev.langchain4j.model.chat.request.ResponseFormatType;
import dev.langchain4j.model.chat.request.json.JsonRawSchema;
import dev.langchain4j.model.chat.request.json.JsonSchema;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.Assert;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class GeminiChatModelFactory {
    private final ObjectMapper objectMapper;
    @Value("${app.gemini.api-key:nothing}")
    private String apiKeyGemini;
    @Value("${app.gemini.base-url:http://127.0.0.1:3030/v1}")
    private String baseUrlGemini;
    @Value("${app.gemini.model:gemini-1.5-flash-lite}")
    private String modelNameGemini;

    public GoogleAiGeminiChatModel createGeminiChatModel(List<Categories> listCategory) throws JsonProcessingException {
        Map<String, Object> properties = new LinkedHashMap<>();
        listCategory.forEach(category -> {
            Assert.notNull(category.getCategoriesType(), "Category type must not be null for category: " + category.getName());
            if(CategoryType.ARRAY == category.getCategoriesType().getType()){
                properties.put(category.getSlug(), Map.of("type", category.getCategoriesType().getType(),
                        "items",Map.of("type", "STRING")));
            }else{
                properties.put(category.getSlug(), Map.of("type", category.getCategoriesType().getType()));
            }
        });
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", "OBJECT");
        schema.put("properties", properties);
        schema.put("required", listCategory.stream().map(Categories::getSlug).toList());

        var rawSchema = objectMapper.writeValueAsString(schema);
        JsonRawSchema jsonRawSchema = JsonRawSchema.builder().schema(rawSchema).build();
        JsonSchema jsonSchema = JsonSchema.builder().rootElement(jsonRawSchema).build();
        var responseFormat = ResponseFormat.builder()
                .type(ResponseFormatType.JSON)
                .jsonSchema(jsonSchema)
                .build();
        return GoogleAiGeminiChatModel.builder()
                .apiKey(apiKeyGemini)
                .modelName(modelNameGemini)
                .responseFormat(responseFormat)
                .temperature(0.1)
                .topP(0.8)
                .topK(40)
                .timeout(Duration.ofMinutes(1))
                .build();
    }
}
