import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeType, NodeTypeMeta } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

interface BaseNodeProps {
  id: string;
  type: NodeType;
  meta: NodeTypeMeta;
  selected: boolean;
  children?: React.ReactNode;
}

export function BaseNode({ id, type, meta, selected, children }: BaseNodeProps) {
  const { removeNode, duplicateNode } = useWorkflowStore();
  const { colors } = useThemeStore();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeNode(id);
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    duplicateNode(id);
  };

  return (
    <div
      style={{
        background: colors.bgNode,
        border: `1px solid ${selected ? meta.color : colors.border}`,
        borderRadius: 10,
        minWidth: 220,
        boxShadow: selected
          ? `0 0 0 2px ${meta.color}40, 0 4px 24px rgba(0,0,0,0.25)`
          : '0 2px 12px rgba(0,0,0,0.15)',
        transition: 'box-shadow 0.15s, border-color 0.15s, background 0.2s',
        overflow: 'hidden',
        fontFamily: "'Noto Sans KR', sans-serif",
      }}
    >
      {/* 헤더 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          background: `${meta.color}18`,
          borderBottom: `1px solid ${meta.color}30`,
          minHeight: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 4,
              height: 20,
              borderRadius: 2,
              background: meta.color,
              flexShrink: 0,
            }}
          />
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
              letterSpacing: '0.5px',
            }}
          >
            {type}
          </span>
        </div>

        {/* 액션 버튼 */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={handleDuplicate}
            title="복제"
            style={{
              background: 'transparent',
              border: 'none',
              color: colors.textSub,
              cursor: 'pointer',
              padding: '2px 4px',
              borderRadius: 4,
              fontSize: 12,
              lineHeight: 1,
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = colors.textPrimary)}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = colors.textSub)}
          >
            ⧉
          </button>
          <button
            onClick={handleDelete}
            title="삭제"
            style={{
              background: 'transparent',
              border: 'none',
              color: colors.textSub,
              cursor: 'pointer',
              padding: '2px 4px',
              borderRadius: 4,
              fontSize: 12,
              lineHeight: 1,
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.color = '#ef4444')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.color = colors.textSub)}
          >
            ✕
          </button>
        </div>
      </div>

      {/* 입력 핸들 */}
      {meta.inputs.map((handleName, idx) => (
        <Handle
          key={handleName}
          type="target"
          position={Position.Left}
          id={handleName}
          style={{
            top: `${60 + idx * 28}px`,
            left: -6,
            width: 12,
            height: 12,
            background: meta.color,
            border: `2px solid ${colors.bgNode}`,
            borderRadius: '50%',
          }}
        />
      ))}

      {/* 노드 콘텐츠 */}
      <div style={{ padding: '12px 14px' }}>{children}</div>

      {/* 입력 핸들 레이블 */}
      {meta.inputs.length > 0 && (
        <div style={{ padding: '0 14px 4px' }}>
          {meta.inputs.map((handleName) => (
            <div
              key={handleName}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: 24,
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
              {handleName}
            </div>
          ))}
        </div>
      )}

      {/* 출력 핸들 레이블 */}
      {meta.outputs.length > 0 && (
        <div style={{ padding: '0 14px 8px' }}>
          {meta.outputs.map((handleName) => (
            <div
              key={handleName}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                height: 24,
                color: colors.textSub,
                fontSize: 11,
              }}
            >
              {handleName}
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
          ))}
        </div>
      )}

      {/* 출력 핸들 */}
      {meta.outputs.map((handleName, idx) => (
        <Handle
          key={handleName}
          type="source"
          position={Position.Right}
          id={handleName}
          style={{
            top: `${60 + idx * 28}px`,
            right: -6,
            width: 12,
            height: 12,
            background: meta.color,
            border: `2px solid ${colors.bgNode}`,
            borderRadius: '50%',
          }}
        />
      ))}
    </div>
  );
}
