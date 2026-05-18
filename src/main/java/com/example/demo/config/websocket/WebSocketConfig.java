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

package com.example.demo.config.websocket;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Chanel for pushing data from server to clients
        // Client will subscribe: /topic/???/{sessionId}
        config.enableSimpleBroker("/topic");

        // Chanel for receiving data from clients to server
        // Client will send to: /app/???.ask
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // The first end-point
        registry.addEndpoint("/ws-chat")
                // Don't use setAllowedOrigins("*") when credentials are allowed — the CORS
                // response header "Access-Control-Allow-Origin: *" cannot be used together
                // with "Access-Control-Allow-Credentials: true". Use explicit origins or
                // use setAllowedOriginPatterns(...) which will echo the request origin and
                // is safe when credentials are required.
                .setAllowedOriginPatterns("*") // consider replacing '*' with explicit origins in production
                .withSockJS();
    }
}
