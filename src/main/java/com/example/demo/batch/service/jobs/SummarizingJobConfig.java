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

package com.example.demo.batch.service.jobs;

import com.example.demo.batch.BatchProperties;
import com.example.demo.batch.config.BatchInfrastructureConfig;
import com.example.demo.batch.model.*;
import com.example.demo.batch.service.JsonWritable;
import com.example.demo.batch.service.FileMovable;
import com.example.demo.batch.service.imple.JsonWrite;
import com.example.demo.config.openai.SummaryAssistant;
import com.example.demo.config.openai.factory.GeminiChatModelFactory;
import com.example.demo.model.Categories;
import com.example.demo.model.CategoriesType;
import com.example.demo.model.enums.CategoryType;
import com.example.demo.util.NormalizeForPdfFileUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.TextDocumentParser;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.message.SystemMessage;
import dev.langchain4j.data.message.TextContent;
import dev.langchain4j.data.message.UserMessage;
import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.chat.request.ChatRequest;
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchError;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchIncomplete;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchName;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchResponse;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchSuccess;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchJobState;
import dev.langchain4j.model.googleai.GoogleAiGeminiBatchChatModel;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import dev.langchain4j.service.AiServices;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.job.parameters.InvalidJobParametersException;
import org.springframework.batch.core.listener.JobExecutionListener;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcPagingItemReader;
import org.springframework.batch.infrastructure.item.database.PagingQueryProvider;
import org.springframework.batch.infrastructure.item.database.builder.JdbcPagingItemReaderBuilder;
import org.springframework.batch.infrastructure.item.database.support.SqlPagingQueryProviderFactoryBean;
import org.springframework.batch.infrastructure.repeat.RepeatStatus;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;
import org.springframework.core.task.SimpleAsyncTaskExecutor;
import org.springframework.core.task.TaskExecutor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.lang.NonNull;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.util.Assert;

import javax.sql.DataSource;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

import static org.springframework.batch.infrastructure.repeat.RepeatStatus.FINISHED;

@Configuration
@Import(BatchInfrastructureConfig.class)
@Slf4j
@RequiredArgsConstructor
public class SummarizingJobConfig {

    private final BatchProperties batchProperties;
    @Value("${app.document.storage.chunk-path}")
    private String chunkOutputPath;
    @Value("${app.document.storage.completed-path}")
    private String completedPath;
    @Value("${app.document.storage.txt-path}")
    private String txtPath;


    private static final String SYSTEM_MESSAGE_DEFAULT = "Bạn là một luật sư và chuyên gia phân tích văn bản pháp luật. Nhiệm vụ của bạn là đọc và tóm tắt văn bản dưới đây. " +
            "Lưu ý: Sử dụng chính xác các thuật ngữ pháp lý có trong văn bản (ví dụ: 'người có thẩm quyền', 'hiệu lực thi hành', 'vi phạm hành chính')." +
            "Không được thêm quan điểm cá nhân hoặc suy diễn ngoài nội dung văn bản.";
    private static final String USER_MESSAGE_DEFAULT = "Hãy tóm tắt đoạn văn bản sau thành một đoạn văn ngắn gọn khoảng 200 chữ, tập trung vào các điểm chính và sử dụng thuật ngữ pháp lý chính xác: ";

    private static final String BATCH_NAME = "Summarizing Batch Job";
    private static final String BATCH_NAME_SIMPLE = "Summarizing Batch Job Non Call Gemini Batch";
    @Value("${app.document.storage.path}")
    private String documentStoragePath;

    private GoogleAiGeminiChatModel chatModel;
    private List<Categories> cacheListCategories;

    @Bean
    public TaskExecutor summarizingTaskExecutor() {
        SimpleAsyncTaskExecutor taskExecutor = new SimpleAsyncTaskExecutor("summarizing-task-executor-");
        taskExecutor.setVirtualThreads(true);
        taskExecutor.setConcurrencyLimit(batchProperties.getConcurrencyLimit());
        return taskExecutor;
    }

    @Bean
    public Job summaryJob(JobRepository jobRepository,
                          @Qualifier("summaryStep") Step summarizingStep,
                          @Qualifier("loadingPromptMessagesStep") Step loadingPromptMessagesStep,
                          @Qualifier("loadingChatModelStep") Step loadingChatModelStep) {
        return new JobBuilder("summaryJob", jobRepository)
                .validator(parameters -> {
                    File folder = new File(documentStoragePath);
                    if (!folder.isDirectory() || !folder.exists()) {
                        throw new InvalidJobParametersException(
                                "Document storage path does not exist or is not a directory: "
                                        + documentStoragePath);
                    }
                })
                .start(loadingPromptMessagesStep)
                .next(loadingChatModelStep)
                .next(summarizingStep)
                .listener(new JobExecutionListener() {
                    @Override
                    public void beforeJob(JobExecution jobExecution) {
                        try {
                            // init single time chunkOutputPath for all threads to write chunk files
                            Path targetPath = Path.of(chunkOutputPath);
                            Files.createDirectories(targetPath);
                            // init for completed path to move original file after processing
                            Path targetPathCompleted = Path.of(completedPath);
                            Files.createDirectories(targetPathCompleted);
                        } catch (IOException e) {
                            throw new RuntimeException("Could not create target directory", e);
                        }
                    }

                    @Override
                    public void afterJob(JobExecution jobExecution) {

                    }
                })
                .build();
    }

    /**
     *
     * This step will read PDF file and send to gemini batch process.
     * It will run when app.summary.strategy is batch, if not, it will be skipped and you can implement another strategy in other step.
     *
     */
    @Bean(name = "summaryStep")
    @ConditionalOnProperty(name = "app.summary.strategy", havingValue = "batch")
    public Step summarizingStep(
            JobRepository jobRepository,
            PlatformTransactionManager transactionManager,
            JdbcPagingItemReader<BatchJobFile> readFileForSummarizing,
            ItemProcessor<BatchJobFile, SummaryItemWriterWrapper> summarizeFileChatRequestItemProcessor,
            ItemWriter<SummaryItemWriterWrapper> summarizingFileItemWriter,
            TaskExecutor summarizingTaskExecutor) {
        return new StepBuilder("summarizingStep", jobRepository)
                .<BatchJobFile, SummaryItemWriterWrapper>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(readFileForSummarizing)
                .processor(summarizeFileChatRequestItemProcessor)
                .writer(summarizingFileItemWriter)
//                .taskExecutor(summarizingTaskExecutor)
                .build();
    }

    @Bean
    public Step loadingPromptMessagesStep(JobRepository jobRepository, Tasklet loadingMessage) {
        return new StepBuilder("loadingPromptMessagesStep", jobRepository)
                .tasklet(loadingMessage)
                .build();
    }

    @Bean
    public Step loadingChatModelStep(JobRepository jobRepository, Tasklet loadingChatModel) {
        return new StepBuilder("loadingChatModelStep", jobRepository)
                .tasklet(loadingChatModel)
                .build();
    }

    @Bean
    public Tasklet loadingMessage(DataSource dataSource) {
        return (stepContribution, chunkContext) -> {
            log.info("Locking for system and user message...");
            Optional<PromptTemplates> optionalResult = getPromptTemplates(dataSource);
            // Get default.
            var getObject = optionalResult.orElse(PromptTemplates.builder()
                    .systemPrompt(SYSTEM_MESSAGE_DEFAULT)
                    .userMessage(USER_MESSAGE_DEFAULT)
                    .build());
            chunkContext.getStepContext().getStepExecution().getJobExecution().getExecutionContext().put("message.system", getObject.getSystemPrompt());
            chunkContext.getStepContext().getStepExecution().getJobExecution().getExecutionContext().put("message.user", getObject.getUserMessage());
            return FINISHED;
        };
    }

    private static Optional<PromptTemplates> getPromptTemplates(DataSource dataSource) {
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        return Optional.ofNullable(jdbcTemplate.queryForObject("SELECT * FROM PROMPT_TEMPLATES WHERE STATUS = 1",
                (rs, rowNum) -> PromptTemplates.builder()
                        .id(rs.getLong("ID"))
                        .systemPrompt(rs.getString("SYSTEM_PROMPT"))
                        .userMessage(rs.getString("USER_MESSAGE"))
                        .status(rs.getBoolean("STATUS"))
                        .build()));
    }

    @Bean
    public Tasklet loadingChatModel(DataSource dataSource, GeminiChatModelFactory geminiChatModelFactory) {
        return (stepContribution, chunkContext) -> {
            log.info("Loading categories and init model...");
            JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
            cacheListCategories = jdbcTemplate.query("SELECT c.*, ct.TYPE FROM CATEGORIES c left join CATEGORIES_TYPE ct on c.ID=ct.CATEGORY_ID WHERE STATUS = 1",
                        (rs, rowNum) -> {
                            var categoriesType = new CategoriesType();
                            categoriesType.setType(CategoryType.valueOf(rs.getString("TYPE")));
                            var categories = Categories.builder()
                                    .id(rs.getInt("ID"))
                                    .name(rs.getString("NAME"))
                                    .slug(rs.getString("SLUG"))
                                    .description(rs.getString("DESCRIPTION"))
                                    .status(rs.getBoolean("STATUS"))
                                    .categoriesType(categoriesType)
                                    .build();
                            log.info("Category: {}", categories);
                            return categories;
                        });
            chatModel = geminiChatModelFactory.createGeminiChatModel(cacheListCategories);
            return FINISHED;
        };
    }

    @Bean
    @StepScope
    public JdbcPagingItemReader<BatchJobFile> readFileForSummarizing(DataSource dataSource,
                                                                     PagingQueryProvider readFileForSummarizingQuery) throws Exception {
        return new JdbcPagingItemReaderBuilder<BatchJobFile>()
                .name("readFileForSummarizing")
                .dataSource(dataSource)
                .pageSize(batchProperties.getChunkSize())
                .maxItemCount(5)
                .saveState(true)
                .queryProvider(readFileForSummarizingQuery)
                .beanRowMapper(BatchJobFile.class)
                .parameterValues(Map.of(
                        "summarizing_status", BatchJobState.BATCH_STATE_PENDING.name()))
                .build();
    }

    @Bean
    public PagingQueryProvider readFileForSummarizingQuery(DataSource dataSource) throws Exception {
        SqlPagingQueryProviderFactoryBean sqlPagingQueryProviderFactoryBean = new SqlPagingQueryProviderFactoryBean();
        sqlPagingQueryProviderFactoryBean.setDataSource(dataSource);
        sqlPagingQueryProviderFactoryBean.setSelectClause("SELECT *");
        sqlPagingQueryProviderFactoryBean.setFromClause("FROM BATCH_JOB_FILES");
        sqlPagingQueryProviderFactoryBean.setWhereClause("WHERE SUMMARIZING_STATUS = :summarizing_status and GEMINI_BATCH_ID is null and TXT_STATUS = 'COMPLETED' and TXT_FILENAME is not null");
        sqlPagingQueryProviderFactoryBean.setSortKey("id");
        return sqlPagingQueryProviderFactoryBean.getObject();
    }


    @Bean
    @StepScope
    public ItemProcessor<BatchJobFile, SummaryItemWriterWrapper> summarizeFileChatRequestItemProcessor(
            @Value("#{jobExecutionContext['message.system']}")
            String systemMessage,
            @Value("#{jobExecutionContext['message.user']}")
            String userMessage) {

        return batchJobFile -> {
            log.info("Processing file for summarizing: {}", batchJobFile.getFilename());
            var parser = new ApachePdfBoxDocumentParser();
            var filePath = Path.of(documentStoragePath).resolve(batchJobFile.getFilename());
            Document item = FileSystemDocumentLoader.loadDocument(filePath, parser);
            var itemNormalizing = Document.from(NormalizeForPdfFileUtil.normalizeForChunking(item.text()),
                    item.metadata());
            StringBuilder sb = new StringBuilder();
            sb.append("Thông tin văn bản với ID và tên văn bản lần lượt là: ")
                    .append(batchJobFile.getId())
                    .append(", ")
                    .append(batchJobFile.getFilename())
                    .append(". ")
                    .append(userMessage)
                    .append(itemNormalizing.text());
            return new SummaryItemWriterWrapper(
                    ChatRequest.builder()
                            .messages(SystemMessage.from(systemMessage))
                            .messages(UserMessage.from(sb.toString()))
                            .build(),
                    batchJobFile.getId()
            );
        };
    }

    @Bean
    @StepScope
    public ItemWriter<SummaryItemWriterWrapper> summarizingFileItemWriter(DataSource dataSource,
                                                                          @Qualifier("geminiBatchChatModel")
                                                                          GoogleAiGeminiBatchChatModel batchModel) {
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        String sql = "INSERT INTO GEMINI_BATCH (ID, GOOGLE_ID, BATCH_NAME, STATUS, SUBMIT_AT, COMMIT_AT) VALUES (?, ?,?,?,?,?);";
        String sqlUpdateBatchJobFile = "UPDATE BATCH_JOB_FILES SET GEMINI_BATCH_ID = ?, SUMMARIZING_STATUS = ?, LAST_UPDATED = ? WHERE ID = ?";
        return chunk -> {
            List<ChatRequest> chatRequests = chunk.getItems().stream()
                    .map(SummaryItemWriterWrapper::chatRequest)
                    .toList();
            List<Long> batchJobFileIds = chunk.getItems().stream()
                    .map(SummaryItemWriterWrapper::batchJobFileId)
                    .toList();
            BatchResponse<ChatResponse> response = batchModel.createBatchInline(BATCH_NAME, 100L, chatRequests);
            BatchName batchName = switch (response) {
                case BatchIncomplete incomplete -> incomplete.batchName();
                case BatchSuccess success -> success.batchName();
                case BatchError error -> throw new RuntimeException("Failed: " + error.message());
            };
            var geminiId = jdbcTemplate.queryForObject("SELECT NEXT VALUE FOR GEMINI_BATCH_SEQ", Long.class);
            Assert.notNull(geminiId, "Failed to get gemini batch id from sequence");
            jdbcTemplate.update(sql, ps -> {
                ps.setLong(1, geminiId);
                ps.setString(2, batchName.value());
                ps.setString(3, BATCH_NAME);
                ps.setString(4, BatchJobState.BATCH_STATE_PENDING.name());
                ps.setTimestamp(5, Timestamp.from(Instant.now()));
                ps.setTimestamp(6, Timestamp.from(Instant.now()));
            });
            // Update Batch job files
            jdbcTemplate.batchUpdate(sqlUpdateBatchJobFile, batchJobFileIds,
                    batchJobFileIds.size(),
                    (ps, argument) -> {
                        ps.setLong(1, geminiId);
                        ps.setString(2, BatchJobState.BATCH_STATE_RUNNING.name());
                        ps.setTimestamp(3, Timestamp.from(Instant.now()));
                        ps.setLong(4, argument);
                    });
        };
    }

    /**
     *
     * Call gemini chatbot
     *
     * @return
     */

    @Bean(name = "summaryStep")
    @ConditionalOnProperty(name = "app.summary.strategy", havingValue = "simple", matchIfMissing = true)
    public Step summarizingSimpleStep(
            JobRepository jobRepository,
            PlatformTransactionManager transactionManager,
            JdbcPagingItemReader<BatchJobFile> readFileForSummarizing,
            @Qualifier("summarizeFileSimpleItemProcessorTxt")
            ItemProcessor<BatchJobFile, SummaryItemWriterSimpleWrapper> summarizeFileSimpleItemProcessorTxt,
            ItemWriter<SummaryItemWriterSimpleWrapper> summarizingFileSimpleItemWriter,
            TaskExecutor summarizingTaskExecutor) {
        return new StepBuilder("summarizingStep", jobRepository)
                .<BatchJobFile, SummaryItemWriterSimpleWrapper>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(readFileForSummarizing)
                .processor(summarizeFileSimpleItemProcessorTxt)
                .writer(summarizingFileSimpleItemWriter)
//                .taskExecutor(summarizingTaskExecutor)
                .build();
    }

    @Bean
    @StepScope
    public ItemProcessor<BatchJobFile, SummaryItemWriterSimpleWrapper> summarizeFileSimpleItemProcessorTxt(
            @Value("#{jobExecutionContext['message.system']}")
            String systemMessage,
            @Value("#{jobExecutionContext['message.user']}")
            String userMessage) {
        Assert.notNull(chatModel, "Chat model must be initialized before using summarizeFileSimpleItemProcessorTxt");
        SummaryAssistant assistant = AiServices.builder(SummaryAssistant.class)
                .chatModel(chatModel)
                .systemMessageProvider(chatMemoryId -> systemMessage)
                .build();
        return batchJobFile -> {
            log.info("summarizeFileSimpleItemProcessorTxt(): Processing file for summarizing: {}", batchJobFile.getTxtFilename());
            try{
                var filePath = Path.of(txtPath).resolve(batchJobFile.getTxtFilename());
                Document item = FileSystemDocumentLoader.loadDocument(filePath, new TextDocumentParser());
                TextContent content = TextContent.from(NormalizeForPdfFileUtil.normalizeForChunking(item.text()));
                var resultOfSummary = assistant.summary(userMessage, content);
                return new SummaryItemWriterSimpleWrapper(batchJobFile.getId(), batchJobFile.getTxtFilename(), resultOfSummary, UUID.randomUUID().toString());
            } catch (Exception e) {
                log.error("Error summarizeFileSimpleItemProcessorTxt() file {}: {}", batchJobFile.getTxtFilename(), e.getMessage(), e);
                return SummaryItemWriterSimpleWrapper.failed(batchJobFile.getId(), batchJobFile.getTxtFilename(), e.getMessage());
            }
        };
    }

    /**
     * @deprecated using txt file change to @summarizeFileSimpleItemProcessorTxt()
     *
     */
    @Deprecated
    @Bean
    @StepScope
    public ItemProcessor<BatchJobFile, SummaryItemWriterSimpleWrapper> summarizeFileSimpleItemProcessor(
            @Value("#{jobExecutionContext['message.system']}")
            String systemMessage,
            @Value("#{jobExecutionContext['message.user']}")
            String userMessage,
            @Qualifier("geminiChatModel")
            ChatModel chatModel) {

        SummaryAssistant assistant = AiServices.builder(SummaryAssistant.class)
                .chatModel(chatModel)
                .systemMessageProvider(chatMemoryId -> systemMessage)
                .build();
        return batchJobFile -> {
            log.info("Processing file for summarizing: {}", batchJobFile.getFilename());
            var parser = new ApachePdfBoxDocumentParser();
            var filePath = Path.of(documentStoragePath).resolve(batchJobFile.getFilename());
            Document item = FileSystemDocumentLoader.loadDocument(filePath, parser);
            var itemNormalizing = Document.from(NormalizeForPdfFileUtil.normalizeForChunking(item.text()),
                    item.metadata());
            TextContent content = TextContent.from(itemNormalizing.text());
            var resultOfSummary = assistant.summary(userMessage, content);
            return new SummaryItemWriterSimpleWrapper(batchJobFile.getId(), batchJobFile.getFilename(), resultOfSummary, UUID.randomUUID().toString());
        };
    }

    @Bean
    @StepScope
    public ItemWriter<SummaryItemWriterSimpleWrapper> summarizingFileSimpleItemWriter(DataSource dataSource, ObjectMapper objectMapper,
                                                                                      @Qualifier("jsonWriteSimple") JsonWritable jsonWrite) {
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        String sql = "INSERT INTO GEMINI_BATCH (ID, GOOGLE_ID, BATCH_NAME, STATUS, SUBMIT_AT, COMMIT_AT) VALUES (?,?,?,?,?,?);";
        String sqlUpdateBatchJobFile = "UPDATE BATCH_JOB_FILES SET GEMINI_BATCH_ID = ?, SUMMARIZING_STATUS = ?, LAST_UPDATED = ?, STATUS = ? WHERE ID = ?";
        String sqlInsertSummaryFile = "INSERT INTO SUMMARY_FILES (ID, FILENAME, STATUS, MESSAGE, GEMINI_ID, CREATE_TIME, LAST_UPDATED, SUMMARY_CONTEXT) VALUES (NEXT VALUE FOR SUMMARY_FILES_SEQ, ?,?,?,?,?,?,?);";
        return chunk -> {
            chunk.getItems().forEach(item -> {
                if (!item.isSuccess()) {
                    // Handle failed item - file not found or processing error
                    log.error("Skipping failed item: {} - Reason: {}", item.fileName(), item.errorMessage());
                    var geminiId = Optional.of(jdbcTemplate.queryForObject("SELECT NEXT VALUE FOR GEMINI_BATCH_SEQ", Long.class));
                    jdbcTemplate.update(sqlUpdateBatchJobFile, ps -> {
                        ps.setLong(1, geminiId.get());
                        ps.setString(2, "FAILED");
                        ps.setTimestamp(3, Timestamp.from(Instant.now()));
                        ps.setString(4, BatchFileStatus.FAILED.name());
                        ps.setLong(5, item.batchJobFileId());
                    });
                    jdbcTemplate.update(sql, ps -> {
                        ps.setLong(1, geminiId.get());
                        ps.setString(2, "ERROR-" + System.currentTimeMillis());
                        ps.setString(3, BATCH_NAME_SIMPLE);
                        ps.setString(4, "FAILED");
                        ps.setTimestamp(5, Timestamp.from(Instant.now()));
                        ps.setTimestamp(6, Timestamp.from(Instant.now()));
                    });
                    return;
                }
                
                // Handle successful item
                var geminiId = Optional.of(jdbcTemplate.queryForObject("SELECT NEXT VALUE FOR GEMINI_BATCH_SEQ", Long.class));
                jdbcTemplate.update(sqlUpdateBatchJobFile, ps -> {
                    ps.setLong(1, geminiId.get());
                    ps.setString(2, BatchJobState.BATCH_STATE_SUCCEEDED.name());
                    ps.setTimestamp(3, Timestamp.from(Instant.now()));
                    ps.setString(4, BatchFileStatus.PENDING.name());
                    ps.setLong(5, item.batchJobFileId());
                });
                jdbcTemplate.update(sql, ps -> {
                    ps.setLong(1, geminiId.get());
                    ps.setString(2, item.geminiId());
                    ps.setString(3, BATCH_NAME_SIMPLE);
                    ps.setString(4, BatchJobState.BATCH_STATE_SUCCEEDED.name());
                    ps.setTimestamp(5, Timestamp.from(Instant.now()));
                    ps.setTimestamp(6, Timestamp.from(Instant.now()));
                });
                // write JSON file to local disk based on element in object ##SummaryAnswerPOJO.java
                var targetFile = chunkOutputPath.concat("/").concat(item.fileName().concat("_").concat(item.geminiId()));

                jsonWrite.writeJson(targetFile, item.answer(), objectMapper,
                        params -> jdbcTemplate.update(sqlInsertSummaryFile, ps -> {
                            ps.setString(1, params.get(JsonWrite.PARAM_FILE_NAME));
                            ps.setString(2, params.get(JsonWrite.PARAM_STATUS));
                            ps.setString(3, params.get(JsonWrite.PARAM_MESSAGE));
                            ps.setLong(4, geminiId.get());
                            ps.setTimestamp(5, Timestamp.from(Instant.now()));
                            ps.setTimestamp(6, Timestamp.from(Instant.now()));
                            ps.setString(7, params.get(JsonWrite.PARAM_CONTEXT));
                        }), cacheListCategories);
                // Move txt file to completed
                movePdfFile().movePdf(
                        txtPath,
                        completedPath,
                        item.fileName());
            });

        };
    }


    private FileMovable movePdfFile() {
        return (sourcePath, targetPath, fileName) -> {
            try {
                var source = Path.of(sourcePath).resolve(fileName);
                var target = Path.of(targetPath).resolve(fileName);
                Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                log.error("Failed to move file '{}' to completed directory", fileName, e);
                throw new RuntimeException("Failed to move file '" + fileName + "' to completed directory", e);
            }
        };
    }
}
