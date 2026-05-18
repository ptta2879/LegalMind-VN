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

package com.example.demo.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;

import java.io.File;
import java.io.IOException;

public class PdfProcessingUtil {
    private static final Logger logger = LoggerFactory.getLogger(PdfProcessingUtil.class);

    /**
     * Extract text from a PDF file and clean formatting
     *
     * @param pdfPath path to the PDF file
     * @return extracted and cleaned text
     */
//    public static String extractAndCleanPdfText(String pdfPath) {
//        try {
//            File pdfFile = new File(pdfPath);
//            if (!pdfFile.exists()) {
//                logger.error("PDF file not found: {}", pdfPath);
//                throw new IllegalArgumentException("PDF file not found: " + pdfPath);
//            }
//
//            try (PDDocument document = Loader.loadPDF(pdfFile)) {
//                PDFTextStripper stripper = new PDFTextStripper();
//                String text = stripper.getText(document);
//
//                // Clean the text
//                text = cleanText(text);
//                logger.info("Successfully extracted {} characters from {}", text.length(), pdfPath);
//
//                return text;
//            }
//        } catch (IOException e) {
//            logger.error("Error processing PDF file: {}", pdfPath, e);
//            throw new RuntimeException("Error processing PDF file: " + pdfPath, e);
//        }
//    }
//    public static String extractAndCleanPdfText(Resource resource) {
//        try (PDDocument document = Loader.loadPDF(resource.getFile())) {
//            PDFTextStripper stripper = new PDFTextStripper();
//            String text = stripper.getText(document);
//            // Clean the text
//            text = cleanText(text);
//            return text;
//        }catch (IOException e) {
//            logger.error("Error processing PDF file: {}", resource.getFilename(), e);
//            throw new RuntimeException("Error processing PDF file: " + resource.getFilename(), e);
//        }
//    }

    /**
     * Clean and normalize PDF text
     *
     * @param text raw extracted text
     * @return cleaned text
     */
    private static String cleanText(String text) {
        // Remove excessive whitespace
        text = text.replaceAll("\\s+", " ");

        // Remove special characters but keep newlines for paragraph separation
        text = text.replaceAll("[^\\p{L}\\p{N}\\s\\p{P}]", "");

        // Trim whitespace
        text = text.trim();

        return text;
    }

    /**
     * Get file name from path
     *
     * @param filePath path to the file
     * @return file name
     */
    public static String getFileName(String filePath) {
        return new File(filePath).getName();
    }
}

