import { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { WorkflowCanvas } from './components/canvas/WorkflowCanvas';
import { ComponentSidebar } from './components/sidebar/ComponentSidebar';
import { WorkflowToolbar } from './components/toolbar/WorkflowToolbar';
import { useThemeStore } from './stores/themeStore';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { colors } = useThemeStore();

  const handlePlayground = () => {
    alert('Playground 모드는 Phase 3에서 구현 예정입니다.');
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100vw',
        height: '100vh',
        background: colors.bgPrimary,
        overflow: 'hidden',
        transition: 'background 0.2s',
      }}
    >
      <WorkflowToolbar onPlayground={handlePlayground} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <ComponentSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
        />

        <ReactFlowProvider>
          <WorkflowCanvas />
        </ReactFlowProvider>
      </div>
    </div>
  );
}

export default App;
