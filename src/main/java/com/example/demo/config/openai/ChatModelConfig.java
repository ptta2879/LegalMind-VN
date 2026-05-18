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

package com.example.demo.config.openai;

import dev.langchain4j.model.chat.Capability;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ResponseFormat;
import dev.langchain4j.model.chat.request.ResponseFormatType;
import dev.langchain4j.model.chat.request.json.JsonRawSchema;
import dev.langchain4j.model.chat.request.json.JsonSchema;
import dev.langchain4j.model.googleai.GoogleAiGeminiBatchChatModel;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;

import java.time.Duration;

@Slf4j
@Configuration
public class ChatModelConfig {

    @Value("${app.openai.api-key:nothing}")
    private String apiKey;
    @Value("${app.openai.base-url:http://127.0.0.1:3030/v1}")
    private String baseUrl;
    @Value("${app.openai.model-name:gpt-4o-mini}")
    private String modelName;

    // Gemini
    @Value("${app.gemini.api-key:nothing}")
    private String apiKeyGemini;
    @Value("${app.gemini.base-url:http://127.0.0.1:3030/v1}")
    private String baseUrlGemini;
    @Value("${app.gemini.model:gemini-1.5-flash-lite}")
    private String modelNameGemini;
//
//    @Bean(name = "chatModelRAG")
//    @Lazy
//    @Profile("local")
//    public ChatModel chatModelOpenAiLocal() {
//        String rawSchemaForResponseLocal = """
//                {
//                  "type": "OBJECT",
//                  "properties": {
//                    "items": {
//                        "type": "ARRAY",
//                        "items": {
//                            "type": "OBJECT",
//                            "properties": {
//                                "file": {
//                                    "type": "STRING",
//                                },
//                                "idLawDocument": {
//                                    "type": "STRING",
//                                    "description": "Mã số của văn bản luật"
//                                },
//                                "courtOfLaw": {
//                                    "type": "STRING",
//                                    "description": "Cơ quan hoặc tòa án"
//                                },
//                                "summary": {
//                                    "type": "STRING",
//                                },
//                                "overallScore":{
//                                    "type": "NUMBER",
//                                },
//                                "categoryScores":{
//                                    "type": "OBJECT",
//                                    "properties":{
//                                        "category":{
//                                            "type": "STRING",
//                                        },
//                                        "score":{
//                                            "type": "NUMBER",
//                                        }
//                                    }
//                                }
//                            },
//                            "required": ["file", "idLawDocument","courtOfLaw","summary"]
//                        }
//                    }
//                  },
//                  "required": ["items"]
//                }
//                """;
//        log.info("Initializing local ChatModel with baseUrl: {}, modelName: {}", baseUrl, modelName);
//        return OpenAiChatModel.builder()
//                .baseUrl(baseUrl)
//                .apiKey(apiKey)
//                .modelName(modelName)
//                .supportedCapabilities(Capability.RESPONSE_FORMAT_JSON_SCHEMA) // see [2] below
//                .strictJsonSchema(true) // see [2] below
//                .logRequests(true)
//                .logResponses(true)
//                .build();
//    }
    @Bean(name = "openAIChatModel")
    @Lazy
    public ChatModel chatModelOpenAI() {
        return OpenAiChatModel.builder()
                .baseUrl(baseUrl)
                .apiKey(apiKey)
                .modelName(modelName)
                .build();
    }
    @Bean(name = "geminiChatModel")
    @Lazy
    public ChatModel chatModelGemini() {
        String rawSchemaNonIdAndName = """
                {
                  "type": "OBJECT",
                  "properties": {
                    "summary": {
                        "type": "STRING",
                        "description": "Tóm tắt nội dung cốt lõi"
                    },
                    "causeOfAction": {
                        "type": "STRING",
                    },
                    "facts": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                    "legalRelations": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                     articals": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                  },
                  "required": ["summary", "cause_of_action","facts","legal-relations","articals"]
                }
                """;
        return GoogleAiGeminiChatModel.builder()
                .apiKey(apiKeyGemini)
                .modelName(modelNameGemini)
                .responseFormat(parseResponseFormat(rawSchemaNonIdAndName))
                .temperature(0.1)
                .topP(0.8)
                .topK(40)
                .timeout(Duration.ofMinutes(1))
                .build();
    }

    @Bean(name = "chatModelRAG")
    @Lazy
    public ChatModel chatModelGeminiRag() {

        return GoogleAiGeminiChatModel.builder()
                .apiKey(apiKeyGemini)
                .modelName(modelNameGemini)
                .supportedCapabilities(Capability.RESPONSE_FORMAT_JSON_SCHEMA)

                .temperature(0.1)
                .topP(0.8)
                .topK(40)
                .logRequests(true)
                .logResponses(true)
                .timeout(Duration.ofMinutes(5))
                .build();
    }

    @Bean(name = "geminiBatchChatModel")
    @Lazy
    public GoogleAiGeminiBatchChatModel batchChatModel() {
        String rawSchema = """
                {
                  "type": "OBJECT",
                  "properties": {
                    "id":{
                        "type": "STRING",
                    },
                    "fileName: {
                        "type": "STRING",
                    },
                    "summary": {
                        "type": "STRING",
                        "description": "Tóm tắt nội dung cốt lõi"
                    },
                    "causeOfAction": {
                        "type": "STRING",
                    },
                    "facts": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                    "legalRelations": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                     articals": {
                        "type": "ARRAY",
                        "items": {
                            "type": "STRING"
                            }
                        },
                  },
                  "required": ["summary", "cause_of_action","facts","legal-relations","articals"]
                }
                """;
        return GoogleAiGeminiBatchChatModel.builder()
                .apiKey(apiKeyGemini)
                .modelName(modelNameGemini)
                .responseFormat(parseResponseFormat(rawSchema))
                .temperature(0.1)
                .topP(0.8)
                .topK(40)
                .build();
    }

    private ResponseFormat parseResponseFormat(String jsonRaw) {
        JsonRawSchema jsonRawSchema = JsonRawSchema.builder().schema(jsonRaw).build();
        JsonSchema jsonSchema = JsonSchema.builder().rootElement(jsonRawSchema).build();
        return ResponseFormat.builder()
                .type(ResponseFormatType.JSON)
                .jsonSchema(jsonSchema)
                .build();
    }
}
