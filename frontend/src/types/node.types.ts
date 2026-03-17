import type { Node, Edge } from '@xyflow/react';

export type NodeType =
  | 'prompt'
  | 'agent'
  | 'text_input'
  | 'chat_input'
  | 'text_output'
  | 'chat_output'
  | 'embedding'
  | 'vector_store'
  | 'data_loader';

// @xyflow/react 요구: data는 Record<string, unknown> 확장 필요
export interface ChatInputData extends Record<string, unknown> {
  label: string;
  placeholder?: string;
}

export interface TextInputData extends Record<string, unknown> {
  label: string;
  value: string;
}

export interface ChatOutputData extends Record<string, unknown> {
  label: string;
}

export interface TextOutputData extends Record<string, unknown> {
  label: string;
}

export interface PromptData extends Record<string, unknown> {
  label: string;
  template: string;
  variables: string[];
}

export interface AgentData extends Record<string, unknown> {
  label: string;
  modelName: string;
  instructions: string;
  tools: string[];
}

export interface EmbeddingData extends Record<string, unknown> {
  label: string;
  model: string;
}

export interface VectorStoreData extends Record<string, unknown> {
  label: string;
  host: string;
  collection: string;
}

export interface DataLoaderData extends Record<string, unknown> {
  label: string;
}

export type NodeData =
  | ChatInputData
  | TextInputData
  | ChatOutputData
  | TextOutputData
  | PromptData
  | AgentData
  | EmbeddingData
  | VectorStoreData
  | DataLoaderData;

// ReactFlow Node 타입
export type WorkflowNode = Node<NodeData, NodeType>;

// ReactFlow Edge 타입
export type WorkflowEdge = Edge;

// 노드 타입 메타 정보
export interface NodeTypeMeta {
  label: string;
  color: string;
  icon: string;
  category: NodeCategory;
  description: string;
  inputs: string[];
  outputs: string[];
}

export type NodeCategory =
  | 'input'
  | 'output'
  | 'prompt'
  | 'agent'
  | 'data'
  | 'processing'
  | 'vector'
  | 'embedding';

export const NODE_TYPE_META: Record<NodeType, NodeTypeMeta> = {
  chat_input: {
    label: '채팅 입력',
    color: '#6366f1',
    icon: '💬',
    category: 'input',
    description: '채팅 인터페이스에서 사용자 입력 수신',
    inputs: [],
    outputs: ['Message'],
  },
  text_input: {
    label: '텍스트 입력',
    color: '#8b5cf6',
    icon: '📝',
    category: 'input',
    description: '정적 텍스트 값 입력',
    inputs: [],
    outputs: ['Message'],
  },
  chat_output: {
    label: '채팅 출력',
    color: '#ef4444',
    icon: '💭',
    category: 'output',
    description: '채팅 UI로 결과 출력',
    inputs: ['Message'],
    outputs: [],
  },
  text_output: {
    label: '텍스트 출력',
    color: '#f59e0b',
    icon: '📄',
    category: 'output',
    description: '텍스트 형태로 결과 표시',
    inputs: ['Text'],
    outputs: [],
  },
  prompt: {
    label: '프롬프트',
    color: '#0ea5e9',
    icon: '📋',
    category: 'prompt',
    description: 'Jinja2 스타일 템플릿 기반 프롬프트',
    inputs: [],
    outputs: ['Prompt Message'],
  },
  agent: {
    label: 'Polaris 에이전트',
    color: '#10b981',
    icon: '🤖',
    category: 'agent',
    description: 'LangChain 기반 AI 에이전트',
    inputs: ['Input'],
    outputs: ['Response'],
  },
  embedding: {
    label: 'KR-SBERT',
    color: '#ec4899',
    icon: '🔤',
    category: 'embedding',
    description: '한국어 임베딩 생성',
    inputs: ['Text'],
    outputs: ['Embedding'],
  },
  vector_store: {
    label: 'Milvus 벡터스토어',
    color: '#14b8a6',
    icon: '🗄️',
    category: 'vector',
    description: 'Milvus 벡터 DB 연결',
    inputs: ['Embedding'],
    outputs: ['Results'],
  },
  data_loader: {
    label: '데이터 로더',
    color: '#f97316',
    icon: '💾',
    category: 'data',
    description: '외부 데이터 소스 연결',
    inputs: [],
    outputs: ['Data'],
  },
};

export const NODE_CATEGORY_LABELS: Record<NodeCategory, string> = {
  input: '📦 입력 모듈',
  output: '📤 출력 모듈',
  prompt: '📋 프롬프트',
  agent: '🤖 에이전트',
  data: '💾 데이터',
  processing: '⚙️ 프로세싱',
  vector: '🗄️ 벡터스토어',
  embedding: '🔤 임베딩',
};
