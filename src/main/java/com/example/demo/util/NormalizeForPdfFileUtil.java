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

import jakarta.annotation.Nonnull;

import java.text.Normalizer;

public class NormalizeForPdfFileUtil {
    public static String normalizeForChunking(@Nonnull String text){
        String s = Normalizer.normalize(text, Normalizer.Form.NFC);
        s = s.replace("\\r\\n", "\n")
                .replace("\\n", "\n")
                .replace("\\r", "\n")
                .replace("\r\n", "\n")
                .replace('\r', '\n');

        // Keep structure for heading regex, only trim noisy spaces
        s = s.replaceAll("[\\t\\x0B\\f]+", " ");
        s = s.replaceAll(" {2,}", " ");
        s = s.replaceAll("\\n{3,}", "\n\n");

        return s.trim();
    }

    public static String normalizeSectionBodyForEmbedding(String text) {
        if (text == null) return "";
        String s = text;

        // Fix common PDF hyphen line-break: "copi-\nlot" -> "copilot"
        s = s.replaceAll("(\\p{L})-\\s*\\n\\s*(\\p{L})", "$1$2");

        // Convert single line-break inside sentence to space
        // Keep double line-break as paragraph break
        s = s.replaceAll("(?<!\\n)\\n(?!\\n)", " ");

        // Final spacing cleanup
        s = s.replaceAll(" {2,}", " ").trim();

        return s;
    }
    public static int estimateToken(String text) {
        return text != null ? text.length() / 4 : 0;
    }
}
