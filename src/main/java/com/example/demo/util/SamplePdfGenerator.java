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

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

/**
 * Utility to copy a sample PDF file for testing
 */
public class SamplePdfGenerator {

    private static final String SOURCE_PDF = "src/main/resources/docs/document (1).pdf";

    /**
     * Copy the sample PDF file for testing
     *
     * @param outputPath path where the PDF should be copied
     */
    public static void generateSamplePdf(String outputPath) {
        try {
            Files.copy(
                Paths.get(SOURCE_PDF),
                Paths.get(outputPath),
                StandardCopyOption.REPLACE_EXISTING
            );
            System.out.println("Sample PDF copied from: " + SOURCE_PDF);
            System.out.println("Sample PDF available at: " + outputPath);
        } catch (IOException e) {
            System.err.println("Error copying sample PDF: " + e.getMessage());
            throw new RuntimeException("Failed to copy sample PDF from " + SOURCE_PDF, e);
        }
    }
}

