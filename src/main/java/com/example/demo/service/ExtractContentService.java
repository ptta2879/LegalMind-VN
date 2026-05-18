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

package com.example.demo.service;

import com.example.demo.model.dto.ExtractResponeDTO;

import java.io.InputStream;

public interface ExtractContentService {
    ExtractResponeDTO extractContent(String content);
    ExtractResponeDTO extractContentFromPdf(InputStream pdfInputStream);

    default String extractContentV2(String content){
        throw new UnsupportedOperationException("Method not implemented");
    }
    default String extractContentFromPdfV2(InputStream pdfInputStream){
        throw new UnsupportedOperationException("Method not implemented");
    }
}
