import { useCallback } from 'react';
import type { NodeProps } from '@xyflow/react';
import { Handle, Position } from '@xyflow/react';
import type { PromptData } from '../../types/node.types';
import { NODE_TYPE_META } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

function extractVariables(template: string): string[] {
  const regex = /\{\{(\w+)\}\}/g;
  const vars: string[] = [];
  let match;
  while ((match = regex.exec(template)) !== null) {
    if (!vars.includes(match[1])) vars.push(match[1]);
  }
  return vars;
}

export function PromptNode({ id, data, selected }: NodeProps) {
  const { updateNodeData } = useWorkflowStore();
  const { colors } = useThemeStore();
  const nodeData = data as unknown as PromptData;
  const meta = NODE_TYPE_META['prompt'];

  const handleTemplateChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const template = e.target.value;
      const variables = extractVariables(template);
      updateNodeData(id, { template, variables });
    },
    [id, updateNodeData]
  );

  return (
    <div
      style={{
        background: colors.bgNode,
        border: `1px solid ${selected ? meta.color : colors.border}`,
        borderRadius: 10,
        minWidth: 260,
        boxShadow: selected
          ? `0 0 0 2px ${meta.color}40, 0 4px 24px rgba(0,0,0,0.25)`
          : '0 2px 12px rgba(0,0,0,0.15)',
        overflow: 'hidden',
        transition: 'box-shadow 0.15s, border-color 0.15s, background 0.2s',
      }}
    >
      {/* 헤더 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: `${meta.color}18`,
          borderBottom: `1px solid ${meta.color}30`,
          minHeight: 40,
        }}
      >
        <div style={{ width: 4, height: 20, borderRadius: 2, background: meta.color }} />
        <span style={{ fontSize: 14, color: colors.textBright, fontWeight: 500 }}>
          {meta.label}
        </span>
        <span
          style={{
            fontSize: 10,
            padding: '2px 6px',
            borderRadius: 4,
            background: `${meta.color}25`,
            color: meta.color,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          prompt
        </span>
      </div>

      {/* 동적 입력 핸들 (변수별) */}
      {nodeData.variables?.map((varName, idx) => (
        <Handle
          key={varName}
          type="target"
          position={Position.Left}
          id={varName}
          style={{
            top: `${80 + idx * 28}px`,
            left: -6,
            width: 12,
            height: 12,
            background: meta.color,
            border: `2px solid ${colors.bgNode}`,
            borderRadius: '50%',
          }}
        />
      ))}

      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <label style={{ fontSize: 11, color: colors.textSub }}>
          Template{' '}
          <span style={{ color: colors.textMuted, marginLeft: 4 }}>
            {'{{변수명}} 으로 동적 변수 사용'}
          </span>
        </label>
        <textarea
          className="nodrag"
          value={nodeData.template}
          onChange={handleTemplateChange}
          placeholder="{{topic}}에 대해 설명해주세요."
          rows={4}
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
            fontFamily: "'JetBrains Mono', monospace",
            transition: 'border-color 0.15s',
          }}
          onFocus={(e) => (e.target.style.borderColor = meta.color)}
          onBlur={(e) => (e.target.style.borderColor = colors.border)}
        />

        {nodeData.variables?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {nodeData.variables.map((v) => (
              <span
                key={v}
                style={{
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 4,
                  background: `${meta.color}20`,
                  color: meta.color,
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        )}

        {nodeData.variables?.map((varName) => (
          <div
            key={varName}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 20,
              color: colors.textSub,
              fontSize: 11,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: meta.color,
                marginRight: 6,
              }}
            />
            {varName}
          </div>
        ))}
      </div>

      {/* 출력 레이블 */}
      <div style={{ padding: '0 14px 8px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 11, color: colors.textSub }}>
          Prompt Message
          <span
            style={{
              display: 'inline-block',
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: meta.color,
              marginLeft: 6,
            }}
          />
        </div>
      </div>

      {/* 출력 핸들 */}
      <Handle
        type="source"
        position={Position.Right}
        id="Prompt Message"
        style={{
          top: '50%',
          right: -6,
          width: 12,
          height: 12,
          background: meta.color,
          border: `2px solid ${colors.bgNode}`,
          borderRadius: '50%',
        }}
      />
    </div>
  );
}
