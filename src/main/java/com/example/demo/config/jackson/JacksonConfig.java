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
import com.fasterxml.jackson.databind.Module;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.module.SimpleModule;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.rag.content.DefaultContent;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class JacksonConfig {
    @Bean
    @Primary
    public ObjectMapper objectMapper() {
        var mapper = new ObjectMapper();
        mapper.registerModule(textSegmentModule());
        return mapper;
    }

    @Bean
    public Module textSegmentModule() {
        var module = new SimpleModule("TextSegmentModule");
        module.addSerializer(TextSegment.class, new TextSegmentSerializer());
        module.addDeserializer(TextSegment.class, new TextSegmentDeserializer());
        module.addSerializer(ContentWrapper.class, new ContentSerializer());
        return module;
    }
}
