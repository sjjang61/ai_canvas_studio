import { useState } from 'react';
import { useWorkflowStore } from '../../stores/workflowStore';
import { useThemeStore } from '../../stores/themeStore';

interface Props {
  onPlayground: () => void;
}

export function WorkflowToolbar({ onPlayground }: Props) {
  const { workflowName, setWorkflowName, saveWorkflow, nodes, edges } = useWorkflowStore();
  const { mode, colors, toggle } = useThemeStore();
  const [isEditingName, setIsEditingName] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = () => {
    saveWorkflow();
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  const handleDeploy = () => {
    alert('배포 기능은 Phase 3에서 구현 예정입니다.');
  };

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        height: 52,
        background: colors.bgPanel,
        borderBottom: `1px solid ${colors.border}`,
        flexShrink: 0,
        zIndex: 10,
        transition: 'background 0.2s, border-color 0.2s',
      }}
    >
      {/* 왼쪽: 로고 + 프로젝트 이름 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* 로고 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #6366f1, #10b981)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            ✦
          </div>
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: colors.textBright,
              letterSpacing: '-0.3px',
            }}
          >
            Polaris
          </span>
          <span
            style={{
              fontSize: 10,
              padding: '2px 6px',
              borderRadius: 4,
              background: '#6366f120',
              color: '#6366f1',
              fontWeight: 600,
            }}
          >
            Studio
          </span>
        </div>

        <div style={{ width: 1, height: 20, background: colors.border }} />

        {/* 워크플로우 이름 */}
        {isEditingName ? (
          <input
            autoFocus
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
            style={{
              background: colors.bgNode,
              border: '1px solid #6366f1',
              borderRadius: 6,
              padding: '4px 10px',
              color: colors.textBright,
              fontSize: 13,
              outline: 'none',
              minWidth: 160,
            }}
          />
        ) : (
          <button
            onClick={() => setIsEditingName(true)}
            title="클릭하여 이름 수정"
            style={{
              background: 'transparent',
              border: 'none',
              color: colors.textBright,
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 6,
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = colors.bgHover)}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = 'transparent')}
          >
            {workflowName}
            <span style={{ color: colors.textMuted, marginLeft: 6, fontSize: 11 }}>✎</span>
          </button>
        )}

        {/* 버전 뱃지 */}
        <span
          style={{
            fontSize: 10,
            padding: '2px 8px',
            borderRadius: 4,
            background: colors.bgNode,
            color: colors.textSub,
            border: `1px solid ${colors.border}`,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          v1 · draft
        </span>
      </div>

      {/* 오른쪽: 액션 버튼 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* 노드/엣지 카운터 */}
        <span style={{ fontSize: 11, color: colors.textSub, marginRight: 8 }}>
          {nodes.length} nodes · {edges.length} edges
        </span>

        {/* 테마 토글 버튼 */}
        <button
          onClick={toggle}
          title={mode === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
          style={{
            padding: '6px 10px',
            borderRadius: 6,
            border: `1px solid ${colors.border}`,
            background: colors.bgNode,
            color: colors.textPrimary,
            fontSize: 14,
            cursor: 'pointer',
            transition: 'all 0.2s',
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = colors.bgHover;
            el.style.borderColor = colors.borderHover;
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = colors.bgNode;
            el.style.borderColor = colors.border;
          }}
        >
          {mode === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: `1px solid ${colors.border}`,
            background: savedFeedback ? '#10b98120' : 'transparent',
            color: savedFeedback ? '#10b981' : colors.textPrimary,
            fontSize: 12,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (!savedFeedback) {
              const el = e.currentTarget as HTMLElement;
              el.style.background = colors.bgHover;
              el.style.color = colors.textBright;
            }
          }}
          onMouseLeave={(e) => {
            if (!savedFeedback) {
              const el = e.currentTarget as HTMLElement;
              el.style.background = 'transparent';
              el.style.color = colors.textPrimary;
            }
          }}
        >
          {savedFeedback ? '✓ 저장됨' : '저장'}
        </button>

        {/* Playground 버튼 */}
        <button
          onClick={onPlayground}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: '1px solid #6366f140',
            background: '#6366f115',
            color: '#6366f1',
            fontSize: 12,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = '#6366f125';
            el.style.borderColor = '#6366f160';
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = '#6366f115';
            el.style.borderColor = '#6366f140';
          }}
        >
          ▷ Playground
        </button>

        {/* 운영 배포 버튼 */}
        <button
          onClick={handleDeploy}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: 'none',
            background: 'linear-gradient(135deg, #6366f1, #10b981)',
            color: '#fff',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.opacity = '0.85')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.opacity = '1')}
        >
          운영 배포
        </button>
      </div>
    </header>
  );
}
