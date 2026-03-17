import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { NODE_TYPE_META } from '../../types/node.types';

export function TextOutputNode({ id, selected }: NodeProps) {
  const meta = NODE_TYPE_META['text_output'];

  return (
    <BaseNode id={id} type="text_output" meta={meta} selected={!!selected}>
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
        <span style={{ fontSize: 18 }}>📄</span>
        <span>텍스트 형태로 결과 표시</span>
      </div>
    </BaseNode>
  );
}
