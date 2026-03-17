import { useState } from 'react';
import type { NodeType, NodeCategory } from '../../types/node.types';
import { NODE_TYPE_META, NODE_CATEGORY_LABELS } from '../../types/node.types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

const SIDEBAR_NODES: { type: NodeType; category: NodeCategory }[] = [
  { type: 'chat_input', category: 'input' },
  { type: 'text_input', category: 'input' },
  { type: 'chat_output', category: 'output' },
  { type: 'text_output', category: 'output' },
  { type: 'prompt', category: 'prompt' },
  { type: 'agent', category: 'agent' },
  { type: 'embedding', category: 'embedding' },
  { type: 'vector_store', category: 'vector' },
  { type: 'data_loader', category: 'data' },
];

const CATEGORY_ORDER: NodeCategory[] = [
  'input',
  'output',
  'prompt',
  'agent',
  'data',
  'processing',
  'vector',
  'embedding',
];

const groupedNodes = CATEGORY_ORDER.reduce<Record<NodeCategory, NodeType[]>>(
  (acc, cat) => {
    acc[cat] = SIDEBAR_NODES.filter((n) => n.category === cat).map((n) => n.type);
    return acc;
  },
  {} as Record<NodeCategory, NodeType[]>
);

interface Props {
  collapsed: boolean;
  onToggle: () => void;
}

export function ComponentSidebar({ collapsed, onToggle }: Props) {
  const { addNode } = useWorkflowStore();
  const { colors } = useThemeStore();
  const [expandedCategories, setExpandedCategories] = useState<Set<NodeCategory>>(
    new Set(CATEGORY_ORDER)
  );
  const [search, setSearch] = useState('');

  const toggleCategory = (cat: NodeCategory) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const handleAddNode = (type: NodeType) => {
    addNode(type, { x: 400 + Math.random() * 100, y: 200 + Math.random() * 100 });
  };

  const handleDragStart = (e: React.DragEvent, type: NodeType) => {
    e.dataTransfer.setData('application/polaris-node-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const filteredNodes = (nodes: NodeType[]) => {
    if (!search) return nodes;
    return nodes.filter((type) =>
      NODE_TYPE_META[type].label.toLowerCase().includes(search.toLowerCase())
    );
  };

  return (
    <aside
      style={{
        width: collapsed ? 48 : 240,
        minWidth: collapsed ? 48 : 240,
        background: colors.bgPanel,
        borderRight: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s ease, min-width 0.2s ease, background 0.2s, border-color 0.2s',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* 사이드바 헤더 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: '14px 12px',
          borderBottom: `1px solid ${colors.border}`,
          minHeight: 52,
        }}
      >
        {!collapsed && (
          <span style={{ fontSize: 13, fontWeight: 600, color: colors.textBright, letterSpacing: '0.5px' }}>
            컴포넌트
          </span>
        )}
        <button
          onClick={onToggle}
          title={collapsed ? '사이드바 열기' : '사이드바 닫기'}
          style={{
            background: 'transparent',
            border: 'none',
            color: colors.textSub,
            cursor: 'pointer',
            padding: 4,
            borderRadius: 4,
            fontSize: 16,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = colors.textPrimary)}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = colors.textSub)}
        >
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* 검색 */}
          <div style={{ padding: '10px 12px', borderBottom: `1px solid ${colors.border}` }}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="컴포넌트 검색..."
              style={{
                width: '100%',
                background: colors.bgInput,
                border: `1px solid ${colors.border}`,
                borderRadius: 6,
                padding: '6px 10px',
                color: colors.textPrimary,
                fontSize: 12,
                outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
              onBlur={(e) => (e.target.style.borderColor = colors.border)}
            />
          </div>

          {/* 노드 카테고리 목록 */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            {CATEGORY_ORDER.map((cat) => {
              const nodes = filteredNodes(groupedNodes[cat] || []);
              if (nodes.length === 0) return null;
              const isExpanded = expandedCategories.has(cat);

              return (
                <div key={cat}>
                  {/* 카테고리 헤더 */}
                  <button
                    onClick={() => toggleCategory(cat)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 14px',
                      background: 'transparent',
                      border: 'none',
                      color: colors.textSub,
                      cursor: 'pointer',
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = colors.textPrimary)}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = colors.textSub)}
                  >
                    <span>{NODE_CATEGORY_LABELS[cat]}</span>
                    <span style={{ fontSize: 10 }}>{isExpanded ? '▾' : '▸'}</span>
                  </button>

                  {/* 노드 아이템 */}
                  {isExpanded &&
                    nodes.map((type) => {
                      const m = NODE_TYPE_META[type];
                      return (
                        <div
                          key={type}
                          draggable
                          onDragStart={(e) => handleDragStart(e, type)}
                          onClick={() => handleAddNode(type)}
                          title={m.description}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            padding: '8px 14px 8px 20px',
                            cursor: 'grab',
                            borderLeft: '3px solid transparent',
                            transition: 'all 0.1s',
                          }}
                          onMouseEnter={(e) => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.background = colors.bgHover;
                            el.style.borderLeftColor = m.color;
                          }}
                          onMouseLeave={(e) => {
                            const el = e.currentTarget as HTMLElement;
                            el.style.background = 'transparent';
                            el.style.borderLeftColor = 'transparent';
                          }}
                        >
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              background: m.color,
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, color: colors.textPrimary, fontWeight: 500 }}>
                              {m.label}
                            </div>
                            <div
                              style={{
                                fontSize: 10,
                                color: colors.textMuted,
                                fontFamily: "'JetBrains Mono', monospace",
                                marginTop: 1,
                              }}
                            >
                              {type}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>

          {/* 하단 안내 */}
          <div
            style={{
              padding: '10px 14px',
              borderTop: `1px solid ${colors.border}`,
              color: colors.textMuted,
              fontSize: 10,
              lineHeight: 1.5,
            }}
          >
            클릭하거나 캔버스로 드래그하여 추가
          </div>
        </>
      )}
    </aside>
  );
}
