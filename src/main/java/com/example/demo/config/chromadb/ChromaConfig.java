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

package com.example.demo.config.chromadb;

import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.store.embedding.EmbeddingStore;
import dev.langchain4j.store.embedding.chroma.ChromaApiVersion;
import dev.langchain4j.store.embedding.chroma.ChromaEmbeddingStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Lazy;

@Configuration
public class ChromaConfig {
    @Value("${chroma.server.url:http://thoicuatieuthuong:8000}")
    private String chromaServerUrl;

    @Value("${chroma.tenant:default_tenant}")
    private String chromaTenant;

    @Value("${chroma.database:default_database}")
    private String chromaDatabase;
    @Value("${chroma.collection-name:default_collection}")
    private String collectionName;

    @Value("${chroma.api.key:}")
    private String chromaApiKey;

    @Bean(name = "chromaDb")
    @Lazy
    public EmbeddingStore<TextSegment> embeddingStore() {
        return ChromaEmbeddingStore.builder()
                .apiVersion(ChromaApiVersion.V2)
                .baseUrl(chromaServerUrl)
                .tenantName(chromaTenant)
                .databaseName(chromaDatabase)
                .collectionName(collectionName)
                .logRequests(true)
                .logResponses(true)
                .build();
    }
}
