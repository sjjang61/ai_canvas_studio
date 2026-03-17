# CLAUDE.md — Workflow Builder System (Polaris.Studio Style)

## 프로젝트 개요

n8n과 유사한 **비주얼 워크플로우 빌더** 시스템. 노드 기반의 드래그앤드롭 캔버스에서 LLM, 에이전트, 입출력 컴포넌트를 연결하여 AI 자동화 파이프라인을 구성하는 플랫폼.

---

## 기술 스택

### Frontend
- **Framework**: React 18 + TypeScript
- **Canvas / Flow**: **Native SVG + React Hooks** — 외부 라이브러리 없이 자체 구현 (추후 규모 확장 시 `reactflow` 전환 가능)
- **State Management**: Zustand (워크플로우 전역 상태)
- **Styling**: Inline styles (CSS-in-JS 방식, 다크 테마 고정)
- **Font**: Noto Sans KR (한국어) + JetBrains Mono (코드/ID)
- **Build**: Vite

### Backend
- **API Server**: FastAPI (Python)
- **Task Queue**: Celery + Redis (워크플로우 실행 비동기 처리)
- **DB**: MySQL (워크플로우 메타데이터, 버전 관리)
- **Object Storage**: MinIO (워크플로우 설정, 파일 첨부)
- **Vector DB**: Milvus (임베딩 기반 컴포넌트 검색)

### AI / LLM
- **LLM**: Azure OpenAI (GPT-4.1 등), Gemini
- **Agent Framework**: LangChain / LangGraph
- **Embedding**: KR-SBERT (한국어 처리)

---

## 디렉토리 구조

```
project-root/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── canvas/
│   │   │   │   └── WorkflowCanvas.jsx   # ✅ 구현완료 — SVG 기반 캔버스 메인
│   │   │   │                            #    (패닝/줌/드래그/연결/삭제 포함)
│   │   │   ├── nodes/                   # 노드 타입별 SVG 컴포넌트
│   │   │   │   └── WorkflowNode.jsx     # ✅ WorkflowCanvas 내 인라인 구현
│   │   │   ├── sidebar/                 # 컴포넌트 패널 (사이드바)
│   │   │   └── toolbar/                 # 상단 버전/배포 툴바
│   │   ├── stores/
│   │   │   ├── workflowStore.ts          # 노드/엣지 상태
│   │   │   └── executionStore.ts         # 실행 상태
│   │   ├── hooks/
│   │   │   ├── useWorkflow.ts
│   │   │   └── useExecution.ts
│   │   └── types/
│   │       ├── node.types.ts
│   │       └── workflow.types.ts
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── workflows.py      # CRUD
│   │   │   ├── executions.py     # 실행 트리거
│   │   │   └── components.py     # 컴포넌트 메타
│   │   ├── core/
│   │   │   ├── engine/
│   │   │   │   ├── executor.py   # DAG 기반 실행 엔진
│   │   │   │   ├── resolver.py   # 노드 의존성 해석
│   │   │   │   └── context.py    # 실행 컨텍스트
│   │   │   └── nodes/            # 노드 타입 구현체
│   │   │       ├── base.py
│   │   │       ├── prompt.py
│   │   │       ├── agent.py
│   │   │       └── io.py
│   │   ├── models/               # SQLAlchemy ORM
│   │   ├── tasks/                # Celery tasks
│   │   └── services/
│   │       ├── llm_service.py
│   │       └── storage_service.py
│
└── docker-compose.yml
```

---

## 핵심 데이터 모델

### Workflow (워크플로우)
```typescript
interface Workflow {
  id: string;
  project_id: string;
  name: string;
  version: string;          // "v1", "v2"
  status: "draft" | "active" | "archived";
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  created_at: string;
  updated_at: string;
}
```

### WorkflowNode (노드)
```typescript
interface WorkflowNode {
  id: string;
  type: NodeType;           // 아래 노드 타입 참조
  position: { x: number; y: number };
  data: NodeData;           // 노드별 설정값
}

type NodeType =
  | "prompt"
  | "agent"
  | "text_input"
  | "chat_input"
  | "text_output"
  | "chat_output"
  | "embedding"
  | "vector_store"
  | "data_loader";
```

### WorkflowEdge (엣지/연결선)
```typescript
interface WorkflowEdge {
  id: string;
  source: string;           // source node id
  sourceHandle: string;     // 출력 핸들 이름 (e.g. "Prompt Message")
  target: string;           // target node id
  targetHandle: string;     // 입력 핸들 이름 (e.g. "Input")
}
```

---

## 노드 타입 명세

### 입력 모듈 (Input Modules)
| 타입 | 설명 | 출력 핸들 |
|------|------|-----------|
| `chat_input` | 채팅 인터페이스에서 사용자 입력 수신 | `Message` |
| `text_input` | 정적 텍스트 값 입력 | `Message` |

### 출력 모듈 (Output Modules)
| 타입 | 설명 | 입력 핸들 |
|------|------|-----------|
| `chat_output` | 채팅 UI로 결과 출력 | `Message` |
| `text_output` | 텍스트 형태로 결과 표시 | `Text` |

### 프롬프트 (Prompt)
```
- Template: Jinja2 스타일 템플릿 (동적 변수 {{변수명}} 지원)
- 변수 자동 감지 → 입력 핸들로 노출
- 출력: Prompt Message
```

### Polaris 에이전트 (Agent)
```
- Model Name: gpt-4.1 / gpt-4o 등
- Agent Instructions: 시스템 프롬프트
- Tools: 연결 가능한 도구 목록
- Input: 처리할 메시지
- 출력: Response
```

---

## 워크플로우 실행 엔진

### DAG 실행 방식
```python
# backend/app/core/engine/executor.py 핵심 로직 패턴

class WorkflowExecutor:
    """
    1. 노드/엣지로부터 DAG 구성
    2. 위상 정렬(Topological Sort)로 실행 순서 결정
    3. 병렬 실행 가능한 노드는 asyncio.gather로 동시 처리
    4. 각 노드의 출력을 다음 노드의 입력으로 전달 (컨텍스트 전파)
    """
    async def execute(self, workflow: Workflow, initial_input: dict) -> ExecutionResult:
        dag = self._build_dag(workflow.nodes, workflow.edges)
        execution_order = self._topological_sort(dag)
        context = ExecutionContext(initial_input)

        for node_id in execution_order:
            node = self._get_node(node_id, workflow.nodes)
            handler = NodeHandlerFactory.get(node.type)
            output = await handler.execute(node.data, context)
            context.set_output(node_id, output)

        return context.get_final_output()
```

### 실행 상태 관리
- 실행은 Celery Task로 비동기 처리
- 실행 로그는 Redis에 실시간 저장 (SSE로 프론트에 스트리밍)
- 최종 결과는 MySQL에 저장

---

## API 엔드포인트

```
# 워크플로우 관리
GET    /api/workflows                    # 목록 조회
POST   /api/workflows                    # 생성
GET    /api/workflows/{id}               # 상세 조회
PUT    /api/workflows/{id}               # 수정 (노드/엣지 저장)
DELETE /api/workflows/{id}               # 삭제

# 버전 관리
GET    /api/workflows/{id}/versions      # 버전 목록
POST   /api/workflows/{id}/versions      # 새 버전 생성
PUT    /api/workflows/{id}/deploy        # 운영 배포

# 실행
POST   /api/workflows/{id}/execute       # 즉시 실행
GET    /api/executions/{exec_id}         # 실행 상태 조회
GET    /api/executions/{exec_id}/logs    # 실행 로그 (SSE)

# Playground
POST   /api/workflows/{id}/playground    # 테스트 실행
```

---

## 프론트엔드 구현 패턴

> ✅ **WorkflowCanvas.jsx** 로 1차 구현 완료 (2024-02 기준)
> 파일 위치: `frontend/src/components/canvas/WorkflowCanvas.jsx`

### 캔버스 아키텍처 — Native SVG 방식

외부 라이브러리 없이 React + SVG만으로 전체 캔버스 구현.
`<svg>` 내부에 `<g transform="translate/scale">` 으로 뷰포트 변환을 처리한다.

```
SVG (전체 캔버스 루트)
└── <g transform="translate(x,y) scale(s)">   ← 뷰포트 변환
    ├── <defs><pattern id="grid" .../></defs>  ← 도트 그리드 배경
    ├── Edge 렌더링 (bezier curve)
    │   ├── <path> 클릭 투명 영역 (삭제용)
    │   ├── <path> 실제 베지어 곡선
    │   └── <circle> 흐르는 애니메이션 점 (animateMotion)
    ├── 연결 중 미리보기 엣지 (dashed)
    └── WorkflowNode 컴포넌트들
        ├── <rect> 노드 바디
        ├── <rect> 헤더 (색상 오버레이)
        ├── <rect> 좌측 색상 바 (노드 타입 색상)
        ├── 핸들 행들 (입력/출력)
        │   ├── <circle> 핸들 (클릭 투명 + 실제 시각)
        │   └── <text> 핸들 이름
        └── <text> 타입 뱃지
```

### 좌표 변환

SVG 클라이언트 좌표 → 캔버스 월드 좌표 변환:
```javascript
const svgPoint = (clientX, clientY) => {
  const rect = svgRef.current.getBoundingClientRect();
  return {
    x: (clientX - rect.left - transform.x) / transform.scale,
    y: (clientY - rect.top  - transform.y) / transform.scale,
  };
};
```

### 줌 (마우스 포인터 기준)
```javascript
const onWheel = (e) => {
  const delta = e.deltaY > 0 ? 0.9 : 1.1;
  const newScale = clamp(transform.scale * delta, 0.2, 3);
  const ratio = newScale / transform.scale;
  setTransform({
    x: mx - ratio * (mx - transform.x),  // 마우스 위치 기준 줌
    y: my - ratio * (my - transform.y),
    scale: newScale,
  });
};
```

### 엣지 렌더링 — 3차 베지어 곡선
```javascript
function bezierPath(x1, y1, x2, y2) {
  const cx = (x1 + x2) / 2;
  return `M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}`;
}
```

### 노드 연결 흐름
```
1. 출력 핸들 onMouseDown  → connectingFrom 상태 설정
2. onMouseMove            → mousePos 업데이트, 미리보기 엣지 렌더
3. 입력 핸들 onMouseUp    → 엣지 생성 후 connectingFrom 초기화
```

### 노드 타입 정의 구조
```javascript
const NODE_TYPES = {
  chat_input: {
    label: "채팅 입력",
    color: "#6366f1",       // 노드 테마 컬러 (헤더, 핸들, 엣지에 사용)
    icon: "💬",
    category: "input",
    outputs: ["Message"],   // 출력 핸들 목록 (순서 = 렌더 순서)
    inputs: [],             // 입력 핸들 목록
  },
  // ...
};
```

### UI 컴포넌트 구조
```
<App>
├── 상단 툴바 (프로젝트명, Playground, 배포 버튼)
├── 사이드바 (접기/펼치기 가능)
│   └── 노드 타입 목록 (클릭 시 캔버스 중앙에 추가)
├── 캔버스 영역
│   ├── SVG 캔버스 (메인)
│   ├── 줌 컨트롤 버튼 (+/−/리셋)
│   ├── 스케일 표시 (좌하단)
│   ├── 노드/엣지 카운터 (우상단)
│   ├── 선택 노드 정보 패널 (하단 중앙)
│   └── 연결 중 힌트 메시지 (상단 중앙)
└── 컨텍스트 메뉴 (우클릭 → 삭제/복제)
```

### 디자인 시스템

| 항목 | 값 |
|------|-----|
| 배경 | `#0f1117` |
| 패널/사이드바 | `#13161f` |
| 노드 바디 | `#1a1d2e` |
| 보더 | `#2d3148` |
| 텍스트 기본 | `#94a3b8` |
| 텍스트 서브 | `#64748b` |
| 폰트 | Noto Sans KR + JetBrains Mono |
| 노드 크기 | 너비 200px, 헤더 40px, 핸들 행 28px |

### 노드 타입별 색상
| 타입 | 색상 |
|------|------|
| chat_input | `#6366f1` (인디고) |
| text_input | `#8b5cf6` (퍼플) |
| prompt | `#0ea5e9` (스카이) |
| agent | `#10b981` (에메랄드) |
| text_output | `#f59e0b` (앰버) |
| chat_output | `#ef4444` (레드) |
| embedding | `#ec4899` (핑크) |
| vector_store | `#14b8a6` (틸) |

### 인터랙션 동작 정리
| 동작 | 방법 |
|------|------|
| 패닝 | 빈 캔버스 클릭 + 드래그 |
| 줌 인/아웃 | 마우스 휠 또는 +/− 버튼 |
| 뷰 리셋 | ⊡ 버튼 |
| 노드 이동 | 노드 클릭 + 드래그 |
| 노드 추가 | 사이드바 항목 클릭 |
| 엣지 연결 | 출력 핸들 드래그 → 입력 핸들 드롭 |
| 엣지 삭제 | 엣지 클릭 |
| 노드 삭제 | 우클릭 메뉴 또는 하단 패널 삭제 버튼 |
| 노드 복제 | 우클릭 → 복제 |

### Zustand 워크플로우 스토어 (향후 분리 예정)
```typescript
interface WorkflowStore {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  transform: { x: number; y: number; scale: number };
  selectedNodeId: string | null;

  addNode: (type: NodeType, position: XYPosition) => void;
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  removeNode: (nodeId: string) => void;
  removeEdge: (edgeId: string) => void;
  saveWorkflow: () => Promise<void>;
}
```

---

## 컴포넌트 사이드바 구조

스크린샷 기준 사이드바 카테고리:
```
📦 입력모듈
  - 채팅 입력
  - 텍스트 입력

📤 출력모듈
  - 채팅 출력
  - 텍스트 출력

📋 프롬프트
  - 프롬프트

💾 데이터
  - (데이터 소스 연결)

⚙️ 프로세싱
  - (변환, 파싱 등)

🗄️ 벡터스토어
  - Milvus 연결

🔤 임베딩
  - KR-SBERT

🤖 에이전트
  - Polaris 에이전트
```

---

## 빠른 시작

```bash
# 1. Vite + React 프로젝트 생성
npm create vite@latest workflow-builder -- --template react
cd workflow-builder
npm install

# 2. WorkflowCanvas.jsx 배치
cp WorkflowCanvas.jsx src/components/canvas/WorkflowCanvas.jsx

# 3. src/App.jsx에서 import
# import WorkflowCanvas from './components/canvas/WorkflowCanvas'
# export default function App() { return <WorkflowCanvas /> }

# 4. 실행
npm run dev
```

> **별도 라이브러리 설치 불필요** — React 기본 훅(useState, useRef, useCallback, useEffect)만 사용

---



```
워크플로우 라이프사이클:
  draft → 작업중(v1) → 운영 배포

- 버전은 immutable snapshot으로 저장
- "운영 전환" 버튼 클릭 시 해당 버전이 API로 서빙
- Playground: 운영 배포 없이 현재 버전 테스트 가능
```

---

## 개발 우선순위 (로드맵)

### Phase 1 — 기본 캔버스 ✅ 완료
- [x] SVG 기반 커스텀 캔버스 구현 (`WorkflowCanvas.jsx`)
- [x] 노드 드래그앤드롭, 연결선 처리
- [x] 사이드바 컴포넌트 패널 (접기/펼치기)
- [x] 줌 (마우스 휠 + 버튼), 패닝, 뷰 리셋
- [x] 엣지 연결/삭제, 흐르는 애니메이션
- [x] 컨텍스트 메뉴 (삭제/복제)
- [ ] 워크플로우 저장/불러오기 API 연동

### Phase 2 — 핵심 노드 구현
- [ ] Prompt 노드 (템플릿 + 동적 변수)
- [ ] Agent 노드 (LangChain 기반)
- [ ] 입출력 노드 (Chat / Text)
- [ ] 실행 엔진 (DAG executor)

### Phase 3 — 실행 인프라
- [ ] Celery 비동기 실행
- [ ] 실시간 로그 스트리밍 (SSE)
- [ ] Playground 모드
- [ ] 버전 관리 & 운영 배포

### Phase 4 — 고급 기능
- [ ] 벡터스토어 / 임베딩 노드
- [ ] 조건 분기 노드 (If/Switch)
- [ ] 외부 API 호출 노드
- [ ] 스케줄 실행 (Cron 표현식)

---

## 코딩 컨벤션

- **노드 구현**: 각 노드는 `BaseNode` 클래스를 상속하여 `execute()` 메서드 구현
- **핸들 네이밍**: 스크린샷 기준 영문 소문자 snake_case (`prompt_message`, `response`)
- **에러 처리**: 노드 실행 실패 시 `NodeExecutionError`를 raise하고 실행 컨텍스트에 기록
- **타입 안전성**: 모든 노드 데이터는 Pydantic 모델(백엔드) / TypeScript 인터페이스(프론트) 정의 필수

---

## 환경 변수

```env
# Backend
DATABASE_URL=mysql+asyncmy://user:pass@localhost:3306/workflow_db
REDIS_URL=redis://localhost:6379/0
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MILVUS_HOST=localhost
MILVUS_PORT=19530

# LLM
AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com/
AZURE_OPENAI_API_KEY=your_key
AZURE_OPENAI_DEPLOYMENT=gpt-4.1

# Frontend
VITE_API_BASE_URL=http://localhost:8000
```