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

import com.example.demo.config.openai.Assistant;
import com.example.demo.model.dto.LawSearchRequestDTO;
import com.example.demo.model.dto.LawSearchResponeDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SearchDocumentService {
    private final SimpMessagingTemplate template;
    private final Assistant assistant;

    @Async("asyncTaskExecutorVirtual")
    public void searchJudment(LawSearchRequestDTO request){
        try{
            String dest = "/topic/chat/" + request.sessionId();
            template.convertAndSend(dest,new LawSearchResponeDTO("SEARCHING","searching for answer..."));
            String userQuery = request.message();
            String answer = assistant.answer(userQuery);
            template.convertAndSend(dest,new LawSearchResponeDTO("ANSWER",answer));
        }catch (Exception e){
            template.convertAndSend("/topic/chat/" + request.sessionId(),new LawSearchResponeDTO("ERROR",e.getMessage()));

        }
    }

}
