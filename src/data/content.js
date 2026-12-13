// All site copy lives here. Edit this file to update the portfolio.

export const personal = {
  name: "Prathiksha Jain",
  first: "Prathiksha",
  last: "Jain",
  role: "AI Engineer",
  location: "Bengaluru, India",
  email: "prathikshajain0007@gmail.com",
  github: "https://github.com/Prathiksha-jain",
  linkedin: "https://www.linkedin.com/in/er-prathiksha-jain-7bb495226/",
  youtube: "https://www.youtube.com/@beforeifade",
  intro:
    "AI Engineer building end-to-end Generative AI applications — intelligent agents, RAG pipelines and LLM-powered enterprise solutions that run on real hardware for real businesses.",
};

export const about = {
  lead:
    "I design production-grade AI systems — from agentic workflows and hybrid retrieval to local LLM inference — and the backend engineering that makes them reliable.",
  body:
    "I enjoy working on what happens after the prototype: evaluation, safeguards, multi-user architecture and performance. Whether it's reviewing safety-critical automotive code or translating confidential documents fully on-prem, I build AI that businesses can actually trust.",
  cards: [
    {
      label: "Focus",
      title: "Agentic & Generative AI.",
      text: "AI agents, LangChain & LangGraph workflows, RAG, tool calling, structured outputs and context engineering.",
    },
    {
      label: "Achievements",
      title: "Published & practised.",
      text: "IEEE paper on a Gesture-Controlled Virtual Mouse using AI, and 350+ problems solved on LeetCode.",
    },
    {
      label: "Beyond code",
      title: "Mentor & creator.",
      text: "Mentoring engineering students, vlogging and badminton. Speaks English, Kannada, Hindi and Tulu.",
    },
  ],
  stats: [
    { value: 9.3, decimals: 1, suffix: "", label: "B.E. CGPA" },
    { value: 350, decimals: 0, suffix: "+", label: "LeetCode solved" },
    { value: 98, decimals: 0, suffix: "%", label: "Translator success rate" },
  ],
};

export const skills = [
  {
    group: "Agentic AI & GenAI",
    items: ["AI Agents", "LangChain", "LangGraph", "Tool Calling", "Agent Memory"],
    text: "Multi-step AI workflows with tool integration, structured outputs, prompt and context engineering, and human-in-the-loop control.",
  },
  {
    group: "LLMs & Retrieval",
    items: ["RAG", "Hybrid Retrieval", "BM25", "FAISS", "ChromaDB", "Ollama"],
    text: "Embeddings, semantic search and vector databases — combined with keyword search and local LLMs for accurate, private answers.",
  },
  {
    group: "ML & Deep Learning",
    items: ["PyTorch", "TensorFlow", "Hugging Face", "NLP", "OpenCV"],
    text: "Neural networks, computer vision and NLP, with scikit-learn and Hugging Face for training and model evaluation.",
  },
  {
    group: "Backend & Architecture",
    items: ["FastAPI", "Flask", "Redis", "PostgreSQL", "RBAC"],
    text: "REST APIs with Pydantic, multi-user architecture, role-based access and system design built to scale.",
  },
  {
    group: "AI Evaluation",
    items: ["Golden Datasets", "LLM Benchmarking", "Retrieval Eval", "Prompt Optimisation"],
    text: "Measuring what matters — response accuracy, retrieval quality and model trade-offs before anything ships.",
  },
  {
    group: "Cloud & Tools",
    items: ["AWS Lambda", "Cognito", "DynamoDB", "GPU Inference", "Linux", "Git"],
    text: "Serverless on AWS, GPU-based LLM inference, plus Streamlit, Gradio, Node.js and JavaScript for interfaces.",
  },
];

export const marquee = [
  "Agentic AI",
  "LangChain",
  "RAG",
  "Hybrid Retrieval",
  "Local LLMs",
  "FastAPI",
  "PyTorch",
  "Hugging Face",
  "Redis",
  "PostgreSQL",
  "AWS Lambda",
  "Computer Vision",
];

export const projects = [
  {
    title: "Trace",
    category: "Agentic AI · Automotive",
    description:
      "AI-powered code review and correction for automotive embedded software, aligned with MISRA C.",
    details:
      "Multi-stage workflows analyse static-analysis findings, trace root causes and propose evidence-grounded fixes — with human-in-the-loop approval and safeguards against unsupported changes.",
    tech: ["Python", "LLMs", "Clang", "SARIF", "MISRA C", "Structured Outputs"],
    github: null,
    hue: 265,
  },
  {
    title: "Multilingual Document Translator",
    category: "Local LLMs · Enterprise",
    description:
      "Privacy-first translation of enterprise documents using locally hosted AI models — no external services.",
    details:
      "Benchmarked translation models and quantised LLMs on CPU and GPU, built structured evaluation sets and tuned prompts to a 98% success rate (51 of 52 test cases).",
    tech: ["Hugging Face", "Qwen", "MADLAD-400", "Ollama", "GPU Inference"],
    github: null,
    hue: 190,
  },
  {
    title: "Local RAG Assistant",
    category: "GenAI · Hybrid RAG",
    description:
      "A production-style RAG assistant answering domain questions locally, with multi-user contextual memory.",
    details:
      "Hybrid vector + BM25 retrieval, Redis session memory, query classification and follow-up handling, and a Streamlit chat UI with source tracking — tuned to run on CPU.",
    tech: ["LangChain", "ChromaDB", "BM25", "Redis", "Ollama", "Streamlit"],
    github: null,
    hue: 155,
  },
  {
    title: "Safeguard AI",
    category: "Computer Vision · Full Stack",
    description:
      "Industrial safety monitoring that detects PPE violations — helmets, vests, gloves and safety shoes.",
    details:
      "Violation event APIs, alert management, history and priority workflows, with role-based access for admins, managers and supervisors.",
    tech: ["OpenCV", "Node.js", "Express", "PostgreSQL", "Prisma", "RBAC"],
    github: null,
    hue: 330,
  },
  {
    title: "Remindly",
    category: "GenAI · Productivity",
    description:
      "An AI productivity companion that turns urgent tasks into clear, actionable plans.",
    details:
      "Understands tasks from text or voice and identifies deadlines, priority, risks, blockers and next steps.",
    tech: ["TypeScript", "Generative AI", "Voice"],
    github: "https://github.com/Prathiksha-jain/REMINDLY",
    hue: 40,
  },
];

export const experience = [
  {
    period: "Mar 2025 — Present",
    title: "Software Engineer",
    place: "IAST Software Solutions Pvt. Ltd.",
    text: "Building industry-focused AI solutions — agentic code review for automotive software, private on-prem document translation, hybrid RAG assistants and multi-user AI backends. Also mentoring students in Python, AI/ML and web development.",
    kind: "work",
  },
  {
    period: "2021 — 2025",
    title: "B.E. Computer Science & Engineering",
    place: "Alva's Institute of Engineering & Technology · VTU",
    text: "Explored AI/ML, web development and automation. Published an IEEE paper on a Gesture-Controlled Virtual Mouse using AI.",
    badge: "9.3 CGPA",
    kind: "edu",
  },
  {
    period: "2019 — 2021",
    title: "Pre-University — PCMC",
    place: "St. Joseph's PU College, Madikeri",
    text: "Physics, Chemistry, Mathematics and Computer Science — where programming became the path forward.",
    badge: "99%",
    kind: "edu",
  },
  {
    period: "2009 — 2019",
    title: "Class X — CBSE",
    place: "Kendriya Vidyalaya, Kodagu",
    text: "A strong foundation in science, creativity and problem-solving.",
    badge: "96.33%",
    kind: "edu",
  },
];

export const certifications = [
  "Agentic AI & Multi-Agent Systems — Coding Ninjas",
  "NLP & Retrieval-Augmented Generation — Coding Ninjas",
  "Generative AI & Prompt Engineering — Coding Ninjas",
];
