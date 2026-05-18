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

import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;
import com.fasterxml.jackson.databind.JsonNode;
import dev.langchain4j.data.document.Metadata;
import dev.langchain4j.data.segment.TextSegment;

import java.io.IOException;

public class TextSegmentDeserializer extends JsonDeserializer<TextSegment> {
    @Override
    public TextSegment deserialize(JsonParser jsonParser, DeserializationContext deserializationContext) throws IOException, JacksonException {
        JsonNode node = jsonParser.getCodec().readTree(jsonParser);
        String text = node.path("text").asText();
        var metadata = new Metadata();
        var metadataNode = node.path("metadata");
        if (metadataNode.isObject()) {
            metadataNode.fieldNames().forEachRemaining(entry -> {
                JsonNode metadataSubNode = metadataNode.get(entry);
                if(metadataSubNode.isInt()) metadata.put(entry, metadataSubNode.asInt());
                else if (metadataSubNode.isLong()) metadata.put(entry, metadataSubNode.asLong());
                else if (metadataSubNode.isDouble()) metadata.put(entry, metadataSubNode.asDouble());
                else if (metadataSubNode.isFloat()) metadata.put(entry, metadataSubNode.floatValue());
                else if (metadataSubNode.isTextual()) metadata.put(entry, metadataSubNode.asText());
            });
        }
        return TextSegment.from(text, metadata);
    }
}
