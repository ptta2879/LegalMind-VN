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

public class InsertRequest {
    private String tenant;
    private String database;
    private String collection;
    private java.util.List<String> texts;
    private java.util.List<String> ids;
    private java.util.List<java.util.List<Double>> embeddings;
    private String queryText;
    private Integer nResults;

    public InsertRequest() {}

    public String getTenant() {
        return tenant;
    }

    public void setTenant(String tenant) {
        this.tenant = tenant;
    }

    public String getDatabase() {
        return database;
    }

    public void setDatabase(String database) {
        this.database = database;
    }

    public String getCollection() {
        return collection;
    }

    public void setCollection(String collection) {
        this.collection = collection;
    }

    public java.util.List<String> getTexts() {
        return texts;
    }

    public void setTexts(java.util.List<String> texts) {
        this.texts = texts;
    }

    public java.util.List<String> getIds() {
        return ids;
    }

    public void setIds(java.util.List<String> ids) {
        this.ids = ids;
    }

    public java.util.List<java.util.List<Double>> getEmbeddings() {
        return embeddings;
    }

    public void setEmbeddings(java.util.List<java.util.List<Double>> embeddings) {
        this.embeddings = embeddings;
    }

    public String getQueryText() {
        return queryText;
    }

    public void setQueryText(String queryText) {
        this.queryText = queryText;
    }

    public Integer getNResults() {
        return nResults;
    }

    public void setNResults(Integer nResults) {
        this.nResults = nResults;
    }
}
