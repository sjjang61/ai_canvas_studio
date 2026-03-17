import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NODE_TYPE_META } from '../../types/node.types';

export function ChatOutputNode({ id, selected }: NodeProps) {
  const meta = NODE_TYPE_META['chat_output'];

  return (
    <BaseNode id={id} type="chat_output" meta={meta} selected={!!selected}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '4px 0',
          color: '#64748b',
          fontSize: 12,
        }}
      >
        <span style={{ fontSize: 18 }}>💭</span>
        <span>채팅 UI로 결과 출력</span>
      </div>
    </BaseNode>
  );
}
