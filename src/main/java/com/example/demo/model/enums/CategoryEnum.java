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

package com.example.demo.model.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;

@Getter
@AllArgsConstructor
public enum CategoryEnum {
    SUMMARY("summary","[SUMMARY]"),
    CAUSE("cause-of-action","[CAUSE]"),
    FACTS("facts","[FACTS]"),
    LEGAL("legal-relations", "[LEGAL]"),
    ARTICLE("articles","[ARTICLE]"),
    UNDEFINED("undefined","[UNDEFINED]");

    private final String key;
    private final String prefix;

    // get the enum by key
    public static CategoryEnum fromKey(String key) {
        for (CategoryEnum category : values()) {
            if (category.key.equals(key)) {
                return category;
            }
        }
        return UNDEFINED; // default value if no match is found
    }

    public static Map<String, CategoryEnum> getAllKeyToMap() {
        return Arrays.stream(values())
                .collect(Collectors.toMap(CategoryEnum::getKey, category -> category));
    }
    public static CategoryEnum fromPrefix(String text){
        for (CategoryEnum category : values()) {
            if (text.startsWith(category.getPrefix())) {
                return category;
            }
        }
        return UNDEFINED;
    }

}
