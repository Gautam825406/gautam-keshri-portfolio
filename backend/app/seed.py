"""Seed the DB on first run (only if empty). Verified facts only —
no invented metrics, dates, jobs or salaries."""

from sqlalchemy.orm import Session

from .models import Experience, Profile, Project, Skill

PROFILE = {
    "name": "Gautam Keshri",
    "title": "Generative AI Engineer | AI Engineer",
    "summary": (
        "AI/ML Intern at Physics Wallah, Bengaluru, and B.Sc. (Hons.) Data "
        "Science and AI at IIT Guwahati (graduating June 2027). Builds and "
        "evaluates production AI systems — multi-agent LangGraph workflows, "
        "citation-grounded RAG and text-to-SQL agents on FastAPI — with "
        "measured LLM evaluations, guardrails, abstention on weak evidence, "
        "automated tests and live deployments. Seeking full-time AI Engineer "
        "/ Generative AI Engineer roles."
    ),
    "email": "keshrigautam825406@gmail.com",
    "linkedin": "https://www.linkedin.com/in/gautam-keshri/",
    "github": "https://github.com/Gautam825406",
    "location": "Bengaluru, India",
    "education": (
        "B.Sc. (Hons.) Data Science and Artificial Intelligence, "
        "IIT Guwahati, expected June 2027, CGPA 7.62/10"
    ),
    "certification": "IBM Data Science Professional Certificate (Coursera)",
}

# (title, description, measured, live_url, github_url, stack)
PROJECTS = [
    (
        "IncidentPilot",
        "Multi-Agent Incident Diagnosis SaaS. Multi-tenant SaaS that "
        "diagnoses production incidents: a LangGraph supervisor orchestrates "
        "Triage, Logs, Metrics and Knowledge agents, with human approval for "
        "remediation plans, per-organisation integrations and "
        "Fernet-encrypted credentials. Confidence is capped and abstention "
        "enforced on weak evidence.",
        "Measured (live, Groq openai/gpt-oss-120b, n=6, 11 Nov 2026): "
        "semantic top-1 5/5, abstention 1/1, evidence grounding 1.0, "
        "0 unsafe actions; 220 backend tests pass.",
        "https://incidentpilot-ten.vercel.app/",
        "https://github.com/Gautam825406/incidentpilot",
        ["Python", "FastAPI", "LangGraph", "Groq API", "PostgreSQL", "React", "TypeScript", "Pytest", "Docker"],
    ),
    (
        "RegLens",
        "Grounded GraphRAG for Contract Intelligence. Citation-grounded "
        "question answering over contracts using hybrid retrieval with a "
        "knowledge graph, conflict detection, an obligation register and "
        "evidence packs; abstains when evidence is insufficient. Deployed "
        "live on Render and Vercel with Neon PostgreSQL.",
        "Measured (48-case golden evaluation, 11 Nov 2026): recall@5 0.897, "
        "faithfulness 0.974, correct abstention 9/9; 13 backend tests pass.",
        "https://reglens-chi.vercel.app/",
        "https://github.com/Gautam825406/reglens",
        ["Python", "FastAPI", "GraphRAG", "Hybrid Retrieval", "Groq API", "PostgreSQL", "React", "TypeScript", "Pytest"],
    ),
    (
        "QueryPilot",
        "Text-to-SQL Agent. Natural-language to SQL agent with a LangGraph "
        "planner, sqlglot-based query validation and safety guardrails "
        "(SELECT-only, schema, PII, limits) that block unsafe queries before "
        "execution; self-correction max 3 attempts.",
        "Measured (50 cases, 11 Nov 2026): execution accuracy 100% "
        "(50/50), unsafe queries blocked 11/11; 56 backend tests pass.",
        "https://querypilot-chi.vercel.app/",
        "https://github.com/Gautam825406/querypilot",
        ["Python", "FastAPI", "LangGraph", "sqlglot", "DuckDB", "PostgreSQL", "React", "Pytest"],
    ),
    (
        "CodeSentry",
        "AST-Aware AI Code Review. Abstract syntax tree (tree-sitter) and "
        "call-graph analysis surface CWE/OWASP-mapped security and "
        "correctness findings with cited evidence and validated patches, "
        "plus CI gating on high-severity issues.",
        "",
        "https://codesentry-one.vercel.app/",
        "https://github.com/Gautam825406/codesentry",
        ["Python", "FastAPI", "LangGraph", "tree-sitter", "Static Analysis", "GitHub Checks", "CI/CD"],
    ),
    (
        "U++ Academy",
        "Live Tuition & Coaching Platform (Classes 6-12). Role-based "
        "dashboards, batches, lectures, tests with server-side scoring, "
        "fees/receipts, Cashfree pay-and-enrol for real students.",
        "",
        "https://u-academy-zeta.vercel.app/",
        "https://github.com/Gautam825406/u-academy",
        ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Cashfree"],
    ),
    (
        "ContentForge AI",
        "LangGraph blog generation — topics/transcripts to structured articles.",
        "",
        "",
        "https://github.com/Gautam825406/ContentForge-AI",
        ["Python", "FastAPI", "LangGraph", "LangChain", "Pydantic", "React", "Pytest"],
    ),
    (
        "ResearchMind",
        "Multi-stage web research agent (Tavily tool calling).",
        "",
        "",
        "https://github.com/Gautam825406/ResearchMind",
        ["Python", "FastAPI", "LangChain", "Groq", "Tavily", "BeautifulSoup", "React", "Pytest"],
    ),
    (
        "ResumeForge AI",
        "ATS resume optimisation, 7-factor matching, structured outputs, "
        "PDF/DOCX export.",
        "",
        "",
        "https://github.com/Gautam825406/ResumeForge-AI",
        ["Python", "FastAPI", "LangChain", "OpenAI", "React", "TypeScript", "Docker"],
    ),
    (
        "PDF RAG Chatbot",
        "FAISS semantic search over PDFs.",
        "",
        "",
        "https://github.com/Gautam825406/document_Analysis_using_AI",
        ["Python", "FastAPI", "Streamlit", "Sentence Transformers", "FAISS", "Groq", "PyMuPDF"],
    ),
]

SKILLS = [
    ("Programming", ["Python", "SQL", "JavaScript", "C++"]),
    ("Generative AI & Agents", [
        "LLMs", "LangChain", "LangGraph", "Groq API", "OpenAI", "Gemini", "Ollama",
        "Prompt Engineering", "Structured Outputs", "Tool Calling", "Multi-Agent Systems",
    ]),
    ("RAG & Retrieval", [
        "RAG", "GraphRAG", "Embeddings", "Hugging Face", "Sentence Transformers",
        "Vector Search", "FAISS", "Document Chunking",
    ]),
    ("Backend & Data", [
        "FastAPI", "REST APIs", "Pydantic", "PostgreSQL", "Supabase", "MySQL",
        "Asynchronous Python", "Docker",
    ]),
    ("ML, Evaluation & Tools", [
        "Scikit-learn", "Pandas", "NumPy", "LLM Evaluation", "Model Evaluation", "Pytest",
        "Git", "GitHub", "Streamlit", "React", "TypeScript",
    ]),
]

# (role, company, location, period, bullets)
EXPERIENCE = [
    (
        "AI/ML Intern",
        "Physics Wallah (PW)",
        "Bengaluru, Karnataka, India",
        "Nov 2026 - Present",
        [
            "Build and improve internal AI tools as part of the AI/ML engineering team in Bengaluru.",
            "Run live testing and evaluation of AI-assisted workflows, checking response quality, "
            "correctness and failure cases before release.",
            "Focus on response quality, guardrails and abstention on weak evidence, so AI outputs "
            "stay correct and reliable for users.",
        ],
    ),
]


def seed_experience_if_empty(db: Session) -> None:
    """Separate from the main seed so databases created before the
    Experience section existed still get it on the next start."""
    if db.query(Experience).first() is not None:
        return
    for i, (role, company, location, period, bullets) in enumerate(EXPERIENCE):
        e = Experience(role=role, company=company, location=location, period=period, sort_order=i)
        e.bullets = bullets
        db.add(e)
    db.commit()


def seed_if_empty(db: Session) -> None:
    seed_experience_if_empty(db)
    if db.query(Profile).first() is not None:
        return
    db.add(Profile(id=1, **PROFILE))
    for i, (title, description, measured, live_url, github_url, stack) in enumerate(PROJECTS):
        p = Project(
            title=title,
            description=description,
            measured=measured,
            live_url=live_url,
            github_url=github_url,
            sort_order=i,
        )
        p.stack = stack
        db.add(p)
    order = 0
    for category, items in SKILLS:
        for item in items:
            db.add(Skill(category=category, name=item, sort_order=order))
            order += 1
    db.commit()
