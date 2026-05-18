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

import com.example.demo.exception.NoContextResponseException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class CatchException {
    @ExceptionHandler(NoContextResponseException.class)
    public ResponseEntity<Map<String, String>> handleNoContext(NoContextResponseException ex) {
        Map<String, String> response = new HashMap<>();
        response.put("answer", "Xin lỗi, tôi không tìm thấy thông tin liên quan trong tài liệu.");
        response.put("status", "NO_DATA");

        return ResponseEntity.ok(response); // Trả về 200 OK kèm thông báo thay vì lỗi 500
    }
}
