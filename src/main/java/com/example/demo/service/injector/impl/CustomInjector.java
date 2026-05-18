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

import com.example.demo.batch.model.SummaryFileContext;
import com.example.demo.model.pojo.DetailPrecentageSettingsPojo;
import com.example.demo.repository.ScreenSettingsRepository;
import com.example.demo.service.injector.ContentInjectorCustom;
import com.example.demo.service.injector.PercentageDataInjector;
import com.example.demo.service.injector.RawDataInjector;
import com.example.demo.service.scoring.model.ContentWrapper;
import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import static java.util.stream.Collectors.joining;

@Component
@Slf4j
@RequiredArgsConstructor
public class CustomInjector implements ContentInjectorCustom<List<ContentWrapper>, List<ContentWrapper>> {
    private final PercentageDataInjector<List<ContentWrapper>> percentageDataInjector;
    private final RawDataInjector<List<ContentWrapper>> rawDataInjector;
    @Override
    public List<ContentWrapper> inject(List<ContentWrapper> contentWrappers) {
        rawDataInjector.injectRawData(contentWrappers);
        percentageDataInjector.injectPercentage(contentWrappers);
        return contentWrappers;
    }

}
