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

package com.example.demo.controller;

import com.example.demo.model.RetrieveSettings;
import com.example.demo.model.enums.ScreenName;
import com.example.demo.service.SettingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/app/v1/setting")
@RequiredArgsConstructor
@Slf4j
public class SettingController {
    private final SettingService settingService;
    private final ObjectMapper objectMapper;
    @GetMapping("retrieval")
    public ResponseEntity<String> getRetrievalSetting(@RequestParam String screenName){
        var resultSetting = settingService.getSetting(screenName);
        return ResponseEntity.ok(resultSetting);
    }
    @PostMapping("retrieval")
    public ResponseEntity<Void> retrievalSetting(@RequestBody RetrieveSettings retrieveSettings){
        try {
            var jsonString = objectMapper.writeValueAsString(retrieveSettings);
            settingService.saveSetting(jsonString, ScreenName.RETRIEVAL.getScreenName());
        }
        catch (Exception e){
            log.error("Error when saving retrieval setting, error message: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().build();
        }
        return ResponseEntity.ok().build();
    }
}
