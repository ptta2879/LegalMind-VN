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

package com.example.demo.service.retrievalaugmentor;

import com.example.demo.model.dto.RagRetrievalLawRequestDTO;
import com.example.demo.service.scoring.model.ContentWrapper;

import java.util.List;

public interface RetrievalAugmentorNonLLM {
    List<ContentWrapper> retrievalJudment(RagRetrievalLawRequestDTO query);
    default List<ContentWrapper> retrievalJudment(String query) {
        throw new UnsupportedOperationException("V2 logic not implemented in this class");
    }
}
