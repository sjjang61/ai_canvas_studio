import type { WorkflowNode, WorkflowEdge } from './node.types';

export interface Workflow {
  id: string;
  project_id: string;
  name: string;
  version: string;
  status: 'draft' | 'active' | 'archived';
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  created_at: string;
  updated_at: string;
}

export interface ExecutionLog {
  id: string;
  node_id: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
}

export interface ExecutionResult {
  id: string;
  workflow_id: string;
  status: 'running' | 'success' | 'failed';
  output: Record<string, unknown>;
  logs: ExecutionLog[];
  started_at: string;
  finished_at?: string;
}
