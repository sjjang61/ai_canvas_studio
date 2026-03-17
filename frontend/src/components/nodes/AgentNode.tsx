import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AgentData } from '../../types/node.types';
import { NODE_TYPE_META } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

const MODEL_OPTIONS = ['gpt-4.1', 'gpt-4o', 'gpt-4o-mini', 'gemini-1.5-pro'];

export function AgentNode({ id, data, selected }: NodeProps) {
  const { updateNodeData } = useWorkflowStore();
  const { colors } = useThemeStore();
  const nodeData = data as unknown as AgentData;
  const meta = NODE_TYPE_META['agent'];

  return (
    <BaseNode id={id} type="agent" meta={meta} selected={!!selected}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <label style={{ fontSize: 11, color: colors.textSub, display: 'block', marginBottom: 4 }}>
            Model Name
          </label>
          <select
            className="nodrag"
            value={nodeData.modelName}
            onChange={(e) => updateNodeData(id, { modelName: e.target.value })}
            style={{
              background: colors.bgInput,
              border: `1px solid ${colors.border}`,
              borderRadius: 6,
              padding: '6px 10px',
              color: colors.textPrimary,
              fontSize: 12,
              outline: 'none',
              width: '100%',
              cursor: 'pointer',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => (e.target.style.borderColor = meta.color)}
            onBlur={(e) => (e.target.style.borderColor = colors.border)}
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m} value={m} style={{ background: colors.bgPanel }}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: 11, color: colors.textSub, display: 'block', marginBottom: 4 }}>
            Agent Instructions
          </label>
          <textarea
            className="nodrag"
            value={nodeData.instructions}
            onChange={(e) => updateNodeData(id, { instructions: e.target.value })}
            placeholder="You are a helpful assistant."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 4,
              background: `${meta.color}20`,
              color: meta.color,
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {nodeData.modelName}
          </span>
          <span style={{ fontSize: 10, color: colors.textMuted }}>LangChain</span>
        </div>
      </div>
    </BaseNode>
  );
}
