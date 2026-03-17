import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { ChatInputData } from '../../types/node.types';
import { NODE_TYPE_META } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

export function ChatInputNode({ id, data, selected }: NodeProps) {
  const { updateNodeData } = useWorkflowStore();
  const { colors } = useThemeStore();
  const nodeData = data as unknown as ChatInputData;
  const meta = NODE_TYPE_META['chat_input'];

  return (
    <BaseNode id={id} type="chat_input" meta={meta} selected={!!selected}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontSize: 11, color: colors.textSub }}>Placeholder</label>
        <input
          className="nodrag"
          value={nodeData.placeholder || ''}
          onChange={(e) => updateNodeData(id, { placeholder: e.target.value })}
          placeholder="메시지를 입력하세요..."
          style={{
            background: colors.bgInput,
            border: `1px solid ${colors.border}`,
            borderRadius: 6,
            padding: '6px 10px',
            color: colors.textPrimary,
            fontSize: 12,
            outline: 'none',
            width: '100%',
            transition: 'border-color 0.15s',
          }}
          onFocus={(e) => (e.target.style.borderColor = meta.color)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />
      </div>
    </BaseNode>
  );
}
