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

package com.example.demo.model;

import com.example.demo.model.dto.EmbeddingMatchDTO;
import com.example.demo.model.dto.TextSegmentDTO;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.store.embedding.EmbeddingMatch;

import java.util.List;
import java.util.stream.Collectors;

public class EmbeddingMatchMapper {
    public static List<EmbeddingMatchDTO> mapList(List<EmbeddingMatch<TextSegment>> matches) {
        return matches.stream().map(EmbeddingMatchMapper::map).collect(Collectors.toList());
    }

    public static EmbeddingMatchDTO map(EmbeddingMatch<TextSegment> match) {
        TextSegment segment = match.embedded();
        TextSegmentDTO segmentDTO = new TextSegmentDTO(
                segment.text(),
                segment.metadata().toMap()
        );
        return new EmbeddingMatchDTO(match.score(), segmentDTO);
    }
}

