import type { CaseStudy } from './types';

export const seedCaseStudies: Record<string, CaseStudy> = {
  'e-voting-pemira': {
    role: 'Fullstack & Security Lead',
    timeline: '2026 · 6 WEEKS',
    outcome: 'Atomic 1-student-1-vote with SHA-256 BAST verification',
    star: {
      situation:
        'Campus student association elections (PEMIRA HMIF) previously relied on manual ballot counting and Google Forms, leaving gaps in voter anonymity, duplicate-vote prevention, and post-election auditability.',
      task:
        'Design and ship a tamper-resistant online voting platform that guarantees one-student-one-vote integrity while keeping individual ballot choices cryptographically unlinked from voter identities.',
      action:
        'Engineered a Next.js + Supabase election system separating voter eligibility tokens from anonymous ballot records, wrapped ballot submission inside an atomic PostgreSQL RPC transaction, and built QR-verifiable SHA-256 tally certificates (BAST) backed by end-to-end Playwright election flow tests.',
      result:
        'Delivered a production election workflow deployed at pemirahmif.com where KPR administrators can open/freeze polls, audit turnout in real time, and publish independently verifiable tally certificates.',
      metrics: [
        'Atomic single-vote DB transaction',
        'Decoupled anonymous ballot schema',
        'SHA-256 QR BAST verifier',
        'Playwright E2E verified flows',
      ],
    },
    stack_rationale: [
      { tech: 'Next.js', role: 'Server-rendered voter portal, KPR admin dashboard, and signed API route handlers.' },
      { tech: 'TypeScript', role: 'Strict end-to-end typing across ballot payloads, receipt hashes, and election state.' },
      { tech: 'Supabase', role: 'PostgreSQL transactional RPCs, Row Level Security (RLS), and voter session auth.' },
      { tech: 'Tailwind CSS', role: 'High-contrast light/dark voting chamber UI engineered for mobile student voters.' },
      { tech: 'Playwright', role: 'Automated regression tests validating double-vote rejection and tally generation.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Voter & KPR Client', layer: 'FRONTEND', detail: 'Next.js voting chamber, confirmation modal, digital receipt, and BAST QR verifier.' },
      { id: 'N-02', label: 'Auth & Eligibility Gate', layer: 'SECURITY', detail: 'Verifies NIM identity, active poll window, and unused voting status.' },
      { id: 'N-03', label: 'Atomic Ballot RPC', layer: 'CORE DB', detail: 'Single PostgreSQL transaction marks voter as voted and inserts an unlinked ballot.' },
      { id: 'N-04', label: 'BAST Hash & Audit', layer: 'INTEGRITY', detail: 'Computes SHA-256 digest over final tally counts for public QR certificate verification.' },
    ],
    system_flow: [
      { step: '01', title: 'Identity & Poll Window Check', detail: 'Voter signs in; server checks student eligibility, active election schedule, and has_voted flag.' },
      { step: '02', title: 'Two-Step Ballot Confirmation', detail: 'Candidate selection triggers an explicit confirmation modal to eliminate accidental votes.' },
      { step: '03', title: 'Atomic Separation Commit', detail: 'PostgreSQL RPC atomically flips voter status and stores an anonymous ballot row with zero foreign key back to voter ID.' },
      { step: '04', title: 'Receipt & SHA-256 BAST Audit', detail: 'Voter receives a digital participation receipt while KPR generates a QR-verifiable SHA-256 tally certificate.' },
    ],
  },

  fintel: {
    role: 'Desktop & Systems Engineer',
    timeline: '2026 · 8 WEEKS',
    outcome: 'Zero-float Rust envelope engine + offline Ollama logging',
    star: {
      situation:
        'Most personal finance apps require cloud accounts, leak spending history to third-party servers, or suffer from floating-point rounding drift when splitting monthly income across weekly and monthly envelopes.',
      task:
        'Build a fast, offline-first personal finance desktop application with exact integer accounting, multi-account cash-flow tracking, debt ledgers, and optional local AI assistance.',
      action:
        'Architected a Tauri v2 + Rust backend storing accounts, transactions, transfers, saving goals, and debts in local SQLite, implemented a basis-point (10,000 bp) integer budget allocator in Rust, and connected a React 19 UI to local Ollama (`localhost:11434`) for natural-language expense parsing.',
      result:
        'Shipped a lightweight native desktop binary with zero cloud dependency, deterministic integer envelope budgeting, and instant offline financial insights.',
      metrics: [
        '10,000 basis-point Rust allocator',
        '100% offline SQLite persistence',
        'Local Ollama NLP chat integration',
        'Multi-account + debt + goal sync',
      ],
    },
    stack_rationale: [
      { tech: 'Tauri v2', role: 'Native OS windowing, system tray hints, and low-memory WebView shell.' },
      { tech: 'Rust', role: 'Integer basis-point budgeting math, IPC command handlers, and SQLite query layer.' },
      { tech: 'React 19', role: 'Responsive financial dashboard, keyboard-shortcut transaction modal, and charts.' },
      { tech: 'SQLite', role: 'Single-file local ACID database for accounts, transactions, budgets, and debts.' },
      { tech: 'Ollama', role: 'Local LLM runtime on localhost:11434 for private natural-language expense logging.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'React 19 Workspace', layer: 'UI SHELL', detail: 'Zustand-synced views for Ringkasan, Transaksi, Anggaran, Akun, Utang, and Asisten AI.' },
      { id: 'N-02', label: 'Tauri IPC Bridge', layer: 'TRANSPORT', detail: 'Typed invoke() commands and tray-hint event listeners bridging JS and Rust.' },
      { id: 'N-03', label: 'Rust Finance Core', layer: 'ENGINE', detail: 'Basis-point envelope calculator, account balance ledger, and deterministic rule advisor.' },
      { id: 'N-04', label: 'SQLite + Local Ollama', layer: 'LOCAL DATA', detail: 'On-disk SQLite storage paired with optional localhost:11434 LLM inference.' },
    ],
    system_flow: [
      { step: '01', title: 'Expense Input or AI Prompt', detail: 'User logs a transaction via keyboard shortcut (N / Ctrl+K) or types a natural sentence in Asisten AI.' },
      { step: '02', title: 'Typed Rust IPC Dispatch', detail: 'Frontend invokes a Rust command that validates amount, account ownership, and category rules.' },
      { step: '03', title: 'Transactional SQLite Write', detail: 'Rust updates account balances, linked saving goals, and period spend counters atomically.' },
      { step: '04', title: 'Envelope & Insight Refresh', detail: 'Basis-point budget overview recalculates remaining weekly/monthly caps and surfaces overrun warnings.' },
    ],
  },

  'motorent-cloud': {
    role: 'Cloud & Backend Architect',
    timeline: '2026 · 4 WEEKS',
    outcome: 'Multi-node Round-Robin rental platform with live telemetry',
    star: {
      situation:
        'Distributed cloud coursework required demonstrating a real decoupled application capable of running across multiple stateless/clustered backend instances behind a load balancer without race conditions during vehicle booking.',
      task:
        'Build a full vehicle rental platform (public catalog + admin operations + diagnostics) engineered specifically to observe and verify Round-Robin traffic distribution across backend nodes.',
      action:
        'Built a FastAPI backend protected by thread-safe `RLock` synchronization for atomic booking and return transitions, exposed `X-Instance-Id` headers and `/api/info` telemetry, containerized services with Docker + Nginx / AWS ALB routing, and built a React + TypeScript portal featuring a live multi-request node distribution tester.',
      result:
        'Produced a verifiable multi-node architecture where admins can inspect per-endpoint latency, active serving node IDs, and 5x Round-Robin distribution directly from the Status Sistem dashboard.',
      metrics: [
        'RLock atomic booking lifecycle',
        'Live X-Instance-Id node telemetry',
        '5x Round-Robin distribution tester',
        'Docker + Nginx / AWS ALB ready',
      ],
    },
    stack_rationale: [
      { tech: 'FastAPI', role: 'High-throughput REST API with Pydantic schema validation and OpenAPI docs.' },
      { tech: 'Python', role: 'Thread-safe RLock state locking, booking cost math, and instance health metrics.' },
      { tech: 'React', role: 'Decoupled customer catalog, fleet CRUD panel, and real-time diagnostics UI.' },
      { tech: 'TypeScript', role: 'Type-safe API contracts across vehicles, customers, rentals, and node pings.' },
      { tech: 'Docker', role: 'Reproducible multi-replica container packaging for backend and frontend nodes.' },
      { tech: 'Nginx', role: 'Reverse proxy and Round-Robin load balancer routing /api requests across replicas.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'React Public & Admin UI', layer: 'CLIENT', detail: 'Fleet catalog, customer booking portal, admin CRUD, and Status Sistem monitor.' },
      { id: 'N-02', label: 'Nginx / AWS ALB', layer: 'LOAD BALANCER', detail: 'Distributes incoming /api traffic across backend replicas via Round-Robin.' },
      { id: 'N-03', label: 'FastAPI Node Pool', layer: 'COMPUTE', detail: 'Stateless-interface workers injecting X-Instance-Id and enforcing RLock safety.' },
      { id: 'N-04', label: 'Locked Rental Store', layer: 'STATE', detail: 'Atomic vehicle availability, customer profiles, and active rental lifecycle ledger.' },
    ],
    system_flow: [
      { step: '01', title: 'Load-Balanced API Request', detail: 'Frontend calls /api endpoints; Nginx or AWS ALB forwards each request to the next healthy node.' },
      { step: '02', title: 'RLock Critical Section', detail: 'Booking or return mutation acquires a reentrant lock so two concurrent renters cannot double-book one unit.' },
      { step: '03', title: 'Telemetry Header Injection', detail: 'FastAPI middleware stamps response latency and active hostname into X-Instance-Id headers.' },
      { step: '04', title: 'Live Diagnostics Verification', detail: 'Admin Status Sistem runs 5x sequential probes and plots node hits, HTTP status, and average latency.' },
    ],
  },

  'mini-ctf-generatics': {
    role: 'Fullstack Event Engineer',
    timeline: '2026 · 3 WEEKS',
    outcome: 'Live 10-level survival CTF arena with realtime scoreboard',
    star: {
      situation:
        'HMIF Generatics needed an engaging live cybersecurity competition format where dozens of student participants compete simultaneously on a big projector screen without manual flag checking.',
      task:
        'Create a real-time survival Capture-the-Flag web arena supporting sequential 10-level one-shot challenges, instant scoreboard synchronization, match archives, and passcode-protected event operations.',
      action:
        'Developed a Next.js + Supabase Realtime application with avatar-based participant onboarding, server-validated one-shot flag submissions, a dedicated projector tracker view, and a passcode-gated `/admin/manage` console for live operations, questions, participants, and match archives.',
      result:
        'Delivered a zero-friction live event arena that synchronizes every participant submission to the hall scoreboard in real time and preserves completed events in a permanent Hall of Fame archive.',
      metrics: [
        '10-level sequential survival rules',
        'Supabase Realtime scoreboard sync',
        'Passcode-gated admin operations',
        'Persistent match history archives',
      ],
    },
    stack_rationale: [
      { tech: 'Next.js', role: 'App Router pages for lobby, arena, history archive, and protected admin operations.' },
      { tech: 'TypeScript', role: 'Shared contracts for event phases, challenge states, and participant scores.' },
      { tech: 'Supabase', role: 'PostgreSQL persistence plus Realtime broadcasts for live projector updates.' },
      { tech: 'Tailwind CSS', role: 'High-visibility arcade/tactical arena styling legible from a venue projector.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Participant Arena UI', layer: 'CLIENT', detail: 'Nickname + avatar lobby, rules modal, and sequential one-shot challenge terminal.' },
      { id: 'N-02', label: 'Admin Operations Gate', layer: 'CONTROL', detail: 'Passcode-protected console controlling active event state, questions, and freezes.' },
      { id: 'N-03', label: 'Flag Verification API', layer: 'LOGIC', detail: 'Server-side validation enforcing single-attempt survival progression and scoring.' },
      { id: 'N-04', label: 'Supabase Realtime DB', layer: 'DATA & SYNC', detail: 'Streams instant rank deltas to participant HUDs and the venue projector tracker.' },
    ],
    system_flow: [
      { step: '01', title: 'Operator Lobby Entry', detail: 'Participant selects a nickname and avatar to register an active session for the live match.' },
      { step: '02', title: 'Event Start & Level Unlock', detail: 'Event admin opens the round via /admin/manage, pushing level 1 to all connected arenas.' },
      { step: '03', title: 'One-Shot Flag Evaluation', detail: 'Flag submission is verified server-side, updating survival status, score, and next-level access.' },
      { step: '04', title: 'Realtime Broadcast & Archive', detail: 'Supabase Realtime updates the projector leaderboard instantly and snapshots final results to /history.' },
    ],
  },

  'get-ur-ats': {
    role: 'Frontend & Product Engineer',
    timeline: '2026 · 3 WEEKS',
    outcome: 'Live ATS resume builder & keyword gap checker on Vercel',
    star: {
      situation:
        'Many university students and fresh graduates get rejected before human review because visually decorative resumes break Applicant Tracking System (ATS) parsers or omit critical job-description keywords.',
      task:
        'Build an accessible, browser-based ATS resume builder and analyzer that validates structure, highlights missing role keywords, and exports clean parser-friendly layouts.',
      action:
        'Created a Next.js + React workspace with live structured resume sections, deterministic ATS formatting lint checks, keyword matching against target role descriptions, and instant print-ready PDF output deployed on Vercel.',
      result:
        'Launched a publicly accessible tool (`get-ur-ats.vercel.app`) enabling applicants to audit and fix ATS compliance issues in minutes without paywalls.',
      metrics: [
        'Live deployment on Vercel',
        'Real-time ATS formatting checks',
        'Role keyword coverage scorer',
        'Parser-safe single-column export',
      ],
    },
    stack_rationale: [
      { tech: 'Next.js', role: 'Fast edge-delivered web app shell with clean client routing and metadata.' },
      { tech: 'React', role: 'Instant live preview synchronization between structured form inputs and ATS score.' },
      { tech: 'Tailwind CSS', role: 'Strict print-safe typography and clean editorial workspace controls.' },
      { tech: 'Vercel', role: 'Zero-downtime global CDN hosting with automated Git preview builds.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Structured Resume Editor', layer: 'INPUT', detail: 'Guided sections for experience, education, projects, and skills with live validation.' },
      { id: 'N-02', label: 'ATS Lint & Keyword Engine', layer: 'ANALYSIS', detail: 'Tokenizes resume text against target role keywords and flags risky formatting.' },
      { id: 'N-03', label: 'Live Document Renderer', layer: 'PREVIEW', detail: 'Renders deterministic, machine-readable single-column typography in real time.' },
      { id: 'N-04', label: 'Print / PDF Export', layer: 'OUTPUT', detail: 'Outputs clean text-selectable PDF optimized for enterprise ATS parsers.' },
    ],
    system_flow: [
      { step: '01', title: 'Input Resume & Target Role', detail: 'Applicant fills structured profile blocks or pastes target job description requirements.' },
      { step: '02', title: 'Deterministic Parser Audit', detail: 'Analyzer checks section headings, bullet structure, date consistency, and keyword overlap.' },
      { step: '03', title: 'Actionable Gap Feedback', detail: 'Missing high-signal terms and structural warnings appear beside the relevant section.' },
      { step: '04', title: 'ATS-Safe PDF Generation', detail: 'User exports a clean, text-selectable document verified for automated screening.' },
    ],
  },

  perintis: {
    role: 'Backend & Applied AI Engineer',
    timeline: '2026 · 5 WEEKS',
    outcome: 'Production FastAPI + Gemini UMKM advisor with proxy-safe rate limits',
    star: {
      situation:
        'Indonesian small businesses (UMKM) often lack affordable advisors to structure pricing, marketing plans, and operational checklists, while naive public AI endpoints quickly suffer abuse and runaway API bills.',
      task:
        'Ship a production-hardened AI business assistant powered by Gemini with strict per-client rate limiting that works accurately behind Cloud Run reverse proxies.',
      action:
        'Engineered a FastAPI backend using dependency-injected (`Depends`) rate limiters instead of Starlette middleware (preventing FastAPI >= 0.115 silent bypasses), extracted true client IPs from `X-Forwarded-For`, crafted structured Gemini prompts for UMKM contexts, and connected a Next.js frontend hosted live.',
      result:
        'Deployed a resilient public AI assistant (`perintis-umkm.web.app`) that delivers tailored Indonesian business guidance while protecting Gemini API quotas against burst abuse.',
      metrics: [
        'FastAPI Depends() rate limiter',
        'X-Forwarded-For proxy IP extraction',
        'Structured Gemini UMKM prompts',
        'Live deployment on Firebase / Cloud Run',
      ],
    },
    stack_rationale: [
      { tech: 'FastAPI', role: 'Async Python API layer with Dependency Injection for reliable per-route rate limiting.' },
      { tech: 'Python', role: 'Prompt orchestration, response sanitization, and sliding-window quota tracking.' },
      { tech: 'Next.js', role: 'Clean conversational web interface optimized for mobile UMKM owners.' },
      { tech: 'Gemini AI', role: 'LLM reasoning engine generating structured Indonesian business and marketing advice.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Next.js UMKM Client', layer: 'FRONTEND', detail: 'Guided business prompt templates and structured advisory response viewer.' },
      { id: 'N-02', label: 'Cloud Run Load Balancer', layer: 'EDGE PROXY', detail: 'Terminates TLS and forwards true client IP chain via X-Forwarded-For.' },
      { id: 'N-03', label: 'FastAPI Depends Limiter', layer: 'GUARDRAIL', detail: 'Extracts real client IP and enforces per-endpoint request quotas before AI calls.' },
      { id: 'N-04', label: 'Gemini Advisory Pipeline', layer: 'AI ENGINE', detail: 'Injects Indonesian UMKM domain instructions and returns grounded recommendations.' },
    ],
    system_flow: [
      { step: '01', title: 'Business Query Submission', detail: 'UMKM owner submits a product, pricing, or marketing question through the web UI.' },
      { step: '02', title: 'Proxy-Aware IP & Quota Check', detail: 'FastAPI Depends limiter parses the leading X-Forwarded-For IP and verifies request budget.' },
      { step: '03', title: 'Domain-Grounded Gemini Call', detail: 'Backend wraps the query with Indonesian UMKM operational constraints and calls Gemini.' },
      { step: '04', title: 'Structured Action Plan Output', detail: 'Sanitized, actionable advice streams back to the client with quota headers intact.' },
    ],
  },

  'toko-jadi-pos': {
    role: 'Fullstack Developer',
    timeline: '2026 · 6 WEEKS',
    outcome: 'End-to-end retail POS, kasbon ledger, and profit-loss accounting',
    star: {
      situation:
        'Local retail shops typically juggle paper notebooks for cashier sales, supplier consignments (titipan barang), and customer credit (kasbon), making daily stock reconciliation and true profit calculation error-prone.',
      task:
        'Build an integrated point-of-sale and retail accounting web system tailored to real Indonesian warung/shop workflows including kasbon and consignment goods.',
      action:
        'Developed a Laravel + Vue + MySQL application unifying barcode/SKU cashier checkout, atomic inventory deduction, customer kasbon installment ledgers, consignment settlement tracking, best-seller analytics, and automated profit-loss statements.',
      result:
        'Replaced fragmented manual bookkeeping with a single operational dashboard covering 13 end-to-end retail modules from cashier checkout to net profit-loss reporting.',
      metrics: [
        '13 integrated retail & accounting views',
        'Atomic cashier + stock deduction',
        'Dedicated kasbon & consignment ledgers',
        'Automated sales & profit-loss reports',
      ],
    },
    stack_rationale: [
      { tech: 'Laravel', role: 'MVC backend, Eloquent transactional checkout, auth middleware, and report queries.' },
      { tech: 'Vue', role: 'Reactive cashier cart calculations, instant SKU search, and dynamic payment splits.' },
      { tech: 'Tailwind CSS', role: 'Clean operational tables and high-speed cashier keyboard/touch controls.' },
      { tech: 'MySQL', role: 'Relational ACID ledger linking products, stock movements, kasbon, and sales.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Vue Cashier & Admin UI', layer: 'FRONTEND', detail: 'Fast POS checkout cart, product master, stock monitor, and financial reports.' },
      { id: 'N-02', label: 'Laravel Domain Controllers', layer: 'BACKEND', detail: 'Validates pricing, payment types (cash/kasbon), and role-scoped operations.' },
      { id: 'N-03', label: 'Stock & Kasbon Ledger', layer: 'SERVICE', detail: 'Transactional service updating inventory, customer debt balances, and consignments.' },
      { id: 'N-04', label: 'MySQL Accounting DB', layer: 'STORAGE', detail: 'Normalized tables powering daily sales history, top products, and profit-loss summaries.' },
    ],
    system_flow: [
      { step: '01', title: 'Cashier Basket Assembly', detail: 'Operator scans or searches items in the Vue cashier view; totals and change compute live.' },
      { step: '02', title: 'Payment or Kasbon Selection', detail: 'Checkout records either immediate settlement or links unpaid balance to a customer kasbon ledger.' },
      { step: '03', title: 'Transactional Inventory Sync', detail: 'Laravel commits invoice lines, decrements stock, and updates consignment payables in one transaction.' },
      { step: '04', title: 'Profit-Loss Aggregation', detail: 'Accounting queries roll up revenue, COGS, kasbon receivables, and net margin into live reports.' },
    ],
  },

  'hmif-erp': {
    role: 'Fullstack & Systems Lead',
    timeline: '2026 · 6 WEEKS',
    outcome: 'Unified RBAC internal ERP for 60+ Informatics student association members',
    star: {
      situation:
        'Student association (HMIF) divisions managed member records, treasury cash flows, equipment loans, and event schedules across disconnected spreadsheets, causing approval bottlenecks and lost inventory history.',
      task:
        'Unify core student organization operations into one role-based internal ERP where each division sees and modifies only what its mandate permits.',
      action:
        'Built a Laravel 11 + MySQL platform with Spatie Role-Based Access Control (RBAC), creating integrated modules for executive analytics, member directory, organizational hierarchy, finance ledger, inventory borrowing lifecycle, and event coordination.',
      result:
        'Consolidated six core association workflows into one auditable web platform with strict division-level permissions and visual operational dashboards.',
      metrics: [
        'Spatie RBAC division permissions',
        '6 unified organizational modules',
        'Auditable finance & inventory ledger',
        'Executive visual analytics dashboard',
      ],
    },
    stack_rationale: [
      { tech: 'Laravel 11', role: 'Core application framework handling routing, policy guards, and Eloquent models.' },
      { tech: 'Blade', role: 'Server-rendered component templates delivering fast page loads with minimal JS.' },
      { tech: 'Tailwind CSS', role: 'Consistent internal dashboard tables, status pills, and division navigation.' },
      { tech: 'MySQL', role: 'Relational database tying members, divisions, treasury entries, and loan logs.' },
      { tech: 'Spatie', role: 'Granular role and permission matrix isolating treasury, logistics, and admin actions.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Division Portal (Blade)', layer: 'FRONTEND', detail: 'Role-tailored dashboards for executive board, treasury, logistics, and event staff.' },
      { id: 'N-02', label: 'Spatie RBAC Gate', layer: 'AUTHZ', detail: 'Enforces module-level read/write permissions per organizational role.' },
      { id: 'N-03', label: 'ERP Domain Modules', layer: 'CORE LOGIC', detail: 'Member directory, finance ledger, inventory loan workflow, and event registry.' },
      { id: 'N-04', label: 'MySQL Central Registry', layer: 'STORAGE', detail: 'Single source of truth with timestamps and audit trail across divisions.' },
    ],
    system_flow: [
      { step: '01', title: 'Role-Authenticated Login', detail: 'Member logs in and receives navigation and write scopes bound to their Spatie role.' },
      { step: '02', title: 'Operational Action Dispatch', detail: 'Staff records a treasury entry, equipment loan, or event update with server validation.' },
      { step: '03', title: 'Relational Audit Commit', detail: 'Laravel persists the record linked to the acting member ID and division metadata.' },
      { step: '04', title: 'Cross-Division Visualization', detail: 'Dashboard aggregates treasury balances, active loans, and upcoming events automatically.' },
    ],
  },

  purepress: {
    role: 'Desktop & Go Engineer',
    timeline: '2026 · 3 WEEKS',
    outcome: 'Offline concurrent Go batch compressor with zero cloud upload',
    star: {
      situation:
        'Compressing sensitive academic documents, ID scans, or batch photo assets usually forces users onto ad-heavy online compressors that upload private files to unknown third-party servers.',
      task:
        'Build a native, offline desktop utility capable of batch-compressing both images and PDFs rapidly using local CPU cores while preserving strict file privacy.',
      action:
        'Engineered a Go + Wails v2 desktop app running a bounded goroutine worker pool over local image encoders and Ghostscript PDF pipelines, streaming per-file progress and byte-savings telemetry to a clean React dashboard.',
      result:
        'Delivered a lightweight local-only batch compressor that cuts PDF and image footprints in seconds without a single byte leaving the user’s machine.',
      metrics: [
        '100% local — zero file uploads',
        'Concurrent Go goroutine worker pool',
        'Dual Image + Ghostscript PDF engine',
        'Real-time batch savings telemetry',
      ],
    },
    stack_rationale: [
      { tech: 'Go', role: 'Concurrent worker-pool execution, filesystem I/O, and native image compression.' },
      { tech: 'Wails v2', role: 'Direct Go-to-React IPC bindings and small native desktop executable packaging.' },
      { tech: 'React', role: 'Drag-and-drop batch queue, quality preset selector, and live progress feedback.' },
      { tech: 'Ghostscript', role: 'Deterministic local PDF optimization engine supporting screen/ebook/prepress profiles.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'React Batch Queue UI', layer: 'FRONTEND', detail: 'File picker, compression preset controls, and per-item byte-reduction readout.' },
      { id: 'N-02', label: 'Wails v2 IPC Bridge', layer: 'BINDING', detail: 'Streams Go worker progress events directly into React state without HTTP overhead.' },
      { id: 'N-03', label: 'Go Worker Pool', layer: 'CONCURRENCY', detail: 'Dispatches bounded goroutines across CPU cores for parallel batch compression.' },
      { id: 'N-04', label: 'Image + Ghostscript Core', layer: 'LOCAL ENGINE', detail: 'Encodes images natively in Go and invokes local Ghostscript for PDF streams.' },
    ],
    system_flow: [
      { step: '01', title: 'Batch File Selection', detail: 'User drops a mixed folder of images and PDFs and picks a target compression preset.' },
      { step: '02', title: 'Concurrent Job Scheduling', detail: 'Go spins up a bounded worker pool so large batches maximize throughput without freezing the OS.' },
      { step: '03', title: 'Local Media Optimization', detail: 'Each worker routes images to Go encoders and PDFs to sandboxed Ghostscript commands.' },
      { step: '04', title: 'Live Savings Report', detail: 'Wails emits per-file completion events showing before/after sizes and total bytes saved.' },
    ],
  },

  vaultkey: {
    role: 'Security & Rust Engineer',
    timeline: '2026 · 4 WEEKS',
    outcome: 'Zero-knowledge AES-256-GCM + Argon2id offline password vault',
    star: {
      situation:
        'Cloud password managers introduce recurring subscription lock-in and centralized breach targets, while plain spreadsheets or browser autofill leave credentials exposed on disk.',
      task:
        'Create a local-only, zero-knowledge password vault where every credential is encrypted at rest using modern authenticated cryptography derived solely from a master passphrase.',
      action:
        'Built a Tauri + Rust desktop vault implementing Argon2id key derivation with unique per-vault salts, AES-256-GCM authenticated encryption with fresh nonces per record, encrypted SQLite persistence, and a React UI featuring a cryptographically secure password generator.',
      result:
        'Shipped a self-contained offline credential vault with zero network telemetry, tamper-evident ciphertext storage, and instant local search/copy workflows.',
      metrics: [
        'AES-256-GCM authenticated encryption',
        'Argon2id memory-hard key derivation',
        'Zero network / zero cloud sync',
        'CSPRNG password generator built in',
      ],
    },
    stack_rationale: [
      { tech: 'Tauri', role: 'Hardened local desktop shell with explicit Rust IPC boundary and zero external network calls.' },
      { tech: 'Rust', role: 'Memory-safe Argon2id KDF, AES-256-GCM cipher operations, and key zeroization.' },
      { tech: 'React', role: 'Vault setup flow, fast filtered entry list, add-entry form, and entropy generator.' },
      { tech: 'SQLite', role: 'Local encrypted-blob storage keeping ciphertext and metadata durable on disk.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'React Vault Interface', layer: 'UI SHELL', detail: 'Master unlock screen, entry browser, credential editor, and CSPRNG generator.' },
      { id: 'N-02', label: 'Argon2id Key Derivation', layer: 'KDF', detail: 'Derives a 256-bit vault key in memory from master password + stored salt.' },
      { id: 'N-03', label: 'AES-256-GCM Engine', layer: 'CRYPTO', detail: 'Encrypts and authenticates each credential entry with a unique random nonce.' },
      { id: 'N-04', label: 'Local SQLite Vault', layer: 'STORAGE', detail: 'Stores only ciphertext, nonces, and vault salt — plaintext never touches disk.' },
    ],
    system_flow: [
      { step: '01', title: 'Master Key Unlock', detail: 'User enters master passphrase; Rust runs Argon2id to derive the transient in-memory encryption key.' },
      { step: '02', title: 'Authenticated Decryption', detail: 'Encrypted SQLite records are verified and decrypted via AES-256-GCM only while the vault is unlocked.' },
      { step: '03', title: 'CSPRNG Entry Creation', detail: 'New credentials optionally generate high-entropy passwords and seal with a fresh random nonce.' },
      { step: '04', title: 'Zero-Cloud Lock & Clear', detail: 'Locking the vault drops the derived key from memory while disk storage remains ciphertext-only.' },
    ],
  },

  'visco-compro': {
    role: 'Project Officer of Tech & Product Craft',
    timeline: '2026 · 4 WEEKS',
    outcome: 'Live Astro 6 + Three.js community portal & Turnstile Worker registration',
    star: {
      situation:
        'VISCO (Vibecoding Informatics) at Telkom University Purwokerto needed a high-craft public home to explain its 4 learning paths (UI/UX, Web Dev, Mobile Dev, Applied AI), showcase officers, and handle student open recruitment without exposing raw Google Forms or database infrastructure.',
      task:
        'Architect and ship a fast static-first community portal with interactive 3D path exploration, schema-validated content, dual-mode officer/member registration, and self-service application status tracking.',
      action:
        'Built an Astro 6 + Tailwind CSS 4 static site deployed on Cloudflare Workers Static Assets with a Three.js 4-Path solar orbit visualizer, GSAP ScrollTrigger learning chapters, a Cloudflare Worker registration gateway (`POST /api/daftar`) protected by Cloudflare Turnstile that uploads files to Google Drive and appends rows to Google Sheets, plus an Orbit Tracker `/status` lookup.',
      result:
        'Launched live at `viscotup.my.id` with strict CSP headers, zero-cookie privacy, sub-55 KB client JS budget, automated Vitest/Knip/Astro release gates, and end-to-end recruitment intake directly feeding VISCO Information System.',
      metrics: [
        'Live at viscotup.my.id on Cloudflare',
        '3D Three.js 4-Path orbit explorer',
        'Worker + Turnstile + Drive/Sheets gateway',
        'Self-service /status reference tracker',
      ],
    },
    stack_rationale: [
      { tech: 'Astro 6', role: 'Static-first content layer with Zod schema validation for paths, team, and FAQ collections.' },
      { tech: 'Tailwind CSS 4', role: 'Design-token-driven Tactile Campus Builder UI tuned for 390px mobile and desktop.' },
      { tech: 'Three.js', role: 'Interactive 3D solar-system orbit visualizing VISCO’s four technical specialization paths.' },
      { tech: 'GSAP', role: 'Pinned desktop learning chapters and selective entrance motion gated by reduced-motion.' },
      { tech: 'Cloudflare Workers', role: 'Edge Static Assets hosting plus Turnstile-verified `/api/daftar` and `/status` endpoints.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'Astro 6 Static Portal', layer: 'FRONTEND', detail: 'Home, Three.js Path Orbit, /path/* syllabi, /pengurus directory, /daftar, and /status.' },
      { id: 'N-02', label: 'Cloudflare Worker Edge', layer: 'GATEWAY', detail: 'Validates Turnstile tokens, NIM/email format, file size limits, and duplicate checks.' },
      { id: 'N-03', label: 'Google Drive & Sheets', layer: 'INTAKE STORE', detail: 'Stores uploaded KTM/CV artifacts in private Drive folders and appends Pending rows.' },
      { id: 'N-04', label: 'Orbit Status Tracker', layer: 'FEEDBACK', detail: 'Allows applicants to check live selection progress via reference code and TUP email.' },
    ],
    system_flow: [
      { step: '01', title: 'Path & Division Discovery', detail: 'Prospective students explore the 3D 4-Path orbit, read 3-layer curricula, and browse /pengurus.' },
      { step: '02', title: 'Turnstile-Gated Submission', detail: 'Applicant submits TUP email, NIM, KTM photo, follow proof, and CV PDF on /daftar.' },
      { step: '03', title: 'Edge Validation & Storage', detail: 'Cloudflare Worker verifies Turnstile, checks duplicates, uploads files to Drive, and writes to Sheets.' },
      { step: '04', title: 'Reference Code Tracking', detail: 'Applicant receives a VSC-* reference code to track live recruitment status on /status.' },
    ],
  },

  'visco-informationsys': {
    role: 'Lead Fullstack & Edge Architect',
    timeline: '2026 · 5 WEEKS',
    outcome: 'Production Cloudflare D1 + Hono recruitment panel with atomic email & Sheets write-back',
    star: {
      situation:
        'Managing officer and member recruitment across spreadsheets, manual interview scheduling, disconnected scoring sheets, and ad-hoc Gmail blasts caused scheduling clashes, inconsistent rubrics, and high risk of duplicate or missed applicant emails.',
      task:
        'Build a secure, multi-user internal information system on the Cloudflare edge that unifies Google Sheets intake sync, document screening, parallel interview auto-scheduling, collaborative rubric scoring, Gmail API announcements, and safe status write-back.',
      action:
        'Engineered a Cloudflare Workers + Hono + D1 (SQLite) + Drizzle ORM backend paired with a React 19 + Tailwind CSS 4 panel featuring whitelist Google OAuth + HMAC-SHA256 sessions, 4-second smart `data_version` polling, optimistic concurrency checks (`HTTP 409`) on interview slots, normalized 3-vs-4 criteria scoring leaderboards, atomic row-claimed Gmail API campaigns preventing double-blasts, and preview-confirmed Google Sheets status write-back.',
      result:
        'Deployed live in production at `si.viscotup.my.id`, running VISCO’s active recruitment batch end-to-end with zero scheduling collisions, full RBAC isolation between Admins and Interviewers, and auditable email/sheet synchronization.',
      metrics: [
        'Live at si.viscotup.my.id (Cloudflare D1)',
        'Optimistic concurrency interview scheduler',
        'Atomic claimed_at Gmail API email blasts',
        'Bidirectional Google Sheets sync & write-back',
      ],
    },
    stack_rationale: [
      { tech: 'Cloudflare Workers', role: 'Serverless edge runtime serving both the Hono REST API and SPA assets at low latency.' },
      { tech: 'Hono', role: 'Typed edge router powering auth, batch isolation, Sheets sync, scheduler, scoring, and email APIs.' },
      { tech: 'Cloudflare D1', role: 'Edge SQLite database storing batches, applicants, slots, rubric scores, and email queues.' },
      { tech: 'Drizzle ORM', role: 'Type-safe SQL schema definitions, versioned migrations, and atomic conditional updates.' },
      { tech: 'React 19', role: 'Multi-module selection workspace with 4s smart polling that pauses automatically on dirty forms.' },
      { tech: 'TypeScript', role: 'Strict end-to-end type contracts shared between Worker handlers, Zod schemas, and client UI.' },
    ],
    architecture_nodes: [
      { id: 'N-01', label: 'React 19 Selection Panel', layer: 'CLIENT', detail: 'Data & Berkas, Jadwal Interview, Penilaian & Peringkat, Kirim Email, and Batch & Tim.' },
      { id: 'N-02', label: 'Hono Edge API & RBAC', layer: 'WORKER', detail: 'Google OAuth whitelist, HMAC-SHA256 sessions, Admin/Interviewer guards, and Zod validation.' },
      { id: 'N-03', label: 'Cloudflare D1 + Drizzle', layer: 'STORAGE', detail: 'Batch-scoped SQLite state with data_version polling, optimistic locks, and atomic email claims.' },
      { id: 'N-04', label: 'Sheets & Gmail Gateways', layer: 'INTEGRATIONS', detail: 'Google Sheets v4 bidirectional sync/write-back and Gmail API templated email delivery.' },
    ],
    system_flow: [
      { step: '01', title: 'Sheets Sync & Screening', detail: 'Admin pulls applicants from visco-compro Google Sheets (or CSV/XLSX) and screens documents.' },
      { step: '02', title: 'Parallel Auto-Scheduling', detail: 'Passed candidates are auto-assigned into conflict-free online interview slots with optimistic locking.' },
      { step: '03', title: 'Collaborative Rubric Scoring', detail: 'Interviewers score candidates on normalized 0–100 rubrics (4 technical vs 3 operational criteria).' },
      { step: '04', title: 'Atomic Email & Write-Back', detail: 'Gmail API dispatches templated notices via atomic row claims, then verified statuses write back to Sheets.' },
    ],
  },
};
