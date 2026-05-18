-- Copyright 2026 Pham Thai Thien An
--
-- Licensed under the Apache License, Version 2.0 (the "License");
-- you may not use this file except in compliance with the License.
-- You may obtain a copy of the License at
--
--     https://www.apache.org/licenses/LICENSE-2.0
--
-- Unless required by applicable law or agreed to in writing, software
-- distributed under the License is distributed on an "AS IS" BASIS,
-- WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
-- See the License for the specific language governing permissions and
-- limitations under the License.

INSERT INTO CATEGORIES (NAME,SLUG,DESCRIPTION,STATUS,CREATED_AT,UPDATED_AT,DEFAULT_ENABLE_YN) VALUES
	 ('Summary','summary','Tóm tắt nội dung cốt lõi',1,'2026-04-29 14:47:38','2026-05-10 11:03:02','N'),
	 ('Facts','facts','',1,'2026-04-29 14:56:35','2026-04-30 12:54:49','Y'),
	 ('Issue','issue','',1,'2026-04-29 14:56:35','2026-04-29 14:56:35','Y'),
	 ('Rule','rule','',1,'2026-04-29 14:56:35','2026-05-10 11:03:02','N'),
	 ('Analysis','analysis','',1,'2026-04-29 14:56:35','2026-04-29 14:56:35','Y'),
	 ('Conclusion','conclusion','',1,'2026-04-29 14:56:35','2026-05-10 11:03:02','N');
