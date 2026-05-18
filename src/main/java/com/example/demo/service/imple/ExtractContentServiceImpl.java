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
import com.example.demo.config.openai.ExtractAssistant;
import com.example.demo.model.dto.ExtractResponeDTO;
import com.example.demo.repository.PromptTemplatesRepository;
import com.example.demo.service.ExtractContentService;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.message.TextContent;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.service.AiServices;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

@Service
@Slf4j
@RequiredArgsConstructor
public class ExtractContentServiceImpl implements ExtractContentService {

    public static final String DEFAULT_MESSAGE = "Hãy tóm tắt nội dung văn bản, xác định các sự kiện pháp lý, quan hệ pháp lý, điều luật áp dụng và lý do khởi kiện từ một văn bản pháp lý.";
    public static final String DEFAULT_SYSTEM_MESSAGE = "Bạn là một trợ lý ảo chuyên về phân tích văn bản pháp lý.";
    @Qualifier("chatModelRAG")
    private final ChatModel chatModel;
    private final PromptTemplatesRepository promptTemplatesRepository;
    @Value("${app.frontend.url-target}")
    private String urlTarget;

    @Override
    public ExtractResponeDTO extractContent(String content) {
        if(content == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Content must not be null");
        var promptTemplate = loadPromptTemplate();
        var assistant = initAssistant(promptTemplate.get(PromptKey.SYSTEM_MESSAGE.getKey()));
        return convertToExtractResponse(assistant.summary(promptTemplate.get(PromptKey.USER_MESSAGE.getKey()), TextContent.from(content)));
    }

    @Override
    public ExtractResponeDTO extractContentFromPdf(InputStream pdfInputStream) {
        var pdfParse = new ApachePdfBoxDocumentParser();
        var document = pdfParse.parse(pdfInputStream);
        var promptTemplate = loadPromptTemplate();
        var assistant = initAssistant(promptTemplate.get(PromptKey.SYSTEM_MESSAGE.getKey()));
        return convertToExtractResponse(assistant.summary(promptTemplate.get(PromptKey.USER_MESSAGE.getKey()), TextContent.from(document.text())));
    }

    private Map<String, String> loadPromptTemplate() {
        return promptTemplatesRepository.findByStatus(true)
                .map(template -> Map.of(PromptKey.USER_MESSAGE.getKey(), template.getUserMessage(), PromptKey.SYSTEM_MESSAGE.getKey(), template.getSystemPrompt()))
                .orElse(Map.of(PromptKey.USER_MESSAGE.getKey(), DEFAULT_MESSAGE, PromptKey.SYSTEM_MESSAGE.getKey(), DEFAULT_SYSTEM_MESSAGE));
    }

    private ExtractAssistant initAssistant(String systemMessage){
        return AiServices.builder(ExtractAssistant.class)
                .chatModel(chatModel)
                .systemMessageProvider(chatMemoryId -> systemMessage)
                .build();
    }
    private ExtractResponeDTO convertToExtractResponse(SummaryAnswerPOJO summaryAnswerPOJO) {
        return new ExtractResponeDTO(summaryAnswerPOJO.getSummary(),
                summaryAnswerPOJO.getCauseOfAction(),
                summaryAnswerPOJO.getFacts(),
                summaryAnswerPOJO.getLegalRelations(),
                summaryAnswerPOJO.getArticles(),
                urlTarget);
    }
    @Getter
    @AllArgsConstructor
    enum PromptKey {
        USER_MESSAGE("userMessage"),
        SYSTEM_MESSAGE("systemMessage");
        private final String key;
    }
}
