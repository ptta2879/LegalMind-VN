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

package com.example.demo.service.scoring.model;

import com.example.demo.batch.model.SummaryFileContext;
import dev.langchain4j.rag.content.Content;
import dev.langchain4j.rag.query.Query;
import lombok.*;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContentWrapper {
    private String fileName;

    private Double overallScore;
    private Double reciprocalRankFuserStore;
    private Map<String, Double> categoryScore;
    private Map<String, String> categoryMatchCount;
    private Map<Query, List<Content>> queryContentMap;
    // category -> Map<answer, query>
    private Map<String, Map<String, List<Map<String, Double>>>> rawDataMap;

    @Deprecated(since = "API V2.0")
    private List<Content> contentList;
    @Deprecated(since = "API V2.0")
    private List<SummaryFileContext> rawData;
}
