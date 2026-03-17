import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { TextInputData } from '../../types/node.types';
import { NODE_TYPE_META } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

export function TextInputNode({ id, data, selected }: NodeProps) {
  const { updateNodeData } = useWorkflowStore();
  const { colors } = useThemeStore();
  const nodeData = data as unknown as TextInputData;
  const meta = NODE_TYPE_META['text_input'];

  return (
    <BaseNode id={id} type="text_input" meta={meta} selected={!!selected}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <label style={{ fontSize: 11, color: colors.textSub }}>텍스트 값</label>
        <textarea
          className="nodrag"
          value={nodeData.value || ''}
          onChange={(e) => updateNodeData(id, { value: e.target.value })}
          placeholder="텍스트를 입력하세요..."
          rows={3}
          style={{
            background: colors.bgInput,
            border: `1px solid ${colors.border}`,
            borderRadius: 6,
            padding: '6px 10px',
            color: colors.textPrimary,
            fontSize: 12,
            outline: 'none',
            width: '100%',
            resize: 'vertical',
            fontFamily: "'Noto Sans KR', sans-serif",
            transition: 'border-color 0.15s',
          }}
          onFocus={(e) => (e.target.style.borderColor = meta.color)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />
      </div>
    </BaseNode>
  );
}
