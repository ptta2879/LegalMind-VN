# LegalMind VN

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.x-6DB33F)
![MariaDB](https://img.shields.io/badge/MariaDB-Database-003545)
![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_DB-7B61FF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Frontend-38BDF8)
![Status](https://img.shields.io/badge/Status-Active_Development-blue)

> A legal document RAG platform for **PDF ingest**, **vector search**, **batch processing**, and **light admin tools**.

LegalMind VN is built around a practical legal workflow: ingest court judgment PDFs, generate embeddings, store them in ChromaDB, track processing jobs in MariaDB, and expose search / admin tools through Spring Boot APIs and simple browser pages.

> **Deployment note:** The project is being deployed and tested at [tctt.id.vn](https://tctt.id.vn/) together with **huynhan47**, the project's initiator. This open-source repository is shared for research purposes and as a foundation for further development in the future.

## ✨ Highlights

- 📄 PDF parsing, chunking, and document processing
- 🧠 Embedding + reranking pipeline for legal retrieval
- 🗃️ ChromaDB integration for vector storage and search
- ⚙️ Batch ingest management with status tracking
- 📊 Simple admin, dashboard, chat, and ingest pages
- 🔌 APIs for legal extract, retrieval, batch, and ingest flows

## 🧰 Tech Stack

| Layer | Tools |
| --- | --- |
| **Backend** | Java 21, Spring Boot 4, Maven |
| **API** | Spring Web, Spring Actuator, WebSocket |
| **Database** | MariaDB, Spring Data JPA, HikariCP |
| **Batch / Scheduling** | Spring Batch, Quartz |
| **AI / RAG** | LangChain4j, ChromaDB, Gemini, OpenAI-compatible APIs |
| **Local Models** | ONNX embeddings (namnguyenba2003/Vietnamese_Law_Embedding_finetuned_v3), ONNX reranker (BGE-Reranker-v2-m3) |
| **Document Parsing** | Apache PDFBox via LangChain4j |
| **Frontend** | Static HTML, Vanilla JavaScript, Tailwind CSS, PostCSS, Autoprefixer |

## 🧩 What This Project Covers

LegalMind VN combines a few important parts in one codebase:

- **Ingest pipeline** for large PDF collections
- **Vector retrieval** for legal search scenarios
- **Batch job control** for start, stop, restart, and monitoring
- **Admin UI pages** for operations and visibility
- **Model integration** for both local and external AI services

## 🗂️ Project Layout

```text
src/main/java/com/example/demo/
├── batch/          # Batch jobs, job models, infrastructure
├── config/         # Spring, Jackson, Quartz, AI, WebSocket configuration
├── controller/     # REST endpoints
├── repository/     # JPA repositories
├── service/        # Retrieval, ingest, search, and vector services
└── util/           # PDF and helper utilities

src/main/resources/
├── application.yml
├── database/       # SQL bootstrap scripts for extra tables and seed data
├── script/
└── static/
```

## 🚀 Main API Areas

| Path | Purpose |
| --- | --- |
| `/api/chroma/*` | ChromaDB utility and management endpoints |
| `/app/v1/*` | Main legal search and extract flows |
| `/app/v2/*` | Newer legal retrieval flows |
| `/v1/batch/*` | Batch job operations |
| `/v1/ingest/*` | Ingest file search and control |
| `/actuator/health` | Health check |

## 🖥️ Built-in Pages

- `/index.html`
- `/chat.html`
- `/dashboard.html`
- `/admin.html`
- `/ingest-management.html`
- `/system-flow.html`

## 🗄️ Database Bootstrap

The project includes SQL scripts under `src/main/resources/database` to create extra tables and insert default data required by the application.

Suggested execution order:

1. `1_CREATE_ADDITIONAL_TABLE.sql`
2. `2_DEFAULT_DATA_CATEGORIES.sql`
3. `3_DEFAULT_DATA_CATEGORIES_DETAIL.sql`
4. `4_DEFAULT_DATA_CATEGORIES_TYPE.sql`
5. `5_DEFAULT_DATA_SCREEN_SETTINGS.sql`

These scripts currently cover:

- application tables such as `BATCH_JOB_FILES`, `DOCUMENT_CHUNKS`, `SCREEN_SETTINGS`, `PROMPT_TEMPLATES`, `SUMMARY_FILES`, and `GEMINI_BATCH`
- default category seed data
- category detail labels and rescoring prompts
- category type mappings
- default screen settings JSON

Run them on your MariaDB database after the standard Spring Batch tables are available.

### Rebuild Tailwind assets

```bash
cd src/main/resources/static
npm install
npm run tailwind:build
```

## 🔐 Configuration Notes

Main settings live in `src/main/resources/application.yml`.

Sensitive values should always come from environment variables:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `CHROMA_SERVER_URL`
- `CHROMA_API_KEY`
- `OPENAI_API_KEY`
- `GEMINI_AI_KEY`

## 🛡️ Security Note

This repository should only keep **placeholder values** for local setup and deployment templates. Real database credentials, API keys, private hosts, and environment-specific endpoints should never be committed.

## 📄 License

This project is licensed under the **Apache License 2.0**. See [`LICENSE`](./LICENSE) for details.
