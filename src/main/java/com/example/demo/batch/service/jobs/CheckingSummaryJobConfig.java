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
import dev.langchain4j.model.chat.response.ChatResponse;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchError;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchName;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchResponse;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchJobState;
import dev.langchain4j.model.googleai.BatchRequestResponse.BatchSuccess;
import dev.langchain4j.model.googleai.GoogleAiGeminiBatchChatModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcPagingItemReader;
import org.springframework.batch.infrastructure.item.database.PagingQueryProvider;
import org.springframework.batch.infrastructure.item.database.builder.JdbcPagingItemReaderBuilder;
import org.springframework.batch.infrastructure.item.database.support.SqlPagingQueryProviderFactoryBean;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import tools.jackson.databind.ObjectMapper;

import javax.sql.DataSource;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

@Configuration
@Import(BatchInfrastructureConfig.class)
@Slf4j
@RequiredArgsConstructor
public class CheckingSummaryJobConfig {

    private final BatchProperties batchProperties;
    @Qualifier("geminiBatchChatModel")
    private final GoogleAiGeminiBatchChatModel batchModel;

    @Bean
    public Job checkingSummaryJob(JobRepository jobRepository, Step stepToCheckGeminiBatchSummary) {
        return new JobBuilder("checkingSummaryJob", jobRepository)
                .start(stepToCheckGeminiBatchSummary)
                .build();
    }

    @Bean
    public Step stepToCheckGeminiBatchSummary(JobRepository jobRepository,
                                              PlatformTransactionManager transactionManager,
                                              JdbcPagingItemReader<GeminiBatch> readerGeminiBatch,
                                              ItemProcessor<GeminiBatch, CheckingGeminiBatchWriterWrapper> geminiBatchItemProcessor,
                                              ItemWriter<CheckingGeminiBatchWriterWrapper> geminiBatchItemWriter) {
        return new StepBuilder("stepToCheckGeminiBatchSummary", jobRepository)
                .<GeminiBatch, CheckingGeminiBatchWriterWrapper>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(readerGeminiBatch)
                .processor(geminiBatchItemProcessor)
                .writer(geminiBatchItemWriter)
                .build();
    }

    @Bean
    @StepScope
    public JdbcPagingItemReader<GeminiBatch> readerGeminiBatch(DataSource dataSource,
                                                               PagingQueryProvider queryProviderGeminiBatch) throws Exception {
        return new JdbcPagingItemReaderBuilder<GeminiBatch>()
                .name("readerGeminiBatch")
                .dataSource(dataSource)
                .pageSize(batchProperties.getChunkSize())
                .saveState(true)
                .queryProvider(queryProviderGeminiBatch)
                .beanRowMapper(GeminiBatch.class)
                .parameterValues(Map.of(
                        "status", BatchJobState.BATCH_STATE_PENDING.name()))
                .build();
    }

    @Bean
    public PagingQueryProvider queryProviderGeminiBatch(DataSource dataSource) throws Exception {
        SqlPagingQueryProviderFactoryBean sqlPagingQueryProviderFactoryBean = new SqlPagingQueryProviderFactoryBean();
        sqlPagingQueryProviderFactoryBean.setDataSource(dataSource);
        sqlPagingQueryProviderFactoryBean.setSelectClause("SELECT *");
        sqlPagingQueryProviderFactoryBean.setFromClause("FROM GEMINI_BATCH");
        sqlPagingQueryProviderFactoryBean.setWhereClause("WHERE STATUS = :status");
        sqlPagingQueryProviderFactoryBean.setSortKey("id");
        return sqlPagingQueryProviderFactoryBean.getObject();
    }

    @Bean
    @StepScope
    public ItemProcessor<GeminiBatch, CheckingGeminiBatchWriterWrapper> geminiBatchItemProcessor() {
        return geminiBatchItem -> {
            var summaryFileList = new ArrayList<SummaryFile>();
            BatchResponse<ChatResponse> resultFromGeminiServer = batchModel.retrieveBatchResults(new BatchName(geminiBatchItem.getGoogleId()));
            if (resultFromGeminiServer instanceof BatchSuccess success) {
                log.info("Successfully retrieved Gemini Batch result");
                geminiBatchItem.setStatus(BatchJobState.BATCH_STATE_SUCCEEDED.name());
                geminiBatchItem.setCommitAt(Instant.now());
                // Success request.
                for (int i = 0; i < success.responses().size(); i++) {
                    ChatResponse chatResponse = (ChatResponse) success.responses().get(i);
                    summaryFileList.add(SummaryFile.builder()
                            .summaryContext(chatResponse.aiMessage().text())
                            .status(BatchJobState.BATCH_STATE_SUCCEEDED.name())
                            .message("SUCCESS")
                            .geminiId(geminiBatchItem.getId())
                            .createTime(Instant.now())
                            .lastUpdated(Instant.now())
                            .build());
                }

                // Handle any individual request failures
                if (!success.errors().isEmpty()) {
                    log.error("Failed requests: " + success.errors().size());
                    for (var error : success.errors()) {
                        log.error("Request failed with error: ");
                        summaryFileList.add(SummaryFile.builder()
                                .status(BatchJobState.BATCH_STATE_FAILED.name())
                                .geminiId(geminiBatchItem.getId())
                                .summaryContext("")
                                .createTime(Instant.now())
                                .lastUpdated(Instant.now())
                                .build());
                    }
                }
                return new CheckingGeminiBatchWriterWrapper(geminiBatchItem, summaryFileList);
            } else if (resultFromGeminiServer instanceof BatchError error) {
                log.info("Gemini Batch Error {}", error.message());
                geminiBatchItem.setStatus(BatchJobState.BATCH_STATE_FAILED.name());
                geminiBatchItem.setCommitAt(Instant.now());
                return new CheckingGeminiBatchWriterWrapper(geminiBatchItem, Collections.emptyList());
            } else {
                return null;
            }
        };
    }

    @Bean
    @StepScope
    public ItemWriter<CheckingGeminiBatchWriterWrapper> geminiBatchItemWriter(DataSource dataSource) {
        var jdbcTemplate = new JdbcTemplate(dataSource);
        var insertSummaryFiles = "INSERT INTO SUMMARY_FILES (ID, FILENAME, STATUS, MESSAGE, GEMINI_ID, CREATE_TIME, LAST_UPDATED, SUMMARY_CONTEXT)" +
                " VALUES (NEXT VALUE FOR SUMMARY_FILES_SEQ,  ?,?,?,?,?,?,?);";
        var updateBatchJobFile = "UPDATE BATCH_JOB_FILES SET SUMMARIZING_STATUS = ?, LAST_UPDATED = ? WHERE GEMINI = ?";
        var updateGeminiBatch = "UPDATE GEMINI_BATCH SET STATUS = ?, COMMIT_AT = ? WHERE ID = ?";
        var objectMapper = new ObjectMapper();
        return chunk -> {
            if (chunk.isEmpty()) return;

            var listGeminiBatchUpdate = new ArrayList<GeminiBatch>();

            chunk.getItems().forEach(checkingGeminiBatchWriterWrapper -> {
                listGeminiBatchUpdate.add(checkingGeminiBatchWriterWrapper.geminiBatch());


                if (!checkingGeminiBatchWriterWrapper.summarizeFile().isEmpty()) {
                    jdbcTemplate.batchUpdate(insertSummaryFiles,
                            checkingGeminiBatchWriterWrapper.summarizeFile(),
                            checkingGeminiBatchWriterWrapper.summarizeFile().size(),
                            (ps, argument) -> {
                                ps.setString(1, argument.getFilename());
                                ps.setString(2, argument.getStatus());
                                ps.setString(3, argument.getMessage());
                                ps.setLong(4, argument.getGeminiId());
                                ps.setTimestamp(5, Timestamp.from(Instant.now()));
                                ps.setTimestamp(6, Timestamp.from(Instant.now()));
                                ps.setString(7, argument.getSummaryContext());
                            });


                }
                // Update Batch job files
                jdbcTemplate.batchUpdate(updateBatchJobFile, listGeminiBatchUpdate,
                        listGeminiBatchUpdate.size(),
                        (ps, item) -> {
                            ps.setString(1, item.getStatus());
                            ps.setTimestamp(2, Timestamp.from(Instant.now()));
                            ps.setString(3, item.getGoogleId());
                        });
                // update Gemini batch
                jdbcTemplate.batchUpdate(updateGeminiBatch,
                        listGeminiBatchUpdate,
                        listGeminiBatchUpdate.size(),
                        (ps, item) -> {
                            ps.setString(1, item.getStatus());
                            ps.setTimestamp(2, Timestamp.from(Instant.now()));
                            ps.setLong(3, item.getId());
                        });
            });

        };
    }
}
