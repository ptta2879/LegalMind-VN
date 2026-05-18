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

import com.example.demo.model.ScreenSettings;
import com.example.demo.repository.ScreenSettingsRepository;
import com.example.demo.service.SettingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class SettingServiceImpl implements SettingService {
    private final ScreenSettingsRepository screenSettingsRepository;

    @Value("${app.setting.improve-accuracy-default:false}")
    private boolean improveAccuracyDefault;

    @Override
    @Transactional(readOnly = true)
    public String getSetting(String screenName) {
        // userID will handler by spring security, for now we just use 1L (admin) as default
        var result = screenSettingsRepository.findByUserIdAndScreenName(1L, screenName);
        if (result.isPresent()) {
            return result.get().getConfigData();
        }
        // Chưa có setting trong DB — trả default từ env var
        return "{\"improveAccuracy\":" + improveAccuracyDefault + ",\"thresholdVectordb\":75,\"rescoringMinscore\":75}";
    }

    @Override
    @Transactional
    public void saveSetting(String setting, String screenName) {
        var foundSetting = screenSettingsRepository.findByUserIdAndScreenName(1L, screenName);
        var screenSettings = foundSetting.orElseGet(ScreenSettings::new);
        //TO-DO: userID will handler by spring security, for now we just use 1L (admin) as default
        screenSettings.setConfigData(setting);
        //TO-DO: for now admin will fix but it will change to current user in the future
        screenSettings.setLastModifyBy("admin");
        screenSettingsRepository.save(screenSettings);
    }
}
