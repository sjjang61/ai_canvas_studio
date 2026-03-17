import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type XYPosition,
  type Node,
  type Edge,
} from '@xyflow/react';
import type { NodeType, NodeData } from '../types/node.types';
import { NODE_TYPE_META } from '../types/node.types';

// ReactFlow 내부 타입으로 사용하는 alias
export type FlowNode = Node;
export type FlowEdge = Edge;

let nodeIdCounter = 1;
const genId = () => `node_${nodeIdCounter++}`;

function createDefaultNodeData(type: NodeType): NodeData {
  const meta = NODE_TYPE_META[type];
  switch (type) {
    case 'chat_input':
      return { label: meta.label, placeholder: '메시지를 입력하세요...' };
    case 'text_input':
      return { label: meta.label, value: '' };
    case 'chat_output':
      return { label: meta.label };
    case 'text_output':
      return { label: meta.label };
    case 'prompt':
      return { label: meta.label, template: '{{input}}', variables: ['input'] };
    case 'agent':
      return {
        label: meta.label,
        modelName: 'gpt-4.1',
        instructions: 'You are a helpful assistant.',
        tools: [],
      };
    case 'embedding':
      return { label: meta.label, model: 'KR-SBERT' };
    case 'vector_store':
      return { label: meta.label, host: 'localhost', collection: 'default' };
    case 'data_loader':
      return { label: meta.label };
    default:
      return { label: meta.label };
  }
}

interface WorkflowState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedNodeId: string | null;
  workflowName: string;

  // ReactFlow 콜백
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;

  // 커스텀 액션
  addNode: (type: NodeType, position: XYPosition) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  removeNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  setSelectedNode: (nodeId: string | null) => void;
  setWorkflowName: (name: string) => void;

  // 저장/불러오기
  saveWorkflow: () => void;
  loadWorkflow: (nodes: FlowNode[], edges: FlowEdge[]) => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  workflowName: '새 워크플로우',

  onNodesChange: (changes) => {
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
    }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    }));
  },

  onConnect: (connection) => {
    set((state) => ({
      edges: addEdge(
        {
          ...connection,
          type: 'smoothstep',
          animated: true,
          style: { strokeWidth: 2 },
        },
        state.edges
      ),
    }));
  },

  addNode: (type, position) => {
    const meta = NODE_TYPE_META[type];
    const newNode: FlowNode = {
      id: genId(),
      type,
      position,
      data: createDefaultNodeData(type) as Record<string, unknown>,
      style: {
        borderColor: meta.color,
      },
    };
    set((state) => ({ nodes: [...state.nodes, newNode] }));
  },

  updateNodeData: (nodeId, data) => {
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
    }));
  },

  removeNode: (nodeId) => {
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
      selectedNodeId:
        state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  duplicateNode: (nodeId) => {
    const node = get().nodes.find((n) => n.id === nodeId);
    if (!node) return;
    const newNode: FlowNode = {
      ...node,
      id: genId(),
      position: {
        x: node.position.x + 30,
        y: node.position.y + 30,
      },
      selected: false,
    };
    set((state) => ({ nodes: [...state.nodes, newNode] }));
  },

  setSelectedNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  setWorkflowName: (name) => {
    set({ workflowName: name });
  },

  saveWorkflow: () => {
    const { nodes, edges, workflowName } = get();
    const data = { workflowName, nodes, edges, savedAt: new Date().toISOString() };
    localStorage.setItem('polaris_workflow', JSON.stringify(data));
    console.log('워크플로우 저장됨:', data);
  },

  loadWorkflow: (nodes, edges) => {
    set({ nodes, edges });
  },
}));
