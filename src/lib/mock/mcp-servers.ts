import type { McpServer } from '@/types/mcp'
import { MOCK_AGENT_IDS } from './agents'

export const MOCK_MCP_IDS = {
  GITHUB: 'mcp-0000-0000-0000-000000000001',
  SLACK: 'mcp-0000-0000-0000-000000000002',
  NOTION: 'mcp-0000-0000-0000-000000000003',
  LINEAR: 'mcp-0000-0000-0000-000000000004',
  POSTGRES: 'mcp-0000-0000-0000-000000000005',
} as const

export const mockMcpServers: McpServer[] = [
  {
    id: MOCK_MCP_IDS.GITHUB,
    name: 'GitHub MCP',
    endpoint: 'https://api.github.com/mcp',
    type: 'http',
    description: 'Acesso a repositórios, issues e pull requests do GitHub',
    status: 'connected',
    connectedAgents: [MOCK_AGENT_IDS.CODE_REVIEWER],
    tools: [
      {
        name: 'create_issue',
        description: 'Cria uma nova issue em um repositório',
        parameters: [
          { name: 'repo', type: 'string', required: true },
          { name: 'title', type: 'string', required: true },
          { name: 'body', type: 'string', required: false },
        ],
      },
      {
        name: 'list_pull_requests',
        description: 'Lista pull requests abertos em um repositório',
        parameters: [
          { name: 'repo', type: 'string', required: true },
          { name: 'state', type: 'string', required: false },
        ],
      },
      {
        name: 'get_file_contents',
        description: 'Obtém o conteúdo de um arquivo de um repositório',
        parameters: [
          { name: 'repo', type: 'string', required: true },
          { name: 'path', type: 'string', required: true },
          { name: 'ref', type: 'string', required: false },
        ],
      },
      {
        name: 'add_comment',
        description: 'Adiciona um comentário em uma issue ou PR',
        parameters: [
          { name: 'repo', type: 'string', required: true },
          { name: 'issue_number', type: 'number', required: true },
          { name: 'body', type: 'string', required: true },
        ],
      },
    ],
  },
  {
    id: MOCK_MCP_IDS.SLACK,
    name: 'Slack MCP',
    endpoint: 'https://slack.com/api/mcp',
    type: 'http',
    description: 'Envio de mensagens e interação com canais do Slack',
    status: 'connected',
    connectedAgents: [],
    tools: [
      {
        name: 'send_message',
        description: 'Envia uma mensagem para um canal ou usuário',
        parameters: [
          { name: 'channel', type: 'string', required: true },
          { name: 'text', type: 'string', required: true },
        ],
      },
      {
        name: 'list_channels',
        description: 'Lista os canais disponíveis no workspace',
        parameters: [
          { name: 'types', type: 'string', required: false },
        ],
      },
      {
        name: 'get_user_info',
        description: 'Obtém informações de um usuário pelo ID',
        parameters: [
          { name: 'user_id', type: 'string', required: true },
        ],
      },
    ],
  },
  {
    id: MOCK_MCP_IDS.NOTION,
    name: 'Notion MCP',
    endpoint: 'https://api.notion.com/mcp',
    type: 'http',
    description: 'Leitura e escrita em páginas e bancos de dados do Notion',
    status: 'error',
    connectedAgents: [],
    tools: [
      {
        name: 'search_pages',
        description: 'Pesquisa páginas no workspace do Notion',
        parameters: [
          { name: 'query', type: 'string', required: true },
          { name: 'page_size', type: 'number', required: false },
        ],
      },
      {
        name: 'create_page',
        description: 'Cria uma nova página em um database',
        parameters: [
          { name: 'database_id', type: 'string', required: true },
          { name: 'properties', type: 'object', required: true },
        ],
      },
      {
        name: 'update_page',
        description: 'Atualiza propriedades de uma página existente',
        parameters: [
          { name: 'page_id', type: 'string', required: true },
          { name: 'properties', type: 'object', required: true },
        ],
      },
    ],
  },
  {
    id: MOCK_MCP_IDS.LINEAR,
    name: 'Linear MCP',
    endpoint: 'stdio://linear-mcp-server',
    type: 'stdio',
    description: 'Gerenciamento de issues e projetos no Linear',
    status: 'offline',
    connectedAgents: [],
    tools: [
      {
        name: 'create_issue',
        description: 'Cria uma issue no Linear',
        parameters: [
          { name: 'title', type: 'string', required: true },
          { name: 'team_id', type: 'string', required: true },
          { name: 'description', type: 'string', required: false },
          { name: 'priority', type: 'number', required: false },
        ],
      },
      {
        name: 'list_issues',
        description: 'Lista issues de um time ou projeto',
        parameters: [
          { name: 'team_id', type: 'string', required: true },
          { name: 'state', type: 'string', required: false },
        ],
      },
      {
        name: 'update_issue',
        description: 'Atualiza status ou assignee de uma issue',
        parameters: [
          { name: 'issue_id', type: 'string', required: true },
          { name: 'state_id', type: 'string', required: false },
          { name: 'assignee_id', type: 'string', required: false },
        ],
      },
    ],
  },
  {
    id: MOCK_MCP_IDS.POSTGRES,
    name: 'Postgres MCP',
    endpoint: 'stdio://postgres-mcp-server',
    type: 'stdio',
    description: 'Consultas e operações em banco de dados PostgreSQL',
    status: 'connecting',
    connectedAgents: [],
    tools: [], // D-08: servidor conectando não expõe tools ainda
  },
]
