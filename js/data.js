// VectorWatch AI Observability — Mock Data Generator

(function() {
  const DataEngine = {};

  // Constants for generation
  const MODELS = {
    'gpt-4o': { inputCost: 5.0, outputCost: 15.0, displayName: 'GPT-4o' },
    'gpt-3.5-turbo': { inputCost: 0.5, outputCost: 1.5, displayName: 'GPT-3.5 Turbo' },
    'claude-3-5-sonnet': { inputCost: 3.0, outputCost: 15.0, displayName: 'Claude 3.5 Sonnet' },
    'claude-3-haiku': { inputCost: 0.25, outputCost: 1.25, displayName: 'Claude 3 Haiku' },
    'llama-3-70b': { inputCost: 0.7, outputCost: 0.9, displayName: 'Llama 3 70B' },
    'gemini-1.5-pro': { inputCost: 7.0, outputCost: 21.0, displayName: 'Gemini 1.5 Pro' }
  };

  const TRACE_NAMES = [
    'User Query Routing',
    'Customer Support Chatbot',
    'Document Q&A RAG',
    'Agentic SQL Writer',
    'Code Generation Assistant',
    'Text Summarizer Pipeline',
    'Semantic Search Searcher',
    'Translation Pipeline'
  ];

  const USERS = [
    'usr_8f2a1b9', 'usr_3c5e8d9', 'usr_1a9b2c3', 'usr_4d7e6f8',
    'usr_9a0b1c2', 'usr_5e6f7a8', 'usr_2b3c4d5', 'usr_7f8a9b0'
  ];

  const TAGS = ['production', 'staging', 'evals', 'agent-v2', 'rag-pipeline', 'chat-session', 'feedback-received'];

  const ERROR_TYPES = [
    'RateLimitError: 429 Too Many Requests',
    'TimeoutError: Connection timed out after 30s',
    'APIConnectionError: Failed to reach LLM provider',
    'InvalidRequestError: Prompt exceeds maximum context length',
    'SafetyError: Prompt blocked by safety filters'
  ];

  // Helper: Random number generator
  const randomRange = (min, max) => Math.random() * (max - min) + min;
  const randomInt = (min, max) => Math.floor(randomRange(min, max + 1));
  const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randomSample = (arr, num) => {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
  };

  // Generate Date Series
  const generateDates = (days) => {
    const dates = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  // Mock Prompts
  DataEngine.prompts = [
    {
      id: 'p_customer_support',
      name: 'Customer Support Assistant',
      tags: ['support', 'chat'],
      activeVersion: 3,
      versions: [
        {
          version: 1,
          template: 'You are a helpful customer support assistant. Answer the customer question: {{question}}',
          model: 'gpt-3.5-turbo',
          temp: 0.7,
          maxTokens: 512,
          created: '2026-05-10T14:30:00Z',
          tracesCount: 420,
          latencyAvg: 1.2
        },
        {
          version: 2,
          template: 'You are a professional customer support assistant for VectorWatch. Address the user politely, research the context below:\nContext: {{context}}\n\nUser Question: {{question}}',
          model: 'gpt-4o',
          temp: 0.5,
          maxTokens: 1024,
          created: '2026-06-01T09:15:00Z',
          tracesCount: 840,
          latencyAvg: 2.1
        },
        {
          version: 3,
          template: 'You are a professional, empathetic customer support representative for VectorWatch. Guidelines:\n1. Keep replies concise and actionable.\n2. Do not hallucinate product capabilities.\n3. Source facts strictly from: {{context}}\n\nConversation history:\n{{history}}\n\nUser: {{question}}\n\nAssistant:',
          model: 'claude-3-5-sonnet',
          temp: 0.3,
          maxTokens: 1500,
          created: '2026-06-12T11:00:00Z',
          tracesCount: 1250,
          latencyAvg: 1.8
        }
      ]
    },
    {
      id: 'p_sql_agent',
      name: 'Agentic SQL Writer',
      tags: ['agent', 'database'],
      activeVersion: 2,
      versions: [
        {
          version: 1,
          template: 'Given the following database schema:\n{{schema}}\n\nWrite an SQL query to answer the request: {{request}}',
          model: 'gpt-4o',
          temp: 0.0,
          maxTokens: 500,
          created: '2026-05-20T08:00:00Z',
          tracesCount: 310,
          latencyAvg: 2.8
        },
        {
          version: 2,
          template: 'You are an expert SQL engineer. Given the following Postgres schema:\n{{schema}}\n\nConvert this query to clean Postgres SQL. Return only SQL in a codeblock.\nQuery Request: {{request}}\n\nPostgres SQL:',
          model: 'claude-3-5-sonnet',
          temp: 0.0,
          maxTokens: 800,
          created: '2026-06-08T16:45:00Z',
          tracesCount: 520,
          latencyAvg: 2.4
        }
      ]
    },
    {
      id: 'p_rag_retrieval',
      name: 'Document Q&A RAG',
      tags: ['rag', 'search'],
      activeVersion: 2,
      versions: [
        {
          version: 1,
          template: 'Context: {{context}}\n\nBased on context, answer the user: {{question}}',
          model: 'claude-3-haiku',
          temp: 0.2,
          maxTokens: 800,
          created: '2026-05-25T12:00:00Z',
          tracesCount: 1100,
          latencyAvg: 0.8
        },
        {
          version: 2,
          template: 'Instructions: Using only the text sections provided, answer the question below. Cite references inline.\nContext: {{context}}\n\nQuestion: {{question}}\nAnswer:',
          model: 'gpt-4o',
          temp: 0.2,
          maxTokens: 1000,
          created: '2026-06-14T10:30:00Z',
          tracesCount: 780,
          latencyAvg: 1.9
        }
      ]
    }
  ];

  // Mock Datasets
  DataEngine.datasets = [
    {
      id: 'd_qa_bench',
      name: 'Q&A Benchmark v1',
      description: 'Standard dataset containing common user queries and expected golden responses.',
      itemsCount: 50,
      lastUpdated: '2026-06-18T14:22:00Z',
      items: [
        { input: 'How do I generate an API key?', expected: 'Navigate to Settings -> API Keys and click "Create New Key".' },
        { input: 'What models do you support?', expected: 'GPT-4o, Claude 3.5 Sonnet, Llama 3, Gemini 1.5 Pro, and Claude 3 Haiku.' },
        { input: 'Is VectorWatch GDPR compliant?', expected: 'Yes, we are fully GDPR compliant and encrypt data at rest and in transit.' },
        { input: 'Can I self-host this platform?', expected: 'Yes, VectorWatch provides Docker compose configurations for on-premise deployments.' },
        { input: 'How long are traces stored?', expected: '30 days on our Standard tier and 90 days or custom retention on our Enterprise tier.' }
      ]
    },
    {
      id: 'd_sql_bench',
      name: 'SQL Generation Bench',
      description: 'Schema inputs and target SQL outputs for checking compiler compliance.',
      itemsCount: 30,
      lastUpdated: '2026-06-19T09:12:00Z',
      items: [
        { input: 'Find all users who signed up in the last 7 days.', expected: 'SELECT * FROM users WHERE created_at >= NOW() - INTERVAL \'7 days\';' },
        { input: 'Get count of traces grouped by status.', expected: 'SELECT status, COUNT(*) FROM traces GROUP BY status;' },
        { input: 'Delete datasets with zero items.', expected: 'DELETE FROM datasets WHERE items_count = 0;' }
      ]
    }
  ];

  // Mock Monitors Rules
  DataEngine.monitors = [
    {
      id: 'm_cost_limit',
      name: 'Daily Cost Cap Warning',
      metric: 'Cost',
      condition: 'Total daily cost exceeds $50.00',
      threshold: 50.0,
      window: '24 Hours',
      cooldown: '6 Hours',
      status: 'healthy',
      active: true,
      lastChecked: '2026-06-20T19:00:00Z',
      channels: ['Slack Webhook', 'Email Notification'],
      incidents: [
        { id: 'inc_101', date: '2026-06-15T15:20:00Z', severity: 'warning', text: 'Daily cost reached $54.20 (caused by gpt-4o surge)', status: 'resolved', resolvedAt: '2026-06-16T00:00:00Z' }
      ]
    },
    {
      id: 'm_latency_spike',
      name: 'P99 Latency Critical Alert',
      metric: 'Latency (p99)',
      condition: 'P99 latency > 4.5 seconds in last 5 minutes',
      threshold: 4.5,
      window: '5 Minutes',
      cooldown: '30 Minutes',
      status: 'warning',
      active: true,
      lastChecked: '2026-06-20T19:15:00Z',
      channels: ['Slack Webhook', 'PagerDuty Webhook'],
      incidents: [
        { id: 'inc_102', date: '2026-06-20T18:45:00Z', severity: 'critical', text: 'P99 latency spiked to 6.2s during RAG load test', status: 'resolved', resolvedAt: '2026-06-20T18:55:00Z' },
        { id: 'inc_103', date: '2026-06-20T19:10:00Z', severity: 'warning', text: 'P99 latency at 4.8s on customer support route', status: 'active', resolvedAt: null }
      ]
    },
    {
      id: 'm_error_rate',
      name: 'Error Rate Surge Alert',
      metric: 'Error Rate',
      condition: 'Errors exceed 5% over 15-minute window',
      threshold: 5.0,
      window: '15 Minutes',
      cooldown: '1 Hour',
      status: 'critical',
      active: true,
      lastChecked: '2026-06-20T19:18:00Z',
      channels: ['Slack Webhook', 'Email Notification', 'PagerDuty Webhook'],
      incidents: [
        { id: 'inc_104', date: '2026-06-20T19:05:00Z', severity: 'critical', text: 'Error rate spiked to 7.8% (Anthropic API rate-limiting)', status: 'active', resolvedAt: null }
      ]
    },
    {
      id: 'm_hallucination_cap',
      name: 'Low Relevance Score warning',
      metric: 'Evaluations (Relevance)',
      condition: 'Avg relevance drops below 0.70 over last 1 hour',
      threshold: 0.70,
      window: '1 Hour',
      cooldown: '4 Hours',
      status: 'healthy',
      active: true,
      lastChecked: '2026-06-20T19:10:00Z',
      channels: ['Slack Webhook'],
      incidents: []
    },
    {
      id: 'm_zero_activity',
      name: 'Zero Production Traffic',
      metric: 'Trace Volume',
      condition: 'Trace volume drops to 0 in last 10 minutes',
      threshold: 0,
      window: '10 Minutes',
      cooldown: '15 Minutes',
      status: 'paused',
      active: false,
      lastChecked: '2026-06-20T18:00:00Z',
      channels: ['Email Notification'],
      incidents: []
    }
  ];

  // Helper to generate a single Trace and its sub-spans
  const createTrace = (id, baseTime, statusOverride) => {
    const traceName = randomChoice(TRACE_NAMES);
    const userId = randomChoice(USERS);
    const modelName = randomChoice(Object.keys(MODELS));
    const model = MODELS[modelName];
    const tags = randomSample(TAGS, randomInt(1, 3));
    
    // Status & Error distribution (8% chance of error unless overridden)
    const hasError = statusOverride ? (statusOverride === 'error') : (Math.random() < 0.08);
    const status = hasError ? 'error' : 'success';
    const errorDetails = hasError ? randomChoice(ERROR_TYPES) : null;

    // Tokens calculation
    const inputTokens = randomInt(150, 1500);
    const outputTokens = hasError ? 0 : randomInt(50, 800);
    const cost = ((inputTokens * model.inputCost) + (outputTokens * model.outputCost)) / 1000000;

    // Duration calculation
    const llmDuration = hasError ? randomRange(0.2, 1.5) : randomRange(0.8, 3.5);
    const retrievalDuration = traceName === 'Document Q&A RAG' ? randomRange(0.1, 0.6) : 0;
    const embeddingDuration = traceName === 'Document Q&A RAG' || traceName === 'Semantic Search Searcher' ? randomRange(0.05, 0.2) : 0;
    const totalDuration = llmDuration + retrievalDuration + embeddingDuration + randomRange(0.05, 0.15);

    // Prompt linkage
    let promptId = null;
    let promptVer = null;
    if (traceName === 'Customer Support Chatbot') {
      promptId = 'p_customer_support';
      promptVer = randomInt(1, 3);
    } else if (traceName === 'Document Q&A RAG') {
      promptId = 'p_rag_retrieval';
      promptVer = randomInt(1, 2);
    } else if (traceName === 'Agentic SQL Writer') {
      promptId = 'p_sql_agent';
      promptVer = randomInt(1, 2);
    }

    // Sessions link (25% chance of session mapping)
    const inSession = Math.random() < 0.35;
    const sessionId = inSession ? `sess_${randomChoice(USERS).split('_')[1]}_${randomInt(100, 105)}` : null;

    // Input/Output Text Generation
    let inputJson = { question: "How do I setup monitors in VectorWatch?" };
    let outputJson = { answer: "To configure monitors, head to the Monitors tab, select 'New Monitor', set your thresholds (e.g. error rate, response cost) and check notification channels like Slack or Email." };
    if (traceName === 'Agentic SQL Writer') {
      inputJson = { request: "Find active users with high cost" };
      outputJson = { sql: "SELECT user_id, SUM(cost) FROM traces GROUP BY user_id HAVING SUM(cost) > 5.0 ORDER BY 2 DESC;" };
    }
    if (hasError) {
      outputJson = { error: errorDetails };
    }

    // Evaluations
    const scores = {};
    if (!hasError) {
      scores['relevance'] = Number(randomRange(0.65, 1.0).toFixed(2));
      scores['accuracy'] = Number(randomRange(0.7, 1.0).toFixed(2));
      if (Math.random() < 0.3) {
        scores['toxicity'] = Number(randomRange(0.0, 0.05).toFixed(2));
        scores['hallucination'] = Number(randomRange(0.0, 0.25).toFixed(2));
      }
    }

    // Creating hierarchical spans
    const spans = [];
    let currentTime = baseTime;

    // Main root span
    spans.push({
      id: `${id}-root`,
      parentId: null,
      name: traceName,
      type: 'chain',
      startTime: new Date(currentTime).toISOString(),
      endTime: new Date(currentTime + totalDuration * 1000).toISOString(),
      duration: totalDuration,
      status: status,
      input: inputJson,
      output: outputJson,
      metadata: { userId, tags, sessionId }
    });

    // Sub-span: Embedding
    if (embeddingDuration > 0) {
      spans.push({
        id: `${id}-embed`,
        parentId: `${id}-root`,
        name: 'OpenAI Embeddings (text-embedding-3-small)',
        type: 'embedding',
        startTime: new Date(currentTime).toISOString(),
        endTime: new Date(currentTime + embeddingDuration * 1000).toISOString(),
        duration: embeddingDuration,
        status: 'success',
        input: { text: inputJson.question || inputJson.request },
        output: { dimensions: 1536 },
        metadata: { tokens: randomInt(10, 50) }
      });
      currentTime += embeddingDuration * 1000;
    }

    // Sub-span: Retrieval
    if (retrievalDuration > 0) {
      spans.push({
        id: `${id}-retrieve`,
        parentId: `${id}-root`,
        name: 'Pinecone Vector Search',
        type: 'tool',
        startTime: new Date(currentTime).toISOString(),
        endTime: new Date(currentTime + retrievalDuration * 1000).toISOString(),
        duration: retrievalDuration,
        status: 'success',
        input: { query: inputJson.question, topK: 3 },
        output: { matches: 3, chunks: ['VectorWatch offers custom canvas charts.', 'Monitors trigger webhooks and Slack notifications.', 'Alert rules keep token budgets in check.'] },
        metadata: { namespace: 'docs-prod' }
      });
      currentTime += retrievalDuration * 1000;
    }

    // Sub-span: LLM call
    spans.push({
      id: `${id}-llm`,
      parentId: `${id}-root`,
      name: `LLM Call: ${model.displayName}`,
      type: 'llm',
      startTime: new Date(currentTime).toISOString(),
      endTime: new Date(currentTime + llmDuration * 1000).toISOString(),
      duration: llmDuration,
      status: status,
      input: promptId ? { promptId, version: promptVer, variables: inputJson } : inputJson,
      output: outputJson,
      metadata: {
        model: modelName,
        inputTokens,
        outputTokens,
        cost,
        temperature: promptId ? 0.3 : 0.7
      }
    });

    return {
      id,
      name: traceName,
      timestamp: new Date(baseTime).toISOString(),
      duration: totalDuration,
      status,
      tokens: inputTokens + outputTokens,
      cost,
      model: modelName,
      userId,
      tags,
      sessionId,
      promptId,
      promptVer,
      spans,
      scores,
      errorDetails
    };
  };

  // Generate all historical mock data
  DataEngine.generateData = () => {
    const traces = [];
    const nowMs = Date.now();
    const daysCount = 30;
    
    // Let's generate about 240 traces distributed over 30 days
    // Volume peaks in last 7 days
    for (let day = 0; day < daysCount; day++) {
      const dayOffset = (daysCount - 1 - day) * 24 * 60 * 60 * 1000;
      const tracesPerDay = day >= 23 ? randomInt(12, 20) : randomInt(4, 8); // Peak recently
      
      for (let t = 0; t < tracesPerDay; t++) {
        // Random hour of this day
        const timeOffset = randomInt(0, 23) * 60 * 60 * 1000 + randomInt(0, 59) * 60 * 1000;
        const traceTime = nowMs - dayOffset - timeOffset;
        const traceId = `tr_${100000 + traces.length}`;
        
        // Ensure some traces have errors and link to specific rules
        let statusOverride = null;
        if (day === daysCount - 1 && t === 0) statusOverride = 'error'; // ensure recent error for alerts
        
        traces.push(createTrace(traceId, traceTime, statusOverride));
      }
    }

    // Sort by timestamp descending
    traces.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    DataEngine.traces = traces;
  };

  // Run generator initially
  DataEngine.generateData();

  // Metrics query interface
  DataEngine.getAggregatedStats = (days = 30) => {
    const filterDate = new Date();
    filterDate.setDate(filterDate.getDate() - days);

    const filtered = DataEngine.traces.filter(t => new Date(t.timestamp) >= filterDate);

    let totalTraces = filtered.length;
    let totalCost = 0;
    let totalDuration = 0;
    let errorCount = 0;
    let totalTokens = 0;
    const modelCounts = {};
    const dailyData = {};

    // Prep empty dates
    const dateLabels = generateDates(days);
    dateLabels.forEach(date => {
      dailyData[date] = { count: 0, cost: 0, errors: 0, durationSum: 0, tokens: 0 };
    });

    filtered.forEach(t => {
      totalCost += t.cost;
      totalDuration += t.duration;
      totalTokens += t.tokens;
      if (t.status === 'error') errorCount++;

      // Model breakdown
      modelCounts[t.model] = (modelCounts[t.model] || 0) + 1;

      // Group by day
      const dayString = t.timestamp.split('T')[0];
      if (dailyData[dayString]) {
        dailyData[dayString].count++;
        dailyData[dayString].cost += t.cost;
        dailyData[dayString].durationSum += t.duration;
        dailyData[dayString].tokens += t.tokens;
        if (t.status === 'error') dailyData[dayString].errors++;
      }
    });

    const avgLatency = totalTraces > 0 ? (totalDuration / totalTraces) : 0;
    const errorRate = totalTraces > 0 ? (errorCount / totalTraces) * 100 : 0;

    // Heatmap data (24h x 7d grid)
    const heatmap = Array(7).fill(0).map(() => Array(24).fill(0));
    filtered.forEach(t => {
      const dateObj = new Date(t.timestamp);
      const day = dateObj.getDay(); // 0-6
      const hour = dateObj.getHours(); // 0-23
      heatmap[day][hour]++;
    });

    // P50, P90, P99 calculations
    const latencies = filtered.map(t => t.duration).sort((a, b) => a - b);
    const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
    const p90 = latencies[Math.floor(latencies.length * 0.9)] || 0;
    const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;

    return {
      totalTraces,
      totalCost,
      avgLatency,
      errorRate,
      totalTokens,
      modelCounts,
      dailyData,
      heatmap,
      latencyDistribution: { p50, p90, p99 }
    };
  };

  // Add mock data engine to global scope
  window.VectorWatchData = DataEngine;
})();
