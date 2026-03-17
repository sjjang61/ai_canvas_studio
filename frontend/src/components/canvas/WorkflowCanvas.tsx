import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ConnectionMode,
  Panel,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { nodeTypes } from '../nodes';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';
import type { NodeType } from '../../types/node.types';
import { NODE_TYPE_META } from '../../types/node.types';

function CanvasInner() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    addNode,
  } = useWorkflowStore();
  const { colors } = useThemeStore();

  const { screenToFlowPosition } = useReactFlow();

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/polaris-node-type') as NodeType;
      if (!type || !NODE_TYPE_META[type]) return;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  return (
    <div ref={reactFlowWrapper} style={{ flex: 1, height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        snapToGrid={true}
        snapGrid={[16, 16]}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={3}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#6366f1', strokeWidth: 2 },
        }}
        style={{ background: colors.canvasBg, transition: 'background 0.2s' }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color={colors.canvasDot}
        />

        <Controls
          position="bottom-right"
          showInteractive={false}
          style={{
            marginBottom: 16,
            marginRight: 16,
            background: colors.bgPanel,
            border: `1px solid ${colors.border}`,
          }}
        />

        <MiniMap
          position="bottom-right"
          style={{
            marginBottom: 80,
            marginRight: 16,
            borderRadius: 8,
            background: colors.bgPanel,
            border: `1px solid ${colors.border}`,
          }}
          nodeColor={(node) => {
            const type = node.type as NodeType;
            return NODE_TYPE_META[type]?.color ?? colors.border;
          }}
          maskColor={colors.minimapMask}
        />

        {nodes.length === 0 && (
          <Panel position="top-center">
            <div
              style={{
                marginTop: 80,
                textAlign: 'center',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3, color: colors.textSub }}>
                ✦
              </div>
              <div style={{ fontSize: 16, color: colors.textSub, fontWeight: 500 }}>
                워크플로우를 시작하세요
              </div>
              <div style={{ fontSize: 12, marginTop: 6, color: colors.textMuted }}>
                왼쪽 사이드바에서 컴포넌트를 드래그하거나 클릭하여 추가
              </div>
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}

export function WorkflowCanvas() {
  return <CanvasInner />;
}
