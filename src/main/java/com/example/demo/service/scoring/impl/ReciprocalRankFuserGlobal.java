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

package com.example.demo.service.scoring.impl;

import com.example.demo.service.scoring.model.ContentWrapper;
import dev.langchain4j.rag.content.Content;

import java.util.*;

import static dev.langchain4j.internal.Exceptions.illegalArgument;

public class ReciprocalRankFuserGlobal {

    public static List<ContentWrapper> fuse(Collection<List<Content>> listsOfContents) {
        return fuse(listsOfContents, 60);
    }

    public static List<ContentWrapper> fuse(Collection<List<Content>> listsOfContents, int k) {
        ensureBetween(k);

        Map<String, Double> scores = new LinkedHashMap<>();
        Map<String, List<Content>> idToContent = new HashMap<>();

        for (List<Content> singleListOfContent : listsOfContents) {
            for (int i = 0; i < singleListOfContent.size(); i++) {
                Content content = singleListOfContent.get(i);
                String fileName = content.textSegment().metadata().getString("fileName");

                double currentScore = scores.getOrDefault(fileName, 0.0);
                int rank = i + 1;
                scores.put(fileName, currentScore + 1.0 / (k + rank));

                // Lưu lại content để sau này lấy metadata (có thể gộp metadata ở đây)
                idToContent.computeIfAbsent(fileName, s -> new ArrayList<>())
                        .add(content);
            }
        }

        List<String> fused = new ArrayList<>(scores.keySet());
        return fused.stream()
                .sorted(Comparator.comparingDouble(scores::get).reversed())
                .map(item -> ContentWrapper.builder()
                        .contentList(Optional.ofNullable(idToContent.get(item)).orElse(Collections.emptyList()))
                        .fileName(item)
                        .reciprocalRankFuserStore(scores.get(item))
                        .build())
                .toList();
    }

    private static void ensureBetween(Integer i) {
        if (i == null || i < 1) {
            throw illegalArgument("%s must be between %s and %s, but is: %s", "k", 1, Integer.MAX_VALUE, i);
        }
    }
}
