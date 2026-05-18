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
import com.example.demo.batch.service.store.BatchJobFilesCache;
import com.example.demo.util.NormalizeForPdfFileUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.langchain4j.data.document.Document;
import dev.langchain4j.data.document.DocumentSplitter;
import dev.langchain4j.data.document.Metadata;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.googleai.BatchRequestResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.jspecify.annotations.Nullable;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.JobExecution;
import org.springframework.batch.core.job.builder.FlowBuilder;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.job.flow.Flow;
import org.springframework.batch.core.job.flow.support.SimpleFlow;
import org.springframework.batch.core.job.parameters.InvalidJobParametersException;
import org.springframework.batch.core.listener.ItemProcessListener;
import org.springframework.batch.core.listener.JobExecutionListener;
import org.springframework.batch.core.listener.StepExecutionListener;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.StepExecution;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.Chunk;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcBatchItemWriter;
import org.springframework.batch.infrastructure.item.database.JdbcPagingItemReader;
import org.springframework.batch.infrastructure.item.database.PagingQueryProvider;
import org.springframework.batch.infrastructure.item.database.builder.JdbcBatchItemWriterBuilder;
import org.springframework.batch.infrastructure.item.database.builder.JdbcPagingItemReaderBuilder;
import org.springframework.batch.infrastructure.item.database.support.SqlPagingQueryProviderFactoryBean;
import org.springframework.batch.infrastructure.item.support.CompositeItemWriter;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.core.task.SimpleAsyncTaskExecutor;
import org.springframework.core.task.TaskExecutor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.util.Assert;

import javax.sql.DataSource;
import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Configuration
@Import(BatchInfrastructureConfig.class)
@Slf4j
@RequiredArgsConstructor
public class ScanPdfFileConfig {
    private static final String SECTION_LABEL = "sectionLabel";

    @Value("${app.document.storage.path}")
    private String documentStoragePath;

    @Value("${app.document.storage.chunk-path}")
    private String chunkOutputPath;
    @Value("${app.document.storage.completed-path}")
    private String completedPath;
    @Value("${app.document.storage.txt-path}")
    private String txtPath;

    private final BatchProperties batchProperties;

    private final BatchJobFilesCache batchJobFilesCache;

    @Bean
    public Job scanPdfFileJob(JobRepository jobRepository
            , @Qualifier("scanPdfFlowTxt") Flow scanPdfFlowTxt) {
        return new JobBuilder("scanPdfFileJob", jobRepository)
                .validator(parameters -> {
                    File folder = new File(documentStoragePath);
                    if (!folder.isDirectory() || !folder.exists()) {
                        throw new InvalidJobParametersException(
                                "Document storage path does not exist or is not a directory: "
                                        + documentStoragePath);
                    }
                })
                .start(scanPdfFlowTxt)
                .end()
                .listener(new JobExecutionListener() {
                    @Override
                    public void beforeJob(@NonNull JobExecution jobExecution) {
                        log.info("scanPdfFileJob is starting...");
                    }

                    @Override
                    public void afterJob(@NonNull JobExecution jobExecution) {
                        batchJobFilesCache.clear(jobExecution.getId());
                        log.info("scanPdfFileJob finished with status: {}", jobExecution.getStatus());
                    }
                })
                .build();
    }

    @Bean
    public Flow scanPdfFlowTxt(@Qualifier("scanPdfToTxt") Step splitPdfFile) {
        return new FlowBuilder<SimpleFlow>("scanPdfFlowTxt")
                .start(splitPdfFile)
                .build();

    }

    @Bean
    public Step scanPdfToTxt(JobRepository jobRepository,
                             PlatformTransactionManager transactionManager,
                             JdbcPagingItemReader<BatchJobFile> batchJobFilesReader,
                             ItemProcessor<BatchJobFile, ScanPdfFileWrapper> processorToDocument,
                             ItemWriter<ScanPdfFileWrapper> documentToTxt,
                             StepExecutionListener listenerForScanPdfFileToTxt) {
        return new StepBuilder("scanPdfToTxt", jobRepository)
                .<BatchJobFile, ScanPdfFileWrapper>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(batchJobFilesReader)
                .processor(processorToDocument)
                .writer(documentToTxt)
                .listener(listenerForScanPdfFileToTxt)
//                .taskExecutor(scanPdfFileVirtualThreadExecutor)
                .build();
    }

    @Bean
    @StepScope
    public ItemProcessor<BatchJobFile, ScanPdfFileWrapper> processorToDocument(@Value("#{stepExecution.jobExecution.id}") Long jobExecutionId,
                                                                               @Value("#{stepExecution.jobExecution.jobInstance.id}") Long jobInstanceId,
                                                                               DataSource dataSource) {
        log.debug("Running processor to convert PDF to text");
        var batchJobInstance = new BatchJobInstance();
        var batchJobExecution = new BatchJobExecution();
        batchJobInstance.setId(jobInstanceId);
        batchJobExecution.setId(jobExecutionId);
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        String sqlMarkFailed = "UPDATE BATCH_JOB_FILES SET STATUS = ?, LAST_UPDATED = ? WHERE ID = ?";
        return batchJobFile -> {
            //Cache batchJobFile for update status later
            batchJobFile.setBathJobExecution(batchJobExecution);
            batchJobFile.setBathJobInstance(batchJobInstance);
            var parser = new ApachePdfBoxDocumentParser();
            var filePath = Path.of(documentStoragePath).resolve(batchJobFile.getFilename());
            if (!Files.exists(filePath)) {
                log.warn("PDF file not found, marking as FAILED: {}", filePath);
                jdbcTemplate.update(sqlMarkFailed,
                        BatchFileStatus.FAILED.name(),
                        Instant.now(),
                        batchJobFile.getId());
                return null;
            }
            try {
                Document item = FileSystemDocumentLoader.loadDocument(filePath, parser);
                item.metadata().put("file_name", batchJobFile.getFilename());
                return ScanPdfFileWrapper.builder()
                        .batchJobFile(batchJobFile)
                        .document(item)
                        .build();
            } catch (Exception e) {
                log.error("Error to parse: {}", filePath, e);
                jdbcTemplate.update(sqlMarkFailed,
                        BatchFileStatus.FAILED.name(),
                        Instant.now(),
                        batchJobFile.getId());
                return null;
            }
        };
    }

    @Bean
    @StepScope
    public ItemWriter<ScanPdfFileWrapper> documentToTxt(DataSource dataSource) {
        JdbcTemplate jdbcTemplate = new JdbcTemplate(dataSource);
        String sqlUpdateBatchJobFiles = "UPDATE BATCH_JOB_FILES SET TXT_STATUS = ?, TXT_FILENAME = ?, LAST_UPDATED = ?, SUMMARIZING_STATUS = ? WHERE ID = ?";
        return chunk -> {
            chunk.getItems().forEach(wrapper -> {
                var document = wrapper.getDocument();
                var fileName = document.metadata().getString(Document.FILE_NAME);
                Assert.notNull(fileName, "Document must have file_name metadata");
                fileName = fileName.substring(0, fileName.lastIndexOf(".pdf")); // remove extension
                var txtFileName = fileName + ".txt";
                var targetPath = Path.of(txtPath).resolve(txtFileName);
                // create temp file next to the target file to ensure atomic move
                var tempPath = targetPath.resolveSibling(targetPath.getFileName().toString() + ".tmp");
                try {
                    // delete temp file if exists from previous failed attempt
                    if (Files.exists(tempPath)) Files.delete(tempPath);
                    // write via OutputStream to temp file
                    try (var os = Files.newBufferedWriter(tempPath, StandardCharsets.UTF_8)) {
                        os.write(NormalizeForPdfFileUtil.normalizeForChunking(document.text()));
                    }
                    // move temp file to final txt file atomically (replace if exists)
                    Files.move(tempPath, targetPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
                    // Update BatchJobFile with txt file info
                    jdbcTemplate.update(sqlUpdateBatchJobFiles,
                            BatchFileStatus.COMPLETED.name(),
                            txtFileName,
                            Instant.now(),
                            BatchRequestResponse.BatchJobState.BATCH_STATE_PENDING.name(),
                            wrapper.getBatchJobFile().getId());
                    // movePdf().movePdf(documentStoragePath, completedPath, document.metadata().getString(Document.FILE_NAME));
                } catch (IOException e) {
                    log.error("Failed to write text file '{}' for source file '{}'", targetPath, fileName, e);
                    // try to delete temp file if exists
                    try {
                        if (Files.exists(tempPath)) Files.delete(tempPath);
                        if(Files.exists(targetPath)) Files.delete(targetPath);
                    } catch (IOException ex) {
                        log.debug("Failed to delete file '{}'", tempPath, ex);
                    }
                    throw new RuntimeException("Failed to write text file '" + targetPath + "' for source file '" + fileName + "'", e);
                }
            });
        };
    }

    private FileMovable movePdf(){
        return ((sourcePath, targetPath, fileName) -> {
            try {
                var source = Path.of(sourcePath).resolve(fileName);
                var target = Path.of(targetPath).resolve(fileName);
                Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                log.error("Failed to move file '{}' to completed directory", fileName, e);
                throw new RuntimeException("Failed to move file '" + fileName + "' to completed directory", e);
            }
        });
    }

    /**
     *
     * @deprecated This flow doesn't use anymore.
     *
     */

    @Deprecated
    @Bean
    public Flow scanPdfFlow(Step splitPdfFile) {
        return new FlowBuilder<SimpleFlow>("scanPdfFlow")
                .start(splitPdfFile)
                .build();

    }

    @Bean
    public TaskExecutor scanPdfFileVirtualThreadExecutor() {
        SimpleAsyncTaskExecutor simpleAsyncTaskExecutor = new SimpleAsyncTaskExecutor();
        simpleAsyncTaskExecutor.setConcurrencyLimit(batchProperties.getConcurrencyLimit());
        simpleAsyncTaskExecutor.setThreadNamePrefix("Scan-PDF-");
        simpleAsyncTaskExecutor.setVirtualThreads(true);
        return simpleAsyncTaskExecutor;
    }

    @Deprecated
    @Bean
    public Step splitPdfFile(JobRepository jobRepository,
                             PlatformTransactionManager transactionManager,
                             JdbcPagingItemReader<BatchJobFile> batchJobFilesReader,
                             ItemProcessor<BatchJobFile, List<TextSegment>> processor,
                             CompositeItemWriter<List<TextSegment>> splitPdfDocumentWriter,
                             ItemProcessListener<BatchJobFile, List<TextSegment>> splitPdfDocumentProcessorListener,
                             StepExecutionListener listenerForScanPdfFile,
                             TaskExecutor scanPdfFileVirtualThreadExecutor) {
        return new StepBuilder(jobRepository)
                .<BatchJobFile, List<TextSegment>>chunk(batchProperties.getChunkSize())
                .transactionManager(transactionManager)
                .reader(batchJobFilesReader)
                .processor(processor)
                .writer(splitPdfDocumentWriter)
                .listener(splitPdfDocumentProcessorListener)
                .listener(listenerForScanPdfFile)
//                .taskExecutor(scanPdfFileVirtualThreadExecutor)
                .build();
    }

    @Bean
    @StepScope
    public JdbcPagingItemReader<BatchJobFile> batchJobFilesReader(DataSource dataSource,
                                                                  @Qualifier("queryProviderToTxt")
                                                                  PagingQueryProvider queryProviderToTxt) throws Exception {
        return new JdbcPagingItemReaderBuilder<BatchJobFile>()
                .name("batchJobFilesReader")
                .dataSource(dataSource)
                .pageSize(batchProperties.getChunkSize())
                .maxItemCount(5)
                .saveState(true)
                .queryProvider(queryProviderToTxt)
                .beanRowMapper(BatchJobFile.class)
                .parameterValues(Map.of(
                        "status", BatchFileStatus.PENDING.name()))
                .build();
    }

    @Bean
    public PagingQueryProvider queryProviderToTxt(DataSource dataSource) throws Exception {
        SqlPagingQueryProviderFactoryBean queryProvider = new SqlPagingQueryProviderFactoryBean();
        queryProvider.setDataSource(dataSource);
        queryProvider.setSelectClause("SELECT *");
        queryProvider.setFromClause("FROM BATCH_JOB_FILES");
        queryProvider.setWhereClause("WHERE STATUS = :status AND TXT_STATUS is NULL AND TXT_FILENAME is NULL ");
        queryProvider.setSortKey("id");
        return queryProvider.getObject();
    }

    /**
     * @param dataSource
     * @return
     * @throws Exception
     * @deprecated don't use this query
     */
    @Deprecated
    @Bean
    public PagingQueryProvider queryProvider(DataSource dataSource) throws Exception {
        SqlPagingQueryProviderFactoryBean queryProvider = new SqlPagingQueryProviderFactoryBean();
        queryProvider.setDataSource(dataSource);
        queryProvider.setSelectClause("SELECT *");
        queryProvider.setFromClause("FROM BATCH_JOB_FILES");
        queryProvider.setWhereClause("WHERE STATUS = :status ");
        queryProvider.setSortKey("id");
        return queryProvider.getObject();
    }

    @Deprecated
    @Bean
    @StepScope
    @ConditionalOnProperty(name = "app.embeddings.stratergy", havingValue = "simple", matchIfMissing = true)
    public ItemProcessor<BatchJobFile, List<TextSegment>> splitPdfDocumentSimpleProcessor(@Value("#{stepExecution.jobExecution.id}") Long jobExecutionId,
                                                                                          @Value("#{stepExecution.jobExecution.jobInstance.id}") Long jobInstanceId) {
        log.debug("Running splitPdfDocumentSimpleProcessor with simple strategy");
        var batchJobInstance = new BatchJobInstance();
        var batchJobExecution = new BatchJobExecution();
        batchJobInstance.setId(jobInstanceId);
        batchJobExecution.setId(jobExecutionId);
        return batchJobFile -> {
            //Cache batchJobFile for update status later
            batchJobFile.setBathJobExecution(batchJobExecution);
            batchJobFile.setBathJobInstance(batchJobInstance);
            batchJobFilesCache.addBatchJobFilesCache(jobExecutionId, batchJobFile);

            var parser = new ApachePdfBoxDocumentParser();
            var filePath = Path.of(documentStoragePath).resolve(batchJobFile.getFilename());
            Document item = FileSystemDocumentLoader.loadDocument(filePath, parser);
            item.metadata().put(SECTION_LABEL, "chunking");
            var itemNormalizing = Document.from(NormalizeForPdfFileUtil.normalizeForChunking(item.text()),
                    item.metadata());
            DocumentSplitter splitter = DocumentSplitters.recursive(800, 100);
            return splitter.split(itemNormalizing);
        };
    }

    @Deprecated
    @Bean
    @StepScope
    @ConditionalOnProperty(name = "app.embeddings.stratergy", havingValue = "structure")
    public ItemProcessor<BatchJobFile, List<TextSegment>> splitPdfDocumentProcessor(@Value("#{stepExecution.jobExecution.id}") Long jobExecutionId,
                                                                                    @Value("#{stepExecution.jobExecution.jobInstance.id}") Long jobInstanceId) {
        log.debug("Running splitPdfDocumentSimpleProcessor with structure strategy");
        var batchJobInstance = new BatchJobInstance();
        var batchJobExecution = new BatchJobExecution();
        batchJobInstance.setId(jobInstanceId);
        batchJobExecution.setId(jobExecutionId);
        return batchJobFile -> {
            //Cache batchJobFile for update status later
            batchJobFile.setBathJobExecution(batchJobExecution);
            batchJobFile.setBathJobInstance(batchJobInstance);
            batchJobFilesCache.addBatchJobFilesCache(jobExecutionId, batchJobFile);

            var parser = new ApachePdfBoxDocumentParser();
            var filePath = Path.of(documentStoragePath).resolve(batchJobFile.getFilename());
            Document item = FileSystemDocumentLoader.loadDocument(filePath, parser);
            var rootMetadata = item.metadata();
            var fullText = NormalizeForPdfFileUtil.normalizeForChunking(item.text());

            String regex = "(?iu)(?:^|\\R|\\.)\\s*(NỘI\\s+DUNG\\s+VỤ\\s+ÁN:|NHẬN\\s+ĐỊNH\\s+CỦA\\s+TÒA\\s+ÁN:|QUYẾT\\s+ĐỊNH:)";

            var pattern = Pattern.compile(regex, Pattern.CANON_EQ);
            var matcher = pattern.matcher(fullText);

            List<Document> subDocs = new ArrayList<>();
            int cursor = 0;
            String currentLabel = "MO_DAU";

            while (matcher.find()) {
                String sectionText = fullText.substring(cursor, matcher.start(1)).trim();
                if (!sectionText.isEmpty()) {
                    Metadata md = rootMetadata.copy();
                    md.put(SECTION_LABEL, currentLabel);
                    subDocs.add(Document.from(sectionText, md));
                }

                String heading = matcher.group(1);
                currentLabel = mapSectionLabel(heading);
                cursor = matcher.end(1);
            }

            String tail = fullText.substring(cursor).trim();
            if (!tail.isEmpty()) {
                Metadata md = rootMetadata.copy();
                md.put(SECTION_LABEL, currentLabel);
                subDocs.add(Document.from(tail, md));
            }
            if (subDocs.isEmpty()) {
                Metadata md = rootMetadata.copy();
                md.put(SECTION_LABEL, "MO_DAU");
                subDocs.add(Document.from(fullText, md));
            }

            var finalTextSegment = new ArrayList<TextSegment>();
            DocumentSplitter splitter = DocumentSplitters.recursive(800, 100);
            subDocs.forEach(subDoc -> {
                finalTextSegment.addAll(splitter.split(subDoc));
            });

            return finalTextSegment;
        };
    }

    @Deprecated
    @Bean
    @StepScope
    public ItemProcessListener<BatchJobFile, List<TextSegment>> splitPdfDocumentProcessorListener(@Value("#{stepExecution.jobExecution.id}") Long jobExecutionId) {
        return new ItemProcessListener<BatchJobFile, List<TextSegment>>() {
            @Override
            public void beforeProcess(BatchJobFile item) {
                ItemProcessListener.super.beforeProcess(item);
                log.info("Start processing file: {}", item.getFilename());
            }

            @Override
            public void afterProcess(BatchJobFile item, @Nullable List<TextSegment> result) {
                ItemProcessListener.super.afterProcess(item, result);
                //Set item complete
                var batchProcess = batchJobFilesCache.getCache(jobExecutionId).get(item.getFilename());
                batchProcess.setMessage("File has been chunked into " + (result != null ? result.size() : 0) + " text segments");
                batchProcess.setStatus(BatchFileStatus.COMPLETED.name());
            }

            @Override
            public void onProcessError(BatchJobFile item, Exception e) {
                ItemProcessListener.super.onProcessError(item, e);
                //Need set fail for batch file
                log.error("error", e);
                var batchProcess = batchJobFilesCache.getCache(jobExecutionId).get(item.getFilename());
                batchProcess.setStatus(BatchFileStatus.FAILED.name());
                batchProcess.setMessage("Fail chunking file into text segments");

            }
        };
    }

    @Deprecated
    private String mapSectionLabel(String heading) {
        if (heading == null) return "OTHER";
        String h = heading.toUpperCase(Locale.ROOT).replaceAll("\\s+", " ").trim();
        if (h.startsWith("NỘI DUNG VỤ ÁN")) return "NOI_DUNG_VU_AN";
        if (h.startsWith("NHẬN ĐỊNH CỦA TÒA ÁN")) return "NHAN_DINH_CUA_TOA_AN";
        if (h.startsWith("QUYẾT ĐỊNH")) return "QUYET_DINH";
        return "OTHER";
    }

    @Deprecated
    @Bean
    @StepScope
    public CompositeItemWriter<List<TextSegment>> splitPdfDocumentWriter(
            ItemWriter<List<TextSegment>> documentChunkSubWriter,
            ItemWriter<List<TextSegment>> batchJobFileStatusSubWriter) throws Exception {

        CompositeItemWriter<List<TextSegment>> compositeWriter = new CompositeItemWriter<>();
        compositeWriter.setDelegates(List.of(
                documentChunkSubWriter,       // delegate 1: write DocumentChunk rows
                batchJobFileStatusSubWriter   // delegate 2: update BatchJobFile status
        ));
        compositeWriter.afterPropertiesSet();
        return compositeWriter;
    }

    @Deprecated
    @Bean
    @StepScope
    public ItemWriter<List<TextSegment>> documentChunkSubWriter(DataSource dataSource,
                                                                JdbcBatchItemWriter<DocumentChunk> jdbcWriterForDocumentChunk,
                                                                ObjectMapper objectMapper,
                                                                @Value("#{stepExecution.jobExecution.id}") Long jobExecutionId) {


        var jdbcTemplate = new JdbcTemplate(dataSource);
        var pathChunk = Path.of(resolveChunkOutputPath());
        return textSegments -> {
            var flatList = new ArrayList<TextSegment>();
            var listDocumentChunk = new ArrayList<DocumentChunk>();
            textSegments.getItems().forEach(flatList::addAll);
            flatList.forEach(item -> {
//                var docId = jdbcTemplate.queryForObject("SELECT NEXT VALUE FOR BATCH_JOB_FILES_SEQ", Long.class);
                var fileName = item.metadata().getString("file_name");
                var fileChuckName = fileName + "_" + item.metadata().getString(SECTION_LABEL) + "_" + UUID.randomUUID() + ".json";
                var chunkFilePath = pathChunk.resolve(fileChuckName);

                var documentChunk = new DocumentChunk();
                documentChunk.setSourceFile(fileName);
                documentChunk.setCreateTime(Instant.now());
                documentChunk.setChunkFilePath(chunkFilePath.toAbsolutePath().toString());
//                documentChunk.setPageStart(item.metadata().getInteger("page_start"));
//                documentChunk.setPageEnd(item.metadata().getInteger("page_end"));
                documentChunk.setTokenCount(NormalizeForPdfFileUtil.estimateToken(item.text()));
                documentChunk.setStatus(BatchFileStatus.PENDING.name());
                // Link to the tracked BatchJobFile
                documentChunk.setBatchJobFile(batchJobFilesCache.getBatchJobFile(jobExecutionId, fileName));
                documentChunk.setChunkFileName(fileChuckName);

                Path temp = chunkFilePath.resolveSibling(chunkFilePath.getFileName() + ".tmp");
                try (OutputStream os = Files.newOutputStream(temp)) {
                    objectMapper.writeValue(os, item);
                    Files.move(temp, chunkFilePath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
                } catch (IOException e) {
                    log.error("Failed to write chunk file '{}' for source file '{}'", chunkFilePath, fileName, e);
                    // Update status to FAILED for this file
                    documentChunk.setStatus(BatchFileStatus.FAILED.name());
                    //Continue to write chunk
                }
                listDocumentChunk.add(documentChunk);
            });
            jdbcWriterForDocumentChunk.write(new Chunk<>(listDocumentChunk));
        };
    }

    @Deprecated
    @Bean
    @StepScope
    public ItemWriter<List<TextSegment>> batchJobFileStatusSubWriter(
            JdbcBatchItemWriter<BatchJobFile> updateBatchJobFileStatusWriter,
            @Value("#{stepExecution.jobExecution.id}") Long jobExecutionId) {

        return segments -> {
            // 1. Extract unique file names from THIS chunk only
            Set<String> fileNamesInChunk = segments.getItems().stream()
                    .flatMap(Collection::stream)
                    .map(ts -> ts.metadata().getString("file_name"))
                    .filter(Objects::nonNull)
                    .collect(Collectors.toSet());
            var cache = batchJobFilesCache.getCache(jobExecutionId);

            var needUpdate = new ArrayList<BatchJobFile>();
            fileNamesInChunk.forEach(item -> needUpdate.add(cache.remove(item)));

            if (!needUpdate.isEmpty()) {
                updateBatchJobFileStatusWriter.write(new Chunk<>(needUpdate));
                movePdfFile(needUpdate);
            }
        };
    }

    private void movePdfFile(List<BatchJobFile> list) {
        list.forEach(item -> {
            try {
                var sourcePath = Path.of(documentStoragePath).resolve(item.getFilename());
                var targetPath = Path.of(completedPath).resolve(item.getFilename());
                Files.move(sourcePath, targetPath, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                log.error("Failed to move file '{}' to completed directory", item.getFilename(), e);
                throw new RuntimeException("Failed to move file '" + item.getFilename() + "' to completed directory", e);
            }
        });
    }

    @Deprecated
    @Bean
    @StepScope
    public JdbcBatchItemWriter<DocumentChunk> jdbcWriterForDocumentChunk(DataSource dataSource) {
        return new JdbcBatchItemWriterBuilder<DocumentChunk>()
                .dataSource(dataSource)
                .sql("""
                            INSERT INTO DOCUMENT_CHUNKS
                            (ID, SOURCE_FILE, PAGE_START, PAGE_END, CHUNK_FILE_PATH, CHROMA_VECTOR_ID, STATUS, TOKEN_COUNT, CREATE_TIME, BATCH_JOB_FILE_ID)
                            VALUES
                            ( NEXT VALUE FOR DOCUMENT_CHUNKS_SEQ,:sourceFile, :pageStart, :pageEnd, :chunkFilePath, :chromaVectorId, :status, :tokenCount, :createTime, :batchJobFile.id)
                            ;
                        """)
                .beanMapped()
                .build();
    }

    @Deprecated
    @Bean
    @StepScope
    public JdbcBatchItemWriter<BatchJobFile> updateBatchJobFileStatusWriter(DataSource dataSource) {
        return new JdbcBatchItemWriterBuilder<BatchJobFile>()
                .dataSource(dataSource)
                .sql("""
                            UPDATE BATCH_JOB_FILES
                            SET STATUS = :status, LAST_UPDATED = :lastUpdated, BATCH_JOB_INSTANCE_ID
                             = :bathJobInstance.id, BATCH_JOB_EXECUTION_ID = :bathJobExecution.id, MESSAGE = :message
                            WHERE ID = :id
                        """)
                .beanMapped()
                .build();
    }


    /// Get Path
    private String resolveChunkOutputPath() {
        return chunkOutputPath != null ? chunkOutputPath : documentStoragePath + "/chunks";
    }


    @Deprecated
    @Bean
    public StepExecutionListener listenerForScanPdfFile() {
        return new StepExecutionListener() {
            @Override
            public void beforeStep(StepExecution stepExecution) {
                try {
                    // init single time chunkOutputPath for all threads to write chunk files
                    Path targetPath = Path.of(resolveChunkOutputPath());
                    Files.createDirectories(targetPath);

                    // init for completed path to move original file after processing
                    Path targetPathCompleted = Path.of(completedPath);
                    Files.createDirectories(targetPathCompleted);
                } catch (IOException e) {
                    throw new RuntimeException("Could not create target directory", e);
                }
            }
        };
    }

    @Bean
    public StepExecutionListener listenerForScanPdfFileToTxt() {
        return new StepExecutionListener() {
            @Override
            public void beforeStep(StepExecution stepExecution) {
                try {
                    // init single time chunkOutputPath for all threads to write chunk files
                    Path targetPathTxt = Path.of(txtPath);
                    Files.createDirectories(targetPathTxt);
                    // init for completed path to move original file after processing
                    Path targetPathCompleted = Path.of(completedPath);
                    Files.createDirectories(targetPathCompleted);
                } catch (IOException e) {
                    throw new RuntimeException("Could not create target directory", e);
                }
            }
        };
    }

    /**
     * Rough token-count estimation (~4 characters per token for English text).
     */
}
