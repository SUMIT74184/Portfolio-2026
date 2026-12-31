// All portfolio content lives here. Edit this file to update the site.

const rawCalUrl = process.env.NEXT_PUBLIC_CAL_URL ?? ''
const calIsSet = rawCalUrl.startsWith('http') && !/your-(username|handle)/.test(rawCalUrl)

/** Booking page, or null when it has not been configured. */
export const calUrl: string | null = calIsSet ? rawCalUrl : null

export const links = {
  github: 'https://github.com/SUMIT74184',
  linkedin: 'https://www.linkedin.com/in/sumit-rai-learner',
  huggingface: 'https://huggingface.co/Timios74',
}

/** The door in front of the home page. Change the code and its hint together. */
export const vault = {
  code: '74184',
  text: 'My portfolio is behind this door. Turn the dial or type the code to open it.',
  hint: 'The code is the number in my GitHub name, SUMIT74184.',
}

/** A service on the event bus. `store` is the database it owns. */
export type Service = { id: string; name: string; note: string; store?: string }

/** One Kafka topic: who publishes it, who listens, and what happens. */
export type BusEvent = {
  topic: string
  from: string
  to: string[]
  story: string
  /** Set when a person's request through the gateway is what starts it. */
  request?: boolean
}

export type EventSystem = {
  entry: { name: string; note: string }[]
  services: Service[]
  events: BusEvent[]
}

export type Step = { name: string; note: string }

export type Flow = {
  steps: Step[]
  /** A return path between two steps, by index. */
  loop?: { from: number; to: number; label: string }
}

/** A product with several modules, drawn in layers from the way in to the storage. */
export type Platform = { entry: Step[]; api: Step; modules: Step[]; base: Step[]; routes: Route[] }

/** One request a platform handles, by box name: where it comes in, what does the work, and what it touches. */
export type Route = { label: string; via: string; module: string; stores: string[] }

/** A test from the project that visitors can run in the browser. */
export type Trial = { title: string; text: string; note: string; requests: number; units: number; workers: number }

export type Project = {
  id: string
  name: string
  kind: string
  status?: string
  /** One line under the name, for projects with a full sheet. */
  summary?: string
  description: string
  points?: string[]
  trial?: Trial
  stack: string[]
  links: { label: string; href: string }[]
} & (
  | { system: EventSystem; flow?: never; platform?: never }
  | { flow: Flow; system?: never; platform?: never }
  | { platform: Platform; system?: never; flow?: never }
)

// Every box and arrow below was traced from the project's source code.
// If a service or topic changes, change it here too.
export const projects: Project[] = [
  {
    id: 'inventendo',
    name: 'Inventendo',
    kind: 'Inventory and supply chain platform',
    description:
      'Stock, orders, warehouses and purchasing for businesses with several branches. Eight Spring Boot services each own a database and tell each other what changed through Kafka.',
    points: [
      'In the concurrency test, 50 requests try to reserve 20 units at the same moment. Exactly 20 succeed.',
      'A message that keeps failing is retried, then moved to a dead-letter topic instead of blocking the queue.',
      'Rule-based agents suggest reorders and transfers and flag unusual stock changes. People approve them.',
    ],
    // The same numbers as StockCorrectnessTest in the Inventory service.
    trial: {
      title: 'Run the stock test yourself',
      text: 'Each request checks the stock, then reserves one unit. The lock makes them take turns. Take it away and see what happens.',
      note: 'This is the logic of my Java test, running live in your browser and slowed down to watch.',
      requests: 50,
      units: 20,
      workers: 16,
    },
    stack: ['Java', 'Spring Boot', 'Spring Cloud Gateway', 'Kafka', 'PostgreSQL', 'Redis', 'React', 'Docker', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://cloudspan-inventory.lovable.app/' },
      { label: 'Code', href: 'https://github.com/SUMIT74184/Inventendo' },
    ],
    system: {
      entry: [
        { name: 'React app', note: 'served by nginx' },
        { name: 'API gateway', note: 'checks token, tenant and plan quota' },
      ],
      services: [
        { id: 'auth', name: 'Auth', note: 'sign-in, roles', store: 'auth_db' },
        { id: 'tenant', name: 'Tenant', note: 'branches, plans', store: 'tenant_db' },
        { id: 'order', name: 'Order', note: 'order lifecycle', store: 'order_db' },
        { id: 'inventory', name: 'Inventory', note: 'stock, purchasing', store: 'inventory_db' },
        { id: 'warehouse', name: 'Warehouse', note: 'zones, capacity', store: 'warehousedb' },
        { id: 'movement', name: 'Movement', note: 'in, out, transfer', store: 'movement_db' },
        { id: 'billing', name: 'Billing', note: 'payments, invoices', store: 'billing_db' },
        { id: 'alert', name: 'Alert', note: 'rules, agents', store: 'alert_db' },
      ],
      events: [
        {
          topic: 'order-created',
          from: 'order',
          request: true,
          to: ['warehouse', 'billing', 'alert'],
          story:
            'Order first reserves every line with Inventory over HTTP, all or nothing. Then it announces the order, and an agent inside Order picks a warehouse for it.',
        },
        {
          topic: 'inventory-reserved',
          from: 'inventory',
          to: ['order', 'warehouse', 'movement'],
          story:
            'Inventory locks the stock row, reserves the units and publishes only after the database commit, so nobody acts on a reservation that rolled back.',
        },
        {
          topic: 'stock-moved',
          from: 'movement',
          to: ['inventory', 'warehouse', 'billing', 'alert'],
          story:
            'Goods have physically moved. Inventory remembers which events it has processed, so a repeated message can’t change the count twice.',
        },
        {
          topic: 'inventory-updated',
          from: 'inventory',
          to: ['alert'],
          story:
            'The anomaly agent compares the new quantity with the last one it saw. A jump of more than 50% and 100 units raises an alert.',
        },
        {
          topic: 'order-cancelled',
          from: 'order',
          request: true,
          to: ['inventory', 'warehouse', 'billing', 'alert'],
          story: 'One cancellation reaches the four services that need to react, without Order calling any of them.',
        },
      ],
    },
  },
  {
    id: 'gradient-garage',
    name: 'Gradient Garage',
    kind: 'Machine learning hub with Git hosting',
    summary: 'An open source, Hugging Face-style home for machine learning work, with its own Git server.',
    description:
      'Members share models, datasets, demos and libraries, and host their own Git repositories. You can compare models side by side, see which model a fine-tune came from, and edit files in the browser.',
    points: [
      'You clone and push with normal Git. Every push is checked before it’s accepted, and files that are too big are refused.',
      'Imports only contact allowed hosts, never run anything from the repository, and stop at a size and time limit.',
      'An imported repository only appears once its contents have been checked.',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'SQLAlchemy', 'Git', 'Next.js', 'TypeScript', 'Docker'],
    links: [{ label: 'Code', href: 'https://github.com/SUMIT74184/Gradient-Garage' }],
    platform: {
      entry: [
        { name: 'Website', note: 'Next.js, for browsing and editing' },
        { name: 'Admin panel', note: 'content, team and settings' },
        { name: 'Git clients', note: 'clone, fetch and push over HTTP' },
      ],
      api: { name: 'FastAPI', note: 'checks sessions, roles and access tokens' },
      modules: [
        { name: 'Catalogue', note: 'models, datasets, demos, libraries' },
        { name: 'Git hosting', note: 'files, commits and branches' },
        { name: 'Importer', note: 'from GitHub, GitLab or Hugging Face' },
        { name: 'Model sync', note: 'stats from Hugging Face' },
        { name: 'Accounts', note: 'profiles, invites and tokens' },
      ],
      base: [
        { name: 'PostgreSQL', note: 'content, accounts and import jobs' },
        { name: 'Git storage', note: 'a bare repository on disk for each project' },
      ],
      routes: [
        { label: 'Pushing a branch', via: 'Git clients', module: 'Git hosting', stores: ['Git storage'] },
        { label: 'Browsing models', via: 'Website', module: 'Catalogue', stores: ['PostgreSQL'] },
        { label: 'Importing a repository', via: 'Website', module: 'Importer', stores: ['PostgreSQL', 'Git storage'] },
        { label: 'Refreshing model stats', via: 'Admin panel', module: 'Model sync', stores: ['PostgreSQL'] },
        { label: 'Inviting a member', via: 'Admin panel', module: 'Accounts', stores: ['PostgreSQL'] },
      ],
    },
  },
  {
    id: 'wolfdire',
    name: 'Wolfdire',
    kind: 'Community publishing platform',
    summary: 'A community site where people post, comment and follow each other.',
    description:
      'Posts, comments, communities and feeds, split into Spring Boot services behind one gateway. Posts are searchable by meaning: each one is embedded with Gemini and stored in pgvector.',
    points: [
      'Publishing never waits for the AI. The post is saved first, and its embedding is added when the event arrives.',
      'Services find each other through Eureka, so the gateway holds no fixed addresses.',
    ],
    stack: ['Java', 'Spring Boot', 'Kafka', 'PostgreSQL', 'pgvector', 'Redis', 'Next.js', 'Docker'],
    links: [
      { label: 'Live demo', href: 'https://v0-wolf-dire.vercel.app/' },
      { label: 'Code', href: 'https://github.com/SUMIT74184/WolfDir/tree/mc1' },
    ],
    system: {
      entry: [
        { name: 'Next.js app', note: 'readers and writers' },
        { name: 'API gateway', note: 'finds services through Eureka' },
      ],
      services: [
        { id: 'auth', name: 'Auth', note: 'JWT, Google sign-in', store: 'auth_db' },
        { id: 'post', name: 'Post', note: 'posts, votes, search', store: 'post_db' },
        { id: 'social', name: 'Social', note: 'follows, communities', store: 'social_connection_db' },
        { id: 'feed', name: 'Feed', note: 'home timeline', store: 'feed_db' },
        { id: 'analytics', name: 'Analytics', note: 'views, trends', store: 'analytics_db' },
        { id: 'notification', name: 'Notification', note: 'in-app, email', store: 'notification_db' },
      ],
      events: [
        {
          topic: 'post.created',
          from: 'post',
          request: true,
          to: ['auth', 'social', 'feed', 'analytics'],
          story:
            'Four services react to a new post. Post also listens to its own event, so it can create the search embedding in the background.',
        },
        {
          topic: 'comment.added',
          from: 'post',
          request: true,
          to: ['analytics', 'notification'],
          story: 'The author is notified and the post’s activity is counted, both without slowing down the comment.',
        },
        {
          topic: 'user.registered',
          from: 'auth',
          request: true,
          to: ['analytics'],
          story: 'Analytics counts the new account without ever reading the auth database.',
        },
      ],
    },
  },
  {
    id: 'byro',
    name: 'Byro',
    kind: 'Whiteboard for explaining how things work',
    description:
      'Built on the open source Excalidraw editor. I added accounts, a file manager, cloud storage, encrypted share links and an admin page. This is how a drawing gets saved.',
    points: ['If a file also changed on another device, nothing is overwritten. You keep both versions or discard yours.'],
    stack: ['TypeScript', 'React', 'Vercel Functions', 'MongoDB', 'Cloudflare R2', 'Firebase Auth'],
    links: [
      { label: 'Live site', href: 'https://byro-nu.vercel.app/' },
      { label: 'Code', href: 'https://github.com/SUMIT74184/Byro' },
    ],
    flow: {
      steps: [
        { name: 'Browser', note: 'saves locally, even offline' },
        { name: 'Compress', note: 'gzip, in a worker' },
        { name: 'Upload', note: 'to MongoDB or R2, as a new revision' },
        { name: 'Commit', note: 'only if nobody saved in between' },
      ],
      loop: { from: 3, to: 0, label: 'Changed elsewhere? Back to the browser, which asks you' },
    },
  },
  {
    id: 'prodsuite',
    name: 'AI ProdSuite',
    kind: 'AI productivity platform for teams',
    status: 'In active development',
    description:
      'Five AI tools in one shared workspace, with roles for each member. Teams can use the included models or bring their own provider keys, which are stored encrypted. Code reviews also run from the terminal and on GitHub pull requests.',
    points: ['Workflow runs are queued in PostgreSQL and survive a server restart.'],
    stack: ['Python', 'FastAPI', 'LangGraph', 'PostgreSQL', 'ChromaDB', 'Next.js', 'TypeScript', 'Clerk'],
    links: [{ label: 'Code', href: 'https://github.com/SUMIT74184/AI-prod-Suite/tree/masteri' }],
    platform: {
      entry: [
        { name: 'Web app', note: 'Next.js' },
        { name: 'lumina CLI', note: 'code review in the terminal' },
        { name: 'GitHub App', note: 'reviews pull requests' },
      ],
      api: { name: 'FastAPI', note: 'checks who is calling and which workspace they belong to' },
      modules: [
        { name: 'Research assistant', note: 'chat with PDFs, videos and web pages' },
        { name: 'Code reviewer', note: 'files, diffs and pull requests' },
        { name: 'Web research', note: 'an agent that writes a cited report' },
        { name: 'Workflows', note: 'visual builder, runs on the server' },
        { name: 'Prompt library', note: 'versions, test runs and costs' },
      ],
      base: [
        { name: 'PostgreSQL', note: 'app data and the workflow queue' },
        { name: 'ChromaDB', note: 'document vectors' },
        { name: 'AI models', note: 'included, or your own key' },
      ],
      routes: [
        { label: 'Asking about a PDF', via: 'Web app', module: 'Research assistant', stores: ['ChromaDB', 'AI models'] },
        { label: 'Reviewing a pull request', via: 'GitHub App', module: 'Code reviewer', stores: ['PostgreSQL', 'AI models'] },
        { label: 'Queuing a workflow', via: 'Web app', module: 'Workflows', stores: ['PostgreSQL'] },
        { label: 'Reviewing local files', via: 'lumina CLI', module: 'Code reviewer', stores: ['AI models'] },
        { label: 'Testing a prompt', via: 'Web app', module: 'Prompt library', stores: ['PostgreSQL', 'AI models'] },
      ],
    },
  },
  {
    id: 'aegisguard',
    name: 'AegisGuard AI',
    kind: 'Content safety model',
    description:
      'Llama Guard 3 1B, fine-tuned to sort messages into five classes: safe, Hinglish toxicity, jailbreak attempts, offensive text and spam. I also wrote a FastAPI service for a version that explains its verdicts.',
    points: ['Fine-tuning trains 3.4 million of the model’s 1.24 billion parameters, about 0.28%.'],
    stack: ['Python', 'PyTorch', 'QLoRA', 'Hugging Face', 'FastAPI'],
    links: [{ label: 'Model on Hugging Face', href: 'https://huggingface.co/Timios74/aegisguard-llama-guard' }],
    flow: {
      steps: [
        { name: 'Datasets', note: 'toxicity, jailbreaks, spam, safe chat' },
        { name: 'Llama Guard 3', note: '1B, loaded in 4-bit' },
        { name: 'LoRA adapters', note: 'rank 16, attention layers' },
        { name: 'Classifier', note: 'one of five classes' },
      ],
    },
  },
]

export const experience = [
  {
    id: 'independent',
    role: 'Open source and freelance developer',
    company: 'Self-employed',
    period: 'Jan 2025 to now',
    current: true,
    text: 'Consulting on backend scalability, microservices and API architecture. Building React Native apps and cloud infrastructure, and contributing to open source.',
  },
  {
    id: 'carechain',
    role: 'Software developer intern',
    company: 'CareChain-AI',
    period: 'Feb to Aug 2025',
    text: 'Built Spring Boot APIs, React front ends and AI service integrations, running as Dockerized microservices over Kafka.',
  },
  {
    id: 'deltecs',
    role: 'Backend intern',
    company: 'Deltecs Pvt Ltd',
    period: 'May to Dec 2024',
    text: 'Built Java and Spring Boot APIs for a dealership management system, where tuning the SQL cut average query time by about 34%. Also built APIs for an enterprise social platform.',
  },
]

export const background = [
  {
    title: 'Education',
    items: [
      { name: 'Master of Computer Applications, GPA 8.45', detail: 'Thakur Institute of Management Studies, Mumbai. 2022 to 2024' },
    ],
  },
  {
    title: 'Certifications',
    items: [
      { name: 'Oracle GenAI Professional', detail: 'Oracle, 2025' },
      { name: 'Machine Learning Specialization', detail: 'Coursera, 2025' },
      { name: 'Spring Boot Complete Course', detail: 'Udemy, 2025' },
    ],
  },
  {
    title: 'Community',
    items: [
      { name: 'Community lead, Developer Student Clubs NSEC', detail: 'Technical and soft-skills training for 3,000+ students' },
      { name: 'Technical program organizer', detail: 'Workshops and events for 4,000+ developers' },
    ],
  },
]

export const toolkit: { need: string; tools: string[] }[] = [
  { need: 'Backend systems and APIs', tools: ['Java', 'Spring Boot', 'Node.js', 'FastAPI', 'REST', 'GraphQL'] },
  { need: 'Event pipelines and data', tools: ['Kafka', 'Redis', 'PostgreSQL', 'MongoDB', 'ChromaDB'] },
  { need: 'Deployment and scaling', tools: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'] },
  { need: 'LLM features and agents', tools: ['Python', 'LangGraph', 'LangChain', 'RAG', 'QLoRA', 'PyTorch'] },
  { need: 'Web and mobile apps', tools: ['TypeScript', 'React', 'Next.js', 'React Native'] },
]
