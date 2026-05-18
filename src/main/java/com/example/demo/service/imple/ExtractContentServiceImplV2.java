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

import com.example.demo.batch.model.SummaryAnswerPOJO;
import com.example.demo.config.openai.factory.GeminiChatModelFactory;
import com.example.demo.model.dto.ExtractResponeDTO;
import com.example.demo.repository.CategoriesDetailRepository;
import com.example.demo.repository.CategoriesRepository;
import com.example.demo.repository.PromptTemplatesRepository;
import com.example.demo.service.ExtractContentService;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.message.Content;
import dev.langchain4j.data.message.TextContent;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.service.AiServices;
import dev.langchain4j.service.UserMessage;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class ExtractContentServiceImplV2 implements ExtractContentService {

    public interface ExtractAssistant {
        String summary(@UserMessage String userMessage, @UserMessage Content content);
    }

    public static final String DEFAULT_MESSAGE = "Hãy tóm tắt nội dung văn bản, xác định các sự kiện pháp lý, quan hệ pháp lý, điều luật áp dụng và lý do khởi kiện từ một văn bản pháp lý.";
    public static final String DEFAULT_SYSTEM_MESSAGE = "Bạn là một trợ lý ảo chuyên về phân tích văn bản pháp lý.";

    private final PromptTemplatesRepository promptTemplatesRepository;
    @Value("${app.frontend.url-target}")
    private String urlTarget;

    private final GeminiChatModelFactory geminiChatModelFactory;
    private final CategoriesRepository categoriesRepository;

    @Override
    public ExtractResponeDTO extractContent(String content) {
       throw new UnsupportedOperationException("Method not supported, please use extractContentV2 instead");
    }

    @Override
    public ExtractResponeDTO extractContentFromPdf(InputStream pdfInputStream) {
        throw new UnsupportedOperationException("Method not supported, please use extractContentFromPdfV2 instead");
    }

    @Override
    public String extractContentV2(String content){
        if(content == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Content must not be null");
        var promptTemplate = loadPromptTemplate();
        var assistant = initAssistant(promptTemplate.get(ExtractContentServiceImpl.PromptKey.SYSTEM_MESSAGE.getKey()));
        return assistant.summary(promptTemplate.get(ExtractContentServiceImpl.PromptKey.USER_MESSAGE.getKey()), TextContent.from(content));
    }

    @Override
    public String extractContentFromPdfV2(InputStream pdfInputStream){
        var pdfParse = new ApachePdfBoxDocumentParser();
        var document = pdfParse.parse(pdfInputStream);
        var promptTemplate = loadPromptTemplate();
        var assistant = initAssistant(promptTemplate.get(ExtractContentServiceImpl.PromptKey.SYSTEM_MESSAGE.getKey()));
        return assistant.summary(promptTemplate.get(ExtractContentServiceImpl.PromptKey.USER_MESSAGE.getKey()), TextContent.from(document.text()));
    }

    private Map<String, String> loadPromptTemplate() {
        return promptTemplatesRepository.findByStatus(true)
                .map(template -> Map.of(ExtractContentServiceImpl.PromptKey.USER_MESSAGE.getKey(), template.getUserMessage(), ExtractContentServiceImpl.PromptKey.SYSTEM_MESSAGE.getKey(), template.getSystemPrompt()))
                .orElse(Map.of(ExtractContentServiceImpl.PromptKey.USER_MESSAGE.getKey(), DEFAULT_MESSAGE, ExtractContentServiceImpl.PromptKey.SYSTEM_MESSAGE.getKey(), DEFAULT_SYSTEM_MESSAGE));
    }

    private ExtractAssistant initAssistant(String systemMessage){
        try{
            ChatModel chatModel = geminiChatModelFactory.createGeminiChatModel(categoriesRepository.findByStatus(true));
            return AiServices.builder(ExtractAssistant.class)
                    .chatModel(chatModel)
                    .systemMessageProvider(chatMemoryId -> systemMessage)
                    .build();
        } catch (Exception e) {
            log.error("Error while initializing ExtractAssistant: {}", e.getMessage());
            throw new RuntimeException(e);
        }

    }
    @Getter
    @AllArgsConstructor
    enum PromptKey {
        USER_MESSAGE("userMessage"),
        SYSTEM_MESSAGE("systemMessage");
        private final String key;
    }


}
