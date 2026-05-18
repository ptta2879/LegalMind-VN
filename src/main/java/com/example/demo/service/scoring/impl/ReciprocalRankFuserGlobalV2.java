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
import dev.langchain4j.rag.query.Query;

import java.util.*;

import static dev.langchain4j.internal.Exceptions.illegalArgument;

public class ReciprocalRankFuserGlobalV2 {

    public static List<ContentWrapper> fuse(Map<Query, Collection<List<Content>>> queryToContents) {
        return fuse(queryToContents, 60);
    }

    public static List<ContentWrapper> fuse(Map<Query, Collection<List<Content>>> queryToContents, int k) {
        ensureBetween(k);

        Map<String, Double> scores = new LinkedHashMap<>();
        Map<String, Map<Query, List<Content>>> fileToQueryContentMap = new LinkedHashMap<>();

        for (Map.Entry<Query, Collection<List<Content>>> entry : queryToContents.entrySet()) {
            Query query = entry.getKey();
            for (List<Content> singleList : entry.getValue()) {
                for (int i = 0; i < singleList.size(); i++) {
                    Content content = singleList.get(i);
                    String fileName = content.textSegment().metadata().getString("fileName");

                    scores.merge(fileName, 1.0 / (k + i + 1), Double::sum);

                    fileToQueryContentMap
                            .computeIfAbsent(fileName, s -> new LinkedHashMap<>())
                            .computeIfAbsent(query, q -> new ArrayList<>())
                            .add(content);
                }
            }
        }

        return new ArrayList<>(scores.keySet()).stream()
                .sorted(Comparator.comparingDouble(scores::get).reversed())
                .map(item -> ContentWrapper.builder()
                        .fileName(item)
                        .queryContentMap(fileToQueryContentMap.getOrDefault(item, Collections.emptyMap()))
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
