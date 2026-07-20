// src/lib/mock/playground-responses.ts
// Pool de respostas mockadas para o Playground — 5 entradas com texto 75–150 chars
// para atingir 1.5–3s de streaming a 20ms/char (PLAY-01)

export interface MockTraceStep {
  type: 'tool_call' | 'llm_thinking' | 'tool_result'
  name: string
  latencyMs: number
  body: string // JSON string para tool_call/tool_result; texto livre para llm_thinking
  revealAt: number // 0.0–1.0 — threshold de progresso para revelar o step
}

export interface MockPlaygroundResponse {
  text: string // 75–150 chars → 1.5–3s a 20ms/char
  steps: MockTraceStep[]
  metrics: {
    inputTokens: number
    outputTokens: number
    cost: string // formato "$0.00NN"
  }
}

export const mockPlaygroundResponses: MockPlaygroundResponse[] = [
  {
    // 92 chars × 20ms = ~1.84s
    text: "Vou pesquisar isso agora. Com base nos resultados, aqui está o que encontrei para sua consulta.",
    steps: [
      {
        type: 'llm_thinking',
        name: 'Analisando consulta',
        latencyMs: 143,
        body: 'Determinando qual ferramenta invocar para esta requisição.',
        revealAt: 0.1,
      },
      {
        type: 'tool_call',
        name: 'search_web',
        latencyMs: 234,
        body: '{"query":"resultados mais recentes","limit":5}',
        revealAt: 0.35,
      },
      {
        type: 'tool_result',
        name: 'search_web',
        latencyMs: 189,
        body: '{"results":[{"title":"Resultado principal","url":"https://example.com","snippet":"Trecho relevante..."}]}',
        revealAt: 0.75,
      },
    ],
    metrics: { inputTokens: 128, outputTokens: 47, cost: '$0.0012' },
  },
  {
    // 98 chars × 20ms = ~1.96s
    text: "Aqui está a análise do seu código. Identifiquei três pontos de melhoria que podem otimizar a performance.",
    steps: [
      {
        type: 'llm_thinking',
        name: 'Lendo arquivo',
        latencyMs: 87,
        body: 'Analisando estrutura do código para identificar padrões de otimização.',
        revealAt: 0.15,
      },
      {
        type: 'tool_call',
        name: 'read_file',
        latencyMs: 112,
        body: '{"path":"src/components/agent-card.tsx","encoding":"utf-8"}',
        revealAt: 0.45,
      },
      {
        type: 'tool_result',
        name: 'read_file',
        latencyMs: 98,
        body: '{"content":"// AgentCard component\\nexport function AgentCard...","lines":45}',
        revealAt: 0.7,
      },
    ],
    metrics: { inputTokens: 215, outputTokens: 83, cost: '$0.0021' },
  },
  {
    // 85 chars × 20ms = ~1.70s
    text: "Criei o ticket de suporte com prioridade alta. O número de referência é TICKET-2847.",
    steps: [
      {
        type: 'llm_thinking',
        name: 'Validando prioridade',
        latencyMs: 62,
        body: 'Verificando critérios de prioridade com base no conteúdo da solicitação.',
        revealAt: 0.2,
      },
      {
        type: 'tool_call',
        name: 'create_ticket',
        latencyMs: 287,
        body: '{"title":"Erro na autenticação","priority":"high","assignee":"team-alpha"}',
        revealAt: 0.5,
      },
      {
        type: 'tool_result',
        name: 'create_ticket',
        latencyMs: 201,
        body: '{"id":"TICKET-2847","status":"open","url":"https://tracker.example.com/TICKET-2847"}',
        revealAt: 0.8,
      },
    ],
    metrics: { inputTokens: 94, outputTokens: 38, cost: '$0.0008' },
  },
  {
    // 112 chars × 20ms = ~2.24s
    text: "O relatório de dados foi gerado com sucesso. Inclui métricas das últimas 24 horas com visualizações comparativas.",
    steps: [
      {
        type: 'tool_call',
        name: 'query_db',
        latencyMs: 312,
        body: '{"sql":"SELECT * FROM metrics WHERE created_at > NOW() - INTERVAL \'24 hours\'","db":"analytics"}',
        revealAt: 0.25,
      },
      {
        type: 'tool_result',
        name: 'query_db',
        latencyMs: 278,
        body: '{"rows":142,"columns":["timestamp","event","count"],"duration_ms":312}',
        revealAt: 0.55,
      },
      {
        type: 'tool_call',
        name: 'generate_chart',
        latencyMs: 198,
        body: '{"type":"line","data":"query_result","title":"Métricas 24h","x":"timestamp","y":"count"}',
        revealAt: 0.8,
      },
    ],
    metrics: { inputTokens: 176, outputTokens: 61, cost: '$0.0016' },
  },
  {
    // 131 chars × 20ms = ~2.62s
    text: "Encontrei duas dependências desatualizadas no package.json. Recomendo atualizar react-query para v5 e tailwind-merge para v3.",
    steps: [
      {
        type: 'llm_thinking',
        name: 'Verificando versões',
        latencyMs: 45,
        body: 'Comparando versões instaladas com os releases mais recentes no npm registry.',
        revealAt: 0.12,
      },
      {
        type: 'tool_call',
        name: 'check_dependencies',
        latencyMs: 156,
        body: '{"file":"package.json","registry":"npm","check_latest":true}',
        revealAt: 0.4,
      },
      {
        type: 'tool_result',
        name: 'check_dependencies',
        latencyMs: 143,
        body: '{"outdated":[{"name":"react-query","current":"4.x","latest":"5.x"},{"name":"tailwind-merge","current":"2.x","latest":"3.x"}]}',
        revealAt: 0.72,
      },
    ],
    metrics: { inputTokens: 143, outputTokens: 56, cost: '$0.0014' },
  },
]
