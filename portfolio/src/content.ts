/**
 * ALL SITE CONTENT LIVES HERE.
 *
 * Content is taken from Santhoshkumar AN's résumé. Project write-ups use only
 * what the résumé states: no invented metrics. Add measured results to a
 * project's `metrics` array when you have them (it is hidden while empty), and
 * add `github` / `demo` links per project when repositories are public.
 */

import cvFile from './assets/Santhoshkumar_AN_Resume.pdf?url'

export type Mode = 'database' | 'software' | 'ai'

export const profile = {
  name: 'Santhoshkumar AN',
  first: 'Santhoshkumar',
  last: 'AN',
  initials: 'SA',
  title: 'AI Engineer',
  disciplines: 'LLM · RAG · Agents',
  location: 'Dubai, UAE',
  email: 'ansanthosh505@gmail.com',
  github: 'https://github.com/santhoshkumarcoder',
  linkedin: 'https://www.linkedin.com/in/santhosh-kumar-696575213',
  cv: cvFile,
  availability: { open: true, label: 'Open to AI Engineer roles', detail: 'Dubai, UAE' },
  /** Dynamic introduction, one line at a time. Each finishes a sentence that starts with "I ". */
  intro: [
    'build RAG pipelines that answer from real context.',
    'orchestrate AI agents with LangChain and LangGraph.',
    'automate business workflows with n8n and FastAPI.',
    'keep PostgreSQL and SQL Server fast and dependable.',
  ],
  statement:
    'I build AI applications where language models, databases and automation meet: RAG pipelines, agents and workflows that hold up in production.',
  bio: [
    'I am an AI Engineer and Programmer Analyst with four-plus years of software engineering experience across Python, SQL development, database optimisation, data integration and workflow automation. My recent work centres on large language models, retrieval-augmented generation, LangChain and LangGraph agents, and n8n automation.',
    'I connect AI to the systems around it: PostgreSQL and Microsoft SQL Server, external APIs, webhooks and email. I enjoy turning a business requirement into a context-aware solution, then adding the evaluation, logging and error handling that make it reliable. Certified through the GenAI Architect programme (SocialEagle.AI).',
  ],
}

export const modes: { id: Mode; label: string; hud: string; blurb: string }[] = [
  { id: 'database', label: 'Database', hud: 'LATTICE · ROWS × INDEXES', blurb: 'Indexed rows and partitions' },
  { id: 'software', label: 'Software', hud: 'CALL GRAPH · SERVICES', blurb: 'Services and release branches' },
  { id: 'ai', label: 'AI', hud: 'NETWORK · LAYERS × WEIGHTS', blurb: 'Layers, weights and retrieval' },
]

export const stack = [
  'Python', 'SQL', 'LangChain', 'LangGraph', 'OpenAI API', 'Azure OpenAI', 'RAG', 'FastAPI',
  'n8n', 'PostgreSQL', 'SQL Server', 'pgvector', 'Docker', 'Azure', 'REST APIs', 'CI/CD',
]

export const disciplines = [
  {
    n: '01',
    title: 'Generative AI & agents',
    text: 'LLM applications, tool-calling agents and the orchestration around them.',
    points: ['Prompt engineering and structured outputs', 'RAG pipelines and semantic retrieval', 'Tool-calling and multi-agent workflows', 'Conversational memory'],
    tags: ['LangChain', 'LangGraph', 'OpenAI', 'Azure OpenAI'],
  },
  {
    n: '02',
    title: 'Backend & automation',
    text: 'APIs and workflows that connect AI to real systems.',
    points: ['REST APIs with FastAPI', 'n8n workflows and webhooks', 'Third-party API integration', 'Docker and cloud deployment'],
    tags: ['FastAPI', 'n8n', 'Docker', 'Azure'],
  },
  {
    n: '03',
    title: 'Database engineering',
    text: 'PostgreSQL and SQL Server work, from schema to query tuning.',
    points: ['Stored procedures, functions, triggers, views', 'Indexing and query optimisation', 'Execution plan analysis', 'pgvector and embedding storage'],
    tags: ['PostgreSQL', 'SQL Server', 'pgvector', 'SQL'],
  },
]

export const stats = [
  { value: 4, suffix: '+', label: 'Years in software engineering' },
  { value: 3, suffix: '', label: 'Featured projects' },
  { value: 2, suffix: '', label: 'Databases: PostgreSQL, SQL Server' },
  { value: 1, suffix: '', label: 'GenAI Architect certification' },
]

export type ArchLayer = { title: string; nodes: string[] }
export type PreviewKey = 'support' | 'health' | 'sqlserver'

export type Project = {
  id: string
  index: string
  name: string
  tagline: string
  category: string
  year: string
  role: string
  status: string
  hue: number
  preview: PreviewKey
  problem: string
  solution: string
  architecture: ArchLayer[]
  stack: string[]
  features: { title: string; text: string }[]
  metrics: { value: string; label: string }[]
  github: string | null
  demo: string | null
}

export const projects: Project[] = [
  {
    id: 'support',
    index: '01',
    name: 'Customer Support Automation',
    tagline: 'From webhook to reply, without manual triage.',
    category: 'AI agent · Automation',
    year: '',
    role: 'AI engineer',
    status: 'Workflow project',
    hue: 42,
    preview: 'support',
    problem:
      'Customer enquiries arrive continuously and each one needs an accurate, timely reply, plus a record of who asked what. Handling that by hand is slow and inconsistent.',
    solution:
      'An n8n workflow receives each enquiry through a webhook and passes it to an LLM-powered AI agent that understands the question and drafts a response. The reply is emailed to the customer automatically, and the customer details are saved in PostgreSQL.',
    architecture: [
      { title: 'Intake', nodes: ['Webhook'] },
      { title: 'Understand', nodes: ['n8n workflow', 'AI agent (LLM)'] },
      { title: 'Respond', nodes: ['Generated reply', 'Email'] },
      { title: 'Record', nodes: ['PostgreSQL'] },
    ],
    stack: ['n8n', 'LLM', 'AI agent', 'PostgreSQL', 'Webhooks'],
    features: [
      { title: 'Webhook intake', text: 'Every enquiry enters the workflow the moment it is submitted.' },
      { title: 'LLM understanding', text: 'The agent interprets what the customer is asking before it answers.' },
      { title: 'Automated replies', text: 'Responses are generated and sent to the customer by email without manual steps.' },
      { title: 'Customer records', text: 'Customer details are stored in PostgreSQL so every enquiry is traceable.' },
    ],
    metrics: [],
    github: null,
    demo: null,
  },
  {
    id: 'health',
    index: '02',
    name: 'AI-Powered Health Symptom Checker',
    tagline: 'Conversational symptom analysis, grounded in retrieved context.',
    category: 'AI · RAG',
    year: '',
    role: 'AI engineer',
    status: 'AI project',
    hue: 36,
    preview: 'health',
    problem:
      'People describe symptoms in their own words, and generic answers are neither helpful nor safe. A useful tool has to understand free-text input and ground its answer in relevant health information.',
    solution:
      'A Python tool built with LangChain analyses user symptoms and predicts possible health conditions. A RAG pipeline retrieves relevant context so the LLM gives accurate, context-aware insights, delivered through a conversational interface with multilingual support and smart recommendation logic.',
    architecture: [
      { title: 'Input', nodes: ['Symptom description', 'Multilingual chat'] },
      { title: 'Retrieve', nodes: ['RAG pipeline', 'Relevant health context'] },
      { title: 'Reason', nodes: ['LangChain', 'LLM'] },
      { title: 'Respond', nodes: ['Possible conditions', 'Recommendations'] },
    ],
    stack: ['Python', 'LangChain', 'LLM', 'RAG'],
    features: [
      { title: 'Symptom analysis', text: 'Reads what the user describes and predicts possible health conditions.' },
      { title: 'Retrieval-grounded answers', text: 'A RAG pipeline supplies context so insights are accurate and context-aware.' },
      { title: 'Conversational AI', text: 'Users describe symptoms naturally and continue the conversation.' },
      { title: 'Multilingual and recommendations', text: 'Supports multiple languages and uses recommendation logic to suggest next steps.' },
    ],
    metrics: [],
    github: null,
    demo: null,
  },
  {
    id: 'healthcare',
    index: '03',
    name: 'Healthcare Management System',
    tagline: 'SQL Server automation for healthcare data processing.',
    category: 'Database engineering',
    year: '2021 — 2026',
    role: 'Programmer Analyst',
    status: 'Delivered at XBP Global',
    hue: 48,
    preview: 'sqlserver',
    problem:
      'Healthcare data processing, reporting and migration had to be accurate and repeatable, and client files arrived in formats such as TIFF that needed to become structured output.',
    solution:
      'Designed tables and stored procedures in Microsoft SQL Server to automate the data processing, and wrote SQL queries and reports for performance analysis and operational reporting. Managed data migration between UAT and Production while keeping the data intact, and turned TIFF-based input files into structured TXT outputs to each client specification.',
    architecture: [
      { title: 'Input', nodes: ['TIFF-based client files'] },
      { title: 'Process', nodes: ['Tables', 'Stored procedures'] },
      { title: 'Output', nodes: ['Structured TXT per client spec', 'Operational reports'] },
      { title: 'Migrate', nodes: ['UAT', 'Production'] },
    ],
    stack: ['Microsoft SQL Server', 'T-SQL', 'Stored procedures', 'SQL reporting'],
    features: [
      { title: 'Automated data processing', text: 'Table design and stored procedures take over the repetitive processing steps.' },
      { title: 'Operational reporting', text: 'SQL queries and reports support performance analysis and day-to-day operations.' },
      { title: 'UAT to Production migration', text: 'Data moves between environments with integrity preserved.' },
      { title: 'TIFF to structured TXT', text: 'Input files are processed into structured text outputs to each client specification.' },
    ],
    metrics: [],
    github: null,
    demo: null,
  },
]

export const experience = [
  {
    role: 'Programmer Analyst',
    org: 'XBP Global · Chennai, India',
    period: 'Sep 2021 — Mar 2026',
    text: 'Built AI-powered applications and backend services with Python and LLMs: RAG pipelines, tool-calling agents on LangChain and LangGraph, and FastAPI integrations over PostgreSQL and vector databases. Added evaluation, logging and monitoring for reliable workflows, containerised with Docker and supported cloud deployment.',
    tags: ['Python', 'LLM', 'RAG', 'FastAPI', 'PostgreSQL'],
  },
]

export const education = {
  degree: 'B.E. Electrical and Electronics Engineering',
  school: 'Mount Zion College of Engineering and Technology',
  period: '2016 — 2020',
}
