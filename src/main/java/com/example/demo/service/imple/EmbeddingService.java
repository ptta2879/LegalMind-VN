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

package com.example.demo.service.imple;

import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service tính toán embeddings thực tế từ text.
 *
 * Sử dụng phương pháp Character N-gram Hashing để tạo embedding vectors.
 * Cách hoạt động:
 * - Tách text thành các n-gram (character-level và word-level)
 * - Hash từng n-gram vào các vị trí trong vector
 * - Chuẩn hóa (normalize) vector theo L2 norm
 *
 * Ưu điểm:
 * - Deterministic: cùng text luôn cho cùng embedding
 * - Texts tương tự sẽ có embeddings gần nhau (cosine similarity cao)
 * - Không cần model ML bên ngoài
 * - Hỗ trợ đa ngôn ngữ (tiếng Việt, tiếng Anh, ...)
 */
@Service
public class EmbeddingService {

    // Dimension mặc định cho embedding vectors
    private static final int DEFAULT_DIMENSION = 384;

    /**
     * Tính embedding cho một text
     * @param text Input text
     * @return embedding vector (list of doubles)
     */
    public List<Double> computeEmbedding(String text) {
        return computeEmbedding(text, DEFAULT_DIMENSION);
    }

    /**
     * Tính embedding cho một text với dimension tùy chỉnh
     * @param text Input text
     * @param dimension Số chiều của embedding vector
     * @return embedding vector (list of doubles)
     */
    public List<Double> computeEmbedding(String text, int dimension) {
        double[] vector = new double[dimension];

        if (text == null || text.trim().isEmpty()) {
            return toList(vector);
        }

        // Chuẩn hóa text
        String normalizedText = text.toLowerCase().trim();

        // 1. Character-level n-grams (2-gram, 3-gram, 4-gram)
        for (int n = 2; n <= 4; n++) {
            List<String> ngrams = getCharNgrams(normalizedText, n);
            for (String ngram : ngrams) {
                int hash = stableHash(ngram);
                int index = Math.abs(hash) % dimension;
                // Dùng sign hash để thêm hoặc trừ (giống feature hashing / hashing trick)
                double sign = (stableHash(ngram + "_sign") % 2 == 0) ? 1.0 : -1.0;
                vector[index] += sign * (1.0 / n); // n-gram ngắn hơn có trọng số cao hơn
            }
        }

        // 2. Word-level features
        String[] words = normalizedText.split("\\s+");
        for (int i = 0; i < words.length; i++) {
            String word = words[i];
            if (word.isEmpty()) continue;

            // Unigram
            int hash = stableHash("w1_" + word);
            int index = Math.abs(hash) % dimension;
            double sign = (stableHash("w1_" + word + "_sign") % 2 == 0) ? 1.0 : -1.0;
            vector[index] += sign * 1.5; // word features có trọng số cao hơn

            // Word bigrams
            if (i + 1 < words.length) {
                String bigram = word + " " + words[i + 1];
                hash = stableHash("w2_" + bigram);
                index = Math.abs(hash) % dimension;
                sign = (stableHash("w2_" + bigram + "_sign") % 2 == 0) ? 1.0 : -1.0;
                vector[index] += sign * 1.0;
            }
        }

        // 3. Positional encoding - vị trí của từ trong câu ảnh hưởng đến embedding
        for (int i = 0; i < words.length; i++) {
            if (words[i].isEmpty()) continue;
            int hash = stableHash("pos_" + words[i] + "_" + (i < 3 ? "start" : i >= words.length - 3 ? "end" : "mid"));
            int index = Math.abs(hash) % dimension;
            double sign = (stableHash("pos_" + words[i] + "_sign") % 2 == 0) ? 1.0 : -1.0;
            vector[index] += sign * 0.5;
        }

        // 4. Length feature
        int lengthBucket = Math.min(normalizedText.length() / 10, 50);
        int lengthIndex = Math.abs(stableHash("len_" + lengthBucket)) % dimension;
        vector[lengthIndex] += 0.3;

        // L2 normalize
        normalize(vector);

        return toList(vector);
    }

    /**
     * Tính embeddings cho danh sách texts
     * @param texts Danh sách input texts
     * @return Danh sách embedding vectors
     */
    public List<List<Double>> computeEmbeddings(List<String> texts) {
        return computeEmbeddings(texts, DEFAULT_DIMENSION);
    }

    /**
     * Tính embeddings cho danh sách texts với dimension tùy chỉnh
     * @param texts Danh sách input texts
     * @param dimension Số chiều của embedding vector
     * @return Danh sách embedding vectors
     */
    public List<List<Double>> computeEmbeddings(List<String> texts, int dimension) {
        return texts.stream()
                .map(text -> computeEmbedding(text, dimension))
                .collect(Collectors.toList());
    }

    /**
     * Lấy character n-grams từ text
     */
    private List<String> getCharNgrams(String text, int n) {
        List<String> ngrams = new ArrayList<>();
        if (text.length() < n) {
            ngrams.add(text);
            return ngrams;
        }
        for (int i = 0; i <= text.length() - n; i++) {
            ngrams.add(text.substring(i, i + n));
        }
        return ngrams;
    }

    /**
     * Stable hash function sử dụng SHA-256 để đảm bảo deterministic across JVM instances
     */
    private int stableHash(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = md.digest(input.getBytes(StandardCharsets.UTF_8));
            // Lấy 4 bytes đầu tiên làm int
            return ((hashBytes[0] & 0xFF) << 24) |
                   ((hashBytes[1] & 0xFF) << 16) |
                   ((hashBytes[2] & 0xFF) << 8) |
                   (hashBytes[3] & 0xFF);
        } catch (NoSuchAlgorithmException e) {
            // Fallback to String.hashCode() nếu SHA-256 không khả dụng
            return input.hashCode();
        }
    }

    /**
     * L2 normalize vector
     */
    private void normalize(double[] vector) {
        double norm = 0.0;
        for (double v : vector) {
            norm += v * v;
        }
        norm = Math.sqrt(norm);
        if (norm > 0) {
            for (int i = 0; i < vector.length; i++) {
                vector[i] /= norm;
            }
        }
    }

    /**
     * Convert double array to List<Double>
     */
    private List<Double> toList(double[] array) {
        List<Double> list = new ArrayList<>(array.length);
        for (double v : array) {
            list.add(v);
        }
        return list;
    }

    /**
     * Lấy dimension mặc định
     */
    public int getDefaultDimension() {
        return DEFAULT_DIMENSION;
    }
}
