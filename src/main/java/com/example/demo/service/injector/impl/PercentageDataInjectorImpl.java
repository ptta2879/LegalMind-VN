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

package com.example.demo.service.injector.impl;

import com.example.demo.model.pojo.DetailPrecentageSettingsPojo;
import com.example.demo.repository.ScreenSettingsRepository;
import com.example.demo.service.injector.PercentageDataInjector;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@Slf4j
@RequiredArgsConstructor
public class PercentageDataInjectorImpl implements PercentageDataInjector<List<ContentWrapper>> {

    private final ScreenSettingsRepository screenSettingsRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void injectPercentage(List<ContentWrapper> contentWrappers) {
        var screenSettings = screenSettingsRepository.findByUserIdAndScreenName(1L,SCREEN_NAME_SETTING)
                .orElseThrow(() -> {
                    log.error("Cannot load screen settings please check setting for {}", SCREEN_NAME_SETTING);
                    return new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Cannot load screen settings");
                });
        try{
            var settingsShowPercentage = objectMapper.readValue(screenSettings.getConfigData(), DetailPrecentageSettingsPojo.class);
            if (settingsShowPercentage.getShowPercent()) {
                contentWrappers.forEach(contentWrapper -> contentWrapper.setCategoryMatchCount(Map.of()));
                return;
            }
            contentWrappers.forEach(contentWrapper -> {
                Map<String, Map<String, List<Map<String, Double>>>> rawDataMap = contentWrapper.getRawDataMap();
                if (rawDataMap == null || rawDataMap.isEmpty()) {
                    contentWrapper.setCategoryMatchCount(Map.of());
                    return;
                }

                Map<String, String> categoryMatchCount = rawDataMap.entrySet().stream()
                        .collect(Collectors.toMap(
                                Map.Entry::getKey,
                                entry -> {
                                    Map<String, List<Map<String, Double>>> rawItems = entry.getValue() == null
                                            ? Map.of()
                                            : entry.getValue();
                                    int totalItems = rawItems.size();
                                    long matchedItems = rawItems.values().stream()
                                            .filter(this::hasMatchedQueries)
                                            .count();
                                    return String.format("%d/%d", matchedItems, totalItems);
                                },
                                (left, right) -> left,
                                LinkedHashMap::new
                        ));
                contentWrapper.setCategoryMatchCount(categoryMatchCount);
            });
        }catch (JacksonException e){
            log.error("Error while parsing screen settings for {}: {}", SCREEN_NAME_SETTING, e.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error while parsing screen settings");
        }
    }

    private boolean hasMatchedQueries(List<Map<String, Double>> matchedQueries) {
        return matchedQueries != null
                && matchedQueries.stream().anyMatch(queryScore -> queryScore != null && !queryScore.isEmpty());
    }

}
