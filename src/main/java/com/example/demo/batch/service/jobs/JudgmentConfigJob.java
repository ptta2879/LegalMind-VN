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
import com.example.demo.batch.service.FileMovable;
import com.example.demo.batch.service.imple.JsonWrite;
import com.example.demo.batch.service.store.DocumentChunkCache;
import com.example.demo.service.VectorDBAddable;
import com.example.demo.util.NormalizeForPdfFileUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.data.document.Metadata;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.googleai.BatchRequestResponse;
import dev.langchain4j.store.embedding.EmbeddingStore;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.batch.core.ExitStatus;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.listener.JobExecutionListener;
import org.springframework.batch.core.listener.StepExecutionListener;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.StepExecution;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.core.step.tasklet.Tasklet;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemReader;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcBatchItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcPagingItemReader;
import org.springframework.batch.infrastructure.item.database.PagingQueryProvider;
import org.springframework.batch.infrastructure.item.database.builder.JdbcBatchItemWriterBuilder;
import org.springframework.batch.infrastructure.item.database.builder.JdbcPagingItemReaderBuilder;
import org.springframework.batch.infrastructure.item.database.support.SqlPagingQueryProviderFactoryBean;
import org.springframework.batch.infrastructure.item.support.CompositeItemWriter;
import org.springframework.batch.infrastructure.repeat.RepeatStatus;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.DataClassRowMapper;
import org.springframework.transaction.PlatformTransactionManager;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.*;

import org.springframework.core.task.AsyncTaskExecutor;
import org.springframework.core.task.VirtualThreadTaskExecutor;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

import javax.sql.DataSource;

/**
 * This configuration class defines a batch job named "judgmentJob" that consists of two steps:
 * 1. pdfReadingStep: A step responsible for reading PDF files.
 * 2. dataProcessingStep: A step responsible for processing the data read from the PDF files.
 */
@Configuration
@Import(BatchInfrastructureConfig.class)
@Slf4j
@RequiredArgsConstructor
public class JudgmentConfigJob {

    public static final String COLLECTION_NAME = "legal_documents";


    @Value("${app.document.storage.path}")
    private String documentStoragePath;
    @Value("${app.document.storage.chunk-path}")
    private String chunkStoragePath;
    @Value("${app.document.storage.completed-path}")
    private String completedPath;


    private final BatchProperties batchProperties;

    private final DocumentChunkCache documentChunkCache;


    //Define the job with its steps
    @Bean
    public Job judgmentJob(JobRepository jobRepository,
                           Step documentHandlerStep) {
        return new JobBuilder("judgmentJob", jobRepository)
                .start(documentHandlerStep)
                .listener(new JobExecutionListener() {
                    @Override
                    public void beforeJob(@NonNull JobExecution jobExecution) {
                        log.info("Job is starting...");
                    }

                    @Override
                    public void afterJob(@NonNull JobExecution jobExecution) {

                        log.info("Job has finished with status: {}", jobExecution.getStatus());
                        jobExecution.getStepExecutions().stream()
                                .filter(step -> "jsonReadingStep".equals(step.getStepName()))
                                .map(StepExecution::getExitStatus)
                                .filter(exit -> ExitStatusCustom.NO_INPUT.code().equals(exit.getExitCode()))
                                .findFirst()
                                .ifPresent(exitStatus -> jobExecution.setExitStatus(ExitStatusCustom.NO_INPUT.toExitStatus()));
                    }
                })
                .build();
    }

    /// Virtual Thread TaskExecutor — lightweight threads from Java 21
    /// Each chunk runs on its own virtual thread; throttle limits concurrency.
    @Bean
    public AsyncTaskExecutor batchVirtualThreadExecutor() {
        return new VirtualThreadTaskExecutor("batch-pdf-");
    }

    /// Step 1: Define the step for reading PDF files
    /// this step will be responsible for reading PDF files and preparing the data for processing.

    /// Step 2: Embedding file

    @Bean
    public Step documentHandlerStep(
            JobRepository jobRepository,
            PlatformTransactionManager transactionManager,
            ItemReader<SummaryFileDto> jsonFileItemReader,
            ItemProcessor<SummaryFileDto, JudgmentJobWrapper> pdfItemProcessor,
            CompositeItemWriter<JudgmentJobWrapper> compositeWriter,
            AsyncTaskExecutor batchVirtualThreadExecutor) {
        return new StepBuilder("documentHandlerStep", jobRepository)
                .<SummaryFileDto, JudgmentJobWrapper>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(jsonFileItemReader)
                .processor(pdfItemProcessor)
                .writer(compositeWriter)
//                .taskExecutor(batchVirtualThreadExecutor)
                .build();
    }


//    @Bean
//    public Step finalStep(JobRepository jobRepository, Tasklet moveFile) {
//        return new StepBuilder("finalStep", jobRepository).tasklet(moveFile).build();
//    }

    /// Define first step read and init file
    @Bean
    public PagingQueryProvider queryProviderForInitJsonReader(DataSource dataSource) throws Exception {
        SqlPagingQueryProviderFactoryBean queryProvider = new SqlPagingQueryProviderFactoryBean();
        queryProvider.setDataSource(dataSource);
        // Select all summary file columns and also include BatchJobFile id and filename (aliased)
        queryProvider.setSelectClause("SELECT sf.*, bf.ID AS BF_ID, bf.FILENAME AS BF_FILENAME");
        // Join SUMMARY_FILES -> GEMINI_BATCH -> BATCH_JOB_FILES
        queryProvider.setFromClause("FROM SUMMARY_FILES sf " +
                "JOIN GEMINI_BATCH gb ON sf.GEMINI_ID = gb.ID " +
                "JOIN BATCH_JOB_FILES bf ON gb.ID = bf.GEMINI_BATCH_ID");

        queryProvider.setWhereClause("WHERE bf.STATUS = :batch_status AND bf.SUMMARIZING_STATUS = :summarizing_status");
        queryProvider.setSortKey("sf.id");
        return queryProvider.getObject();
    }
    

    /// Define ItemReader, ItemProcessor, and ItemWriter for the step
    @Bean
    @StepScope
    public JdbcPagingItemReader<SummaryFileDto> jsonFileItemReader(
            DataSource dataSource,
            PagingQueryProvider queryProviderForInitJsonReader) throws Exception {
        return new JdbcPagingItemReaderBuilder<SummaryFileDto>()
                .name("jsonFileItemReader")
                .dataSource(dataSource)
                .pageSize(batchProperties.getChunkSize())
                .queryProvider(queryProviderForInitJsonReader)
                .rowMapper(new DataClassRowMapper<>(SummaryFileDto.class))
                .parameterValues(Map.of(
                        "batch_status", BatchFileStatus.PENDING.name(),
                        "summarizing_status", BatchRequestResponse.BatchJobState.BATCH_STATE_SUCCEEDED.name()))
                .build();
    }

    @Bean
    @StepScope
    public ItemProcessor<SummaryFileDto, JudgmentJobWrapper> pdfItemProcessor(@Value("#{stepExecution.jobExecution.id}") Long jobExecutionId,
                                                                             ObjectMapper objectMapper,
                                                                             PlatformTransactionManager platformTransactionManager) {

        
        TransactionTemplate txTemplate = new TransactionTemplate(platformTransactionManager);
        // ensure the status update is committed independently of the step transaction
        txTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        var path = Path.of(chunkStoragePath);
        return fileJon -> {
            var result = new JudgmentJobWrapper();
            var file = path.resolve(fileJon.filename());
            try(InputStream is = Files.newInputStream(file)) {
                JsonWrite.WriteJsonPOJO data = objectMapper.readValue(is, JsonWrite.WriteJsonPOJO.class);
                result.setDocumentChunk(DocumentChunk.builder()
                        .sourceFile(fileJon.bfFilename())
                        .chunkFileName(fileJon.filename())
                        .chunkFilePath(file.toAbsolutePath().toString())
                        .status(BatchFileStatus.COMPLETED.name())
                        .createTime(Instant.now())
                        .lastUpdated(Instant.now())
                        .batchJobFile(BatchJobFile.builder().id(fileJon.bfId()).build())
                        .build());
                if(data.getMainContent() instanceof List<?> listItem){
                    var listResult = new ArrayList<TextSegment>();
                    listItem.forEach(item -> {
                        if(item instanceof String str){
                            Metadata metadata = Metadata.from(Map.of("fileName", data.getFileName(), "category", data.getCategory()));
                            TextSegment textSegment = TextSegment.from(NormalizeForPdfFileUtil.normalizeSectionBodyForEmbedding(str), metadata);
                            result.getDocumentChunk().setTokenCount(NormalizeForPdfFileUtil.estimateToken(textSegment.text()));
                            listResult.add(textSegment);
                        }
                    });
                    result.setTextSegment(listResult);
                }else if (data.getMainContent() instanceof String strItem){
                    Metadata metadata = Metadata.from(Map.of("fileName", data.getFileName(), "category", data.getCategory()));
                    TextSegment textSegment = TextSegment.from(NormalizeForPdfFileUtil.normalizeSectionBodyForEmbedding(strItem), metadata);
                    result.setTextSegment(List.of(textSegment));
                }else{
                    result.setTextSegment(null);
                }
//                result.setTextSegment(new TextSegment(NormalizeForPdfFileUtil.normalizeSectionBodyForEmbedding(data.text()), data.metadata()));
                
            }catch (Exception e){
                log.error("Chunk id={} failed to read/parse file, marking FAILED and skipping. cause={}",
                        fileJon.id(), e.getMessage());
                return null;
            }
            return result;

        };
    }

    @Bean
    @StepScope
    public CompositeItemWriter<JudgmentJobWrapper> compositeWriter(ItemWriter<JudgmentJobWrapper> addVectorDB,
                                                                   JdbcBatchItemWriter<JudgmentJobWrapper> updateStatusCompletedJson,
                                                                   ItemWriter<JudgmentJobWrapper> updateBatchFileJob,
                                                                   ItemWriter<JudgmentJobWrapper> moveFile) throws Exception {
        CompositeItemWriter<JudgmentJobWrapper> writer = new CompositeItemWriter<>();

        writer.setDelegates(List.of(
                updateBatchFileJob,
                addVectorDB,      // Writer 1
                updateStatusCompletedJson,
                moveFile
        ));
        writer.afterPropertiesSet();
        return writer;
    }

    @Bean
    @StepScope
    public ItemWriter<JudgmentJobWrapper> updateBatchFileJob(DataSource dataSource) {
        var jdbcTemplate = new org.springframework.jdbc.core.JdbcTemplate(dataSource);
        final String sql = "UPDATE BATCH_JOB_FILES SET STATUS = ?, LAST_UPDATED = ? WHERE ID = ?";

        return chunk -> {
            // collect distinct batch job file ids from chunk
            var ids = chunk.getItems().stream()
                    .map(JudgmentJobWrapper::getDocumentChunk)
                    .filter(Objects::nonNull)
                    .map(DocumentChunk::getBatchJobFile)
                    .filter(Objects::nonNull)
                    .map(BatchJobFile::getId)
                    .filter(Objects::nonNull)
                    .distinct()
                    .toList();

            if (ids.isEmpty()) return;

            jdbcTemplate.batchUpdate(sql, ids, ids.size(), (ps, id) -> {
                ps.setString(1, BatchFileStatus.COMPLETED.name());
                ps.setTimestamp(2, new java.sql.Timestamp(Instant.now().toEpochMilli()));
                ps.setLong(3, id);
            });
        };
    }

    @Bean
    @StepScope
    public ItemWriter<JudgmentJobWrapper> addVectorDB(@Qualifier("onnxEmbeddingModel")EmbeddingModel embeddingModel,
                                                     @Qualifier("chromaDb") EmbeddingStore<TextSegment> embeddingStoreProvider) {


        return chunk -> chunk.getItems().forEach(item -> {
            var itemOptional = Optional.ofNullable(item.getTextSegment());
            itemOptional.ifPresent(value -> value.forEach(textSegment -> {
                String idAdd = vectorDBAddable().addToVecterDB(textSegment, embeddingModel, embeddingStoreProvider);
                item.getDocumentChunk().setChromaVectorId(idAdd);
            }));
        });
    }
    @Bean
    @StepScope
    public ItemWriter<JudgmentJobWrapper> moveFile() {

        return chunk -> chunk.getItems().forEach(item -> {
            FileMovable fileMovable = (sourcePath, targetPath, fileName) -> {
                try {
                    var source = Path.of(sourcePath).resolve(fileName);
                    var target = Path.of(targetPath).resolve(fileName);
                    Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
                } catch (IOException e) {
                    log.error("Failed to move file '{}' to completed directory", fileName, e);
                    throw new RuntimeException("Failed to move file '" + fileName + "' to completed directory", e);
                }
            };
            fileMovable.move(resolveChunkOutputPath(), resolveCompletedPath(), item.getDocumentChunk().getChunkFileName());
        });
    }

    private VectorDBAddable vectorDBAddable() {
        return (data, model, store) -> store.add(model.embed(data).content(), data);
    }

    @Bean
    @StepScope
    public JdbcBatchItemWriter<JudgmentJobWrapper> updateStatusCompletedJson(DataSource dataSource) {
        return new JdbcBatchItemWriterBuilder<JudgmentJobWrapper>()
                .dataSource(dataSource)
                .sql("""
                           INSERT INTO DOCUMENT_CHUNKS (
                                          ID,
                                          SOURCE_FILE,
                                          PAGE_START,
                                          PAGE_END,
                                          CHUNK_FILE_NAME,
                                          CHUNK_FILE_PATH,
                                          CHROMA_VECTOR_ID,
                                          STATUS,
                                          TOKEN_COUNT,
                                          CREATE_TIME,
                                          LAST_UPDATED,
                                          BATCH_JOB_FILE_ID
                                        )
                                        VALUES (
                                          NEXT VALUE FOR DOCUMENT_CHUNKS_SEQ,
                                          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
                                        );
                        """)
                .itemPreparedStatementSetter((item, ps) -> {
                    var dc = item.getDocumentChunk();
                    if (dc == null) {

                        ps.setNull(1, java.sql.Types.VARCHAR); // SOURCE_FILE
                        ps.setNull(2, java.sql.Types.INTEGER); // PAGE_START
                        ps.setNull(3, java.sql.Types.INTEGER); // PAGE_END
                        ps.setNull(4, java.sql.Types.VARCHAR); // CHUNK_FILE_NAME
                        ps.setNull(5, java.sql.Types.VARCHAR); // CHUNK_FILE_PATH
                        ps.setNull(6, java.sql.Types.VARCHAR); // CHROMA_VECTOR_ID
                        ps.setNull(7, java.sql.Types.VARCHAR); // STATUS
                        ps.setNull(8, java.sql.Types.INTEGER); // TOKEN_COUNT
                        ps.setTimestamp(9, new java.sql.Timestamp(Instant.now().toEpochMilli())); // CREATE_TIME
                        ps.setTimestamp(10, new java.sql.Timestamp(Instant.now().toEpochMilli())); // LAST_UPDATED
                        ps.setNull(11, java.sql.Types.BIGINT); // BATCH_JOB_FILE_ID
                        return;
                    }

                    if (dc.getSourceFile() != null) ps.setString(1, dc.getSourceFile());
                    else ps.setNull(1, java.sql.Types.VARCHAR);

                    if (dc.getPageStart() != null) ps.setInt(2, dc.getPageStart());
                    else ps.setNull(2, java.sql.Types.INTEGER);

                    if (dc.getPageEnd() != null) ps.setInt(3, dc.getPageEnd());
                    else ps.setNull(3, java.sql.Types.INTEGER);

                    if (dc.getChunkFileName() != null) ps.setString(4, dc.getChunkFileName());
                    else ps.setNull(4, java.sql.Types.VARCHAR);

                    if (dc.getChunkFilePath() != null) ps.setString(5, dc.getChunkFilePath());
                    else ps.setNull(5, java.sql.Types.VARCHAR);

                    if (dc.getChromaVectorId() != null) ps.setString(6, dc.getChromaVectorId());
                    else ps.setNull(6, java.sql.Types.VARCHAR);

                    if (dc.getStatus() != null) ps.setString(7, dc.getStatus());
                    else ps.setNull(7, java.sql.Types.VARCHAR);

                    if (dc.getTokenCount() != null) ps.setInt(8, dc.getTokenCount());
                    else ps.setNull(8, java.sql.Types.INTEGER);

                    if (dc.getCreateTime() != null) ps.setTimestamp(9, new java.sql.Timestamp(dc.getCreateTime().toEpochMilli()));
                    else ps.setTimestamp(9, new java.sql.Timestamp(Instant.now().toEpochMilli()));

                    if (dc.getLastUpdated() != null) ps.setTimestamp(10, new java.sql.Timestamp(dc.getLastUpdated().toEpochMilli()));
                    else ps.setTimestamp(10, new java.sql.Timestamp(Instant.now().toEpochMilli()));


                    if (dc.getBatchJobFile() != null && dc.getBatchJobFile().getId() != null) ps.setLong(11, dc.getBatchJobFile().getId());
                    else ps.setNull(11, java.sql.Types.BIGINT);
                })
                .build();
    }

    @Bean
    public StepExecutionListener listenerForJsonItem() {
        return new StepExecutionListener() {
            @Override
            public void beforeStep(StepExecution stepExecution) {
                StepExecutionListener.super.beforeStep(stepExecution);

            }

            @Override
            public ExitStatus afterStep(@NonNull StepExecution stepExecution) {
                //Counting item to make sure it has at least a item to embedding.
                if (stepExecution.getReadCount() == 0) {
                    log.info("No item to continue");
                    return ExitStatusCustom.NO_INPUT.toExitStatus();
                }
                return ExitStatus.COMPLETED;
            }
        };
    }



    private String resolveCompletedPath() {
        return completedPath != null ? completedPath : documentStoragePath + "/completed";
    }

    private String resolveChunkOutputPath() {
        return chunkStoragePath != null ? chunkStoragePath : documentStoragePath + "/chunks";
    }
}
