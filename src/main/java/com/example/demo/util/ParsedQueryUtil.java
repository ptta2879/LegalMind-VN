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

import java.util.regex.Matcher;
import java.util.regex.Pattern;


public class ParsedQueryUtil {
    public static final Pattern PREFIX_PATTERN =
            Pattern.compile("---([a-zA-Z0-9_-]+)---", Pattern.DOTALL);

    public static String getRawtext(String query) {
        Matcher matcher = PREFIX_PATTERN.matcher(query);
        boolean found = matcher.find();
        return found ? query.substring(matcher.end()).trim() : query;
    }

    public static String getKey(String query) {
        Matcher matcher = PREFIX_PATTERN.matcher(query);
        if (!matcher.find()) return null;
        return matcher.group(1) != null ? matcher.group(1) : null;
    }
}
