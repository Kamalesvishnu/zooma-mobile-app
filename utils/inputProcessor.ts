// ─── Types ────────────────────────────────────────────────────────────────────

export type ElementType = 'action' | 'entity' | 'user' | 'object' | 'step' | 'relationship';

/** Legacy flat element — kept for backward compatibility */
export interface ProcessedElement {
  id: string;
  label: string;
  type: ElementType;
}

export interface ProcessedInput {
  inputType: 'topic' | 'process' | 'system' | 'concept';
  mainTopic: string;
  elements: string[];       // 5–8 key terms/entities/steps
  actors: string[];         // people/users/roles detected
  entities: string[];       // nouns/objects/things
  actions: string[];        // verbs/steps/operations
  relationships: { from: string; to: string; label?: string }[];
}

// ─── Keyword sets ─────────────────────────────────────────────────────────────

const USER_KEYWORDS = ['user', 'admin', 'customer', 'client', 'manager', 'owner', 'employee', 'member', 'guest', 'actor', 'operator', 'developer', 'teacher', 'student', 'buyer', 'seller'];

const ACTION_KEYWORDS = ['create', 'add', 'update', 'delete', 'send', 'receive', 'login', 'logout', 'register', 'submit', 'view', 'edit', 'manage', 'process', 'generate', 'track', 'notify', 'upload', 'download', 'search', 'filter', 'pay', 'order', 'book', 'cancel', 'approve', 'reject', 'authenticate', 'authorize', 'validate', 'deploy', 'build', 'test', 'monitor', 'analyze', 'fetch', 'store', 'retrieve', 'display', 'render', 'connect', 'disconnect', 'sync', 'export', 'import'];

const STEP_KEYWORDS = ['first', 'then', 'next', 'after', 'before', 'finally', 'step', 'when', 'once', 'start', 'begin', 'end', 'complete', 'initially', 'subsequently', 'lastly', 'proceed', 'continue'];

const ENTITY_KEYWORDS = ['system', 'database', 'table', 'module', 'service', 'api', 'model', 'schema', 'record', 'data', 'store', 'repository', 'server', 'client', 'component', 'interface', 'layer', 'cache', 'queue', 'event', 'message', 'token', 'session', 'config', 'log'];

const SEQUENTIAL_MARKERS = /\b(first|then|next|after|before|finally|step\s*\d|initially|subsequently|lastly|\d+[\.\)]\s)/i;
const ARROW_MARKERS = /→|->|=>/;
const NUMBERED_LIST = /^\s*\d+[\.\)]/m;

// ─── Domain sub-concept map ───────────────────────────────────────────────────

const DOMAIN_CONCEPTS: Record<string, string[]> = {
  'machine learning': ['Supervised Learning', 'Unsupervised Learning', 'Neural Networks', 'Training Data', 'Prediction', 'Feature Engineering'],
  'deep learning': ['Neural Networks', 'Backpropagation', 'Layers', 'Activation Functions', 'Training', 'Inference'],
  'artificial intelligence': ['Machine Learning', 'Natural Language Processing', 'Computer Vision', 'Robotics', 'Planning', 'Knowledge Representation'],
  'blockchain': ['Consensus', 'Smart Contracts', 'Nodes', 'Transactions', 'Cryptography', 'Decentralization'],
  'cloud computing': ['Storage', 'Compute', 'Networking', 'Security', 'Scalability', 'Deployment'],
  'microservices': ['Service Discovery', 'API Gateway', 'Load Balancing', 'Fault Tolerance', 'Deployment', 'Monitoring'],
  'devops': ['CI/CD', 'Containerization', 'Monitoring', 'Infrastructure as Code', 'Automation', 'Collaboration'],
  'agile': ['Sprints', 'Backlog', 'Retrospective', 'Daily Standup', 'User Stories', 'Velocity'],
  'react': ['Components', 'State', 'Props', 'Hooks', 'Context', 'Rendering'],
  'react native': ['Components', 'Navigation', 'State Management', 'Native Modules', 'Styling', 'Platform APIs'],
  'database': ['Tables', 'Queries', 'Indexes', 'Transactions', 'Normalization', 'Backup'],
  'security': ['Authentication', 'Authorization', 'Encryption', 'Firewall', 'Audit Logs', 'Vulnerability'],
  'networking': ['Protocols', 'Routing', 'DNS', 'Firewall', 'Bandwidth', 'Latency'],
  'ecommerce': ['Products', 'Cart', 'Checkout', 'Payment', 'Orders', 'Inventory'],
  'social media': ['Posts', 'Followers', 'Feed', 'Notifications', 'Messaging', 'Profile'],
  'mobile app': ['UI', 'Navigation', 'State', 'API', 'Storage', 'Notifications'],
  'web app': ['Frontend', 'Backend', 'Database', 'Authentication', 'Deployment', 'Caching'],
  'api': ['Endpoints', 'Authentication', 'Request', 'Response', 'Rate Limiting', 'Documentation'],
  'rest api': ['Endpoints', 'HTTP Methods', 'Authentication', 'JSON', 'Status Codes', 'Versioning'],
  'graphql': ['Schema', 'Queries', 'Mutations', 'Resolvers', 'Subscriptions', 'Types'],
  'docker': ['Images', 'Containers', 'Volumes', 'Networks', 'Registry', 'Compose'],
  'kubernetes': ['Pods', 'Services', 'Deployments', 'Ingress', 'ConfigMaps', 'Scaling'],
  'git': ['Commits', 'Branches', 'Merging', 'Pull Requests', 'Tags', 'Remote'],
  'testing': ['Unit Tests', 'Integration Tests', 'E2E Tests', 'Mocking', 'Coverage', 'CI'],
  'authentication': ['Login', 'Registration', 'OAuth', 'JWT', 'Session', 'Password Reset'],
  'payment': ['Checkout', 'Gateway', 'Fraud Detection', 'Refunds', 'Invoicing', 'Subscriptions'],
  'data science': ['Collection', 'Cleaning', 'Analysis', 'Visualization', 'Modeling', 'Deployment'],
  'ux design': ['Research', 'Wireframes', 'Prototyping', 'Testing', 'Iteration', 'Accessibility'],
  'project management': ['Planning', 'Scheduling', 'Resources', 'Risk', 'Tracking', 'Delivery'],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toTitleCase(str: string): string {
  return str
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function formatLabel(phrase: string): string {
  const titled = toTitleCase(phrase.trim());
  return titled.length > 30 ? titled.slice(0, 29) + '…' : titled;
}

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some(kw => lower.includes(kw));
}

function classifyPhrase(phrase: string): ElementType {
  if (containsAny(phrase, USER_KEYWORDS)) return 'user';
  if (containsAny(phrase, ACTION_KEYWORDS)) return 'action';
  if (containsAny(phrase, STEP_KEYWORDS)) return 'step';
  if (containsAny(phrase, ENTITY_KEYWORDS)) return 'entity';
  return 'object';
}

function deduplicatePhrases(phrases: string[]): string[] {
  const seen = new Set<string>();
  return phrases.filter(p => {
    const key = p.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function splitIntoPhrases(input: string): string[] {
  // Handle arrow-separated flows
  if (ARROW_MARKERS.test(input)) {
    return input
      .split(/→|->|=>/)
      .map(p => p.trim())
      .filter(p => p.length >= 2);
  }

  // Handle numbered lists
  if (NUMBERED_LIST.test(input)) {
    return input
      .split(/\n/)
      .map(line => line.replace(/^\s*\d+[\.\)]\s*/, '').trim())
      .filter(p => p.length >= 2);
  }

  // General split on punctuation and conjunctions
  return input
    .trim()
    .replace(/\s+/g, ' ')
    .split(/[.!?,\n]|\s+and\s+|\s+then\s+|\s+-\s+/)
    .map(p => p.trim())
    .filter(p => p.length >= 3);
}

function extractWords(input: string, minLen = 4): string[] {
  return input
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .map(w => w.trim())
    .filter(w => w.length >= minLen);
}

const STOP_WORDS = new Set(['with', 'that', 'this', 'from', 'have', 'will', 'been', 'they', 'their', 'there', 'when', 'where', 'what', 'which', 'into', 'also', 'each', 'some', 'such', 'than', 'then', 'them', 'these', 'those', 'about', 'after', 'before', 'between', 'through', 'during', 'using', 'based', 'like', 'just', 'more', 'very', 'well', 'both', 'only', 'over', 'same', 'most', 'other', 'many', 'much', 'even', 'back', 'good', 'make', 'take', 'come', 'know', 'time', 'year', 'work', 'life', 'need', 'want', 'look', 'used', 'long', 'down', 'part', 'place', 'case', 'week', 'company', 'system', 'program', 'question', 'against', 'without', 'within', 'along', 'across', 'behind', 'beyond', 'below', 'above', 'under', 'while', 'since', 'until', 'unless', 'though', 'although', 'because', 'however', 'therefore', 'thus', 'hence', 'whereby', 'wherein', 'whereas']);

function extractKeyNounPhrases(input: string): string[] {
  const words = extractWords(input, 3).filter(w => !STOP_WORDS.has(w.toLowerCase()));
  // Try to form 2-word phrases from adjacent meaningful words
  const phrases: string[] = [];
  const inputLower = input.toLowerCase();
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram.length <= 25 && !STOP_WORDS.has(words[i].toLowerCase()) && !STOP_WORDS.has(words[i + 1].toLowerCase())) {
      phrases.push(bigram);
      i++; // skip next word since it's consumed
    } else {
      phrases.push(words[i]);
    }
  }
  if (words.length > 0) phrases.push(words[words.length - 1]);

  // Deduplicate and filter
  const seen = new Set<string>();
  return phrases.filter(p => {
    const key = p.toLowerCase();
    if (seen.has(key)) return false;
    // Skip if it's just a stop word
    if (STOP_WORDS.has(key)) return false;
    // Skip if it appears in input (sanity check)
    if (!inputLower.includes(p.toLowerCase().split(' ')[0])) return false;
    seen.add(key);
    return true;
  });
}

function lookupDomainConcepts(topic: string): string[] | null {
  const lower = topic.toLowerCase().trim();
  // Exact match
  if (DOMAIN_CONCEPTS[lower]) return DOMAIN_CONCEPTS[lower];
  // Partial match
  for (const key of Object.keys(DOMAIN_CONCEPTS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return DOMAIN_CONCEPTS[key];
    }
  }
  return null;
}

function generateTopicSubConcepts(topic: string): string[] {
  // Try domain lookup first
  const domain = lookupDomainConcepts(topic);
  if (domain) return domain;

  // Heuristic: split topic words and combine with common suffixes
  const words = topic.split(/\s+/).filter(w => w.length >= 3);
  const suffixes = ['Management', 'Processing', 'Analysis', 'Design', 'Implementation', 'Testing'];
  const prefixes = ['Core', 'Advanced', 'Basic', 'Applied', 'Modern'];

  const concepts: string[] = [];

  // Add word combinations
  for (const w of words) {
    const cap = w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    concepts.push(`${cap} Concepts`);
    concepts.push(`${cap} ${suffixes[concepts.length % suffixes.length]}`);
  }

  // Add prefix + topic combos
  for (const pre of prefixes) {
    concepts.push(`${pre} ${toTitleCase(topic)}`);
    if (concepts.length >= 8) break;
  }

  return concepts.slice(0, 6);
}

function padElements(elements: string[], input: string, min: number): string[] {
  if (elements.length >= min) return elements;
  const words = extractWords(input, 3).filter(w => !STOP_WORDS.has(w.toLowerCase()));
  const existing = new Set(elements.map(e => e.toLowerCase()));
  for (const w of words) {
    const label = toTitleCase(w);
    if (!existing.has(label.toLowerCase())) {
      elements.push(label);
      existing.add(label.toLowerCase());
    }
    if (elements.length >= min) break;
  }
  // Last resort: generic terms
  const fallbacks = ['Component', 'Module', 'Service', 'Process', 'Data', 'Interface', 'Layer', 'Handler'];
  for (const f of fallbacks) {
    if (!existing.has(f.toLowerCase())) {
      elements.push(f);
      existing.add(f.toLowerCase());
    }
    if (elements.length >= min) break;
  }
  return elements;
}

// ─── Input type detection ─────────────────────────────────────────────────────

function detectInputType(input: string): 'topic' | 'process' | 'system' | 'concept' {
  const wordCount = input.trim().split(/\s+/).length;
  const lower = input.toLowerCase();

  // Topic: short input or single noun phrase
  if (wordCount < 6 && !SEQUENTIAL_MARKERS.test(input) && !ARROW_MARKERS.test(input)) {
    return 'topic';
  }

  // Process: sequential keywords or arrows or numbered list
  if (SEQUENTIAL_MARKERS.test(input) || ARROW_MARKERS.test(input) || NUMBERED_LIST.test(input)) {
    return 'process';
  }

  // System: multiple role words + entity words + action words
  const hasRoles = containsAny(lower, USER_KEYWORDS);
  const hasEntities = containsAny(lower, ENTITY_KEYWORDS);
  const hasActions = containsAny(lower, ACTION_KEYWORDS);
  if (hasRoles && (hasEntities || hasActions)) {
    return 'system';
  }
  if (hasEntities && hasActions) {
    return 'system';
  }

  return 'concept';
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function analyzeInput(input: string): ProcessedInput {
  console.log('[inputProcessor] analyzeInput called — inputLength:', input.length, 'preview:', input.slice(0, 60));

  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();
  const inputType = detectInputType(trimmed);
  console.log('[inputProcessor] Detected inputType:', inputType);

  // Derive mainTopic: first sentence or first 5 words
  const firstSentence = trimmed.split(/[.!?\n]/)[0].trim();
  const mainTopic = firstSentence.split(/\s+/).slice(0, 5).join(' ');

  // Extract actors (role words)
  const actors: string[] = [];
  for (const kw of USER_KEYWORDS) {
    if (lower.includes(kw)) {
      actors.push(toTitleCase(kw));
    }
  }
  const uniqueActors = deduplicatePhrases(actors).slice(0, 4);

  // Extract actions (verb phrases)
  const rawPhrases = splitIntoPhrases(trimmed);
  const actions: string[] = rawPhrases
    .filter(p => containsAny(p, ACTION_KEYWORDS))
    .map(p => formatLabel(p))
    .slice(0, 6);

  // Extract entities (noun-like things)
  const entities: string[] = rawPhrases
    .filter(p => containsAny(p, ENTITY_KEYWORDS) || (!containsAny(p, ACTION_KEYWORDS) && !containsAny(p, USER_KEYWORDS) && !containsAny(p, STEP_KEYWORDS)))
    .map(p => {
      // Take first 1-2 words as entity name
      const words = p.split(/\s+/).filter(w => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));
      return words.slice(0, 2).join(' ');
    })
    .filter(e => e.length >= 3)
    .map(e => formatLabel(e))
    .slice(0, 5);

  // Build elements based on inputType
  let elements: string[] = [];

  if (inputType === 'topic') {
    elements = generateTopicSubConcepts(trimmed);
    console.log('[inputProcessor] Topic sub-concepts generated:', elements);
  } else if (inputType === 'process') {
    // Use ordered phrases as steps
    const phrases = splitIntoPhrases(trimmed);
    elements = phrases.map(p => formatLabel(p));
    console.log('[inputProcessor] Process steps extracted:', elements);
  } else if (inputType === 'system') {
    // Mix actors, entities, actions
    const combined = [
      ...uniqueActors,
      ...deduplicatePhrases(entities),
      ...deduplicatePhrases(actions),
    ];
    elements = deduplicatePhrases(combined).map(e => formatLabel(e));
    console.log('[inputProcessor] System elements extracted:', elements);
  } else {
    // Concept: extract key noun phrases
    elements = extractKeyNounPhrases(trimmed).map(p => formatLabel(p));
    console.log('[inputProcessor] Concept phrases extracted:', elements);
  }

  // Enforce 5–8 elements
  elements = deduplicatePhrases(elements.filter(e => e.length >= 2));
  if (elements.length < 5) {
    console.log('[inputProcessor] Too few elements (%d), padding', elements.length);
    elements = padElements(elements, trimmed, 5);
  }
  if (elements.length > 8) {
    elements = elements.slice(0, 8);
  }

  // Build relationships between consecutive entities
  const relationships: { from: string; to: string; label?: string }[] = [];
  const relLabels = ['has', 'uses', 'contains', 'connects to', 'depends on', 'manages'];
  const relBase = entities.length >= 2 ? entities : elements;
  for (let i = 0; i < relBase.length - 1 && i < 5; i++) {
    relationships.push({
      from: relBase[i],
      to: relBase[i + 1],
      label: relLabels[i % relLabels.length],
    });
  }

  const result: ProcessedInput = {
    inputType,
    mainTopic: formatLabel(mainTopic),
    elements,
    actors: uniqueActors,
    entities: deduplicatePhrases(entities),
    actions: deduplicatePhrases(actions),
    relationships,
  };

  console.log('[inputProcessor] ProcessedInput result:', JSON.stringify(result, null, 2));
  return result;
}

/** Legacy adapter — returns flat ProcessedElement[] for backward compatibility */
export function processInput(input: string, diagramType: string): ProcessedElement[] {
  console.log('[inputProcessor] processInput (legacy) called — diagramType:', diagramType);
  const processed = analyzeInput(input);
  return processed.elements.map((label, i) => ({
    id: `el_${i}`,
    label,
    type: classifyPhrase(label),
  }));
}
