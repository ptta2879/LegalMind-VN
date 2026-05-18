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

package com.example.demo.config.jackson;

import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.util.CollectionUtils;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Slf4j
public class ContentSerializer extends JsonSerializer<ContentWrapper> {

    @Override
    public void serialize(ContentWrapper content, JsonGenerator gen, SerializerProvider serializers) throws IOException {
        gen.writeStartObject();
        gen.writeStringField("fileName", content.getFileName());
        gen.writeNumberField("overallScore", content.getOverallScore());

        // rawDataMap: category -> rawItem -> list of { queryText: score }
        gen.writeObjectFieldStart("rawDataMap");
        if (!CollectionUtils.isEmpty(content.getRawDataMap())) {
            for (Map.Entry<String, Map<String, List<Map<String, Double>>>> categoryEntry : content.getRawDataMap().entrySet()) {
                gen.writeObjectFieldStart(categoryEntry.getKey());
                if (categoryEntry.getValue() != null) {
                    for (Map.Entry<String, List<Map<String, Double>>> rawItemEntry : categoryEntry.getValue().entrySet()) {
                        gen.writeArrayFieldStart(rawItemEntry.getKey());
                        List<Map<String, Double>> queryScoreList = rawItemEntry.getValue();
                        if (queryScoreList != null) {
                            for (Map<String, Double> queryScore : queryScoreList) {
                                gen.writeStartObject();
                                if (queryScore != null) {
                                    for (Map.Entry<String, Double> qs : queryScore.entrySet()) {
                                        if (qs.getValue() == null) {
                                            gen.writeNullField(qs.getKey());
                                        } else {
                                            gen.writeNumberField(qs.getKey(), qs.getValue());
                                        }
                                    }
                                }
                                gen.writeEndObject();
                            }
                        }
                        gen.writeEndArray();
                    }
                }
                gen.writeEndObject();
            }
        }
        gen.writeEndObject();

        if (CollectionUtils.isEmpty(content.getCategoryMatchCount())) {
            gen.writeArrayFieldStart("categoryScore");
            for (String category : content.getCategoryScore().keySet()) {
                gen.writeStartObject();
                gen.writeObjectField("name", category);
                gen.writeObjectField("score", content.getCategoryScore().get(category));
                gen.writeEndObject();
            }
            gen.writeEndArray();
        } else {
            gen.writeArrayFieldStart("categoryMatchCount");
            content.getCategoryMatchCount().forEach((key, value) -> {
                try {
                    gen.writeStartObject();
                    gen.writeObjectField("name", key);
                    gen.writeObjectField("matchCount", value);
                    gen.writeEndObject();
                } catch (IOException e) {
                    log.error("Error serializing category match count for category {}: {}", key, e.getMessage(), e);
                    throw new RuntimeException(e);
                }
            });
            gen.writeEndArray();
        }
        gen.writeEndObject();
    }
}
