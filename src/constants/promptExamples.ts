export interface PromptExample {
  id: string
  title: string
  prompt: string
}

export const PROMPT_EXAMPLES: PromptExample[] = [
  {
    id: 'self-awareness',
    title: '모델의 자기인식',
    prompt:
      '기업의 인사(HR) 부서를 위한 AI 업무비서를 구축하려고 합니다. AI 모델로서 귀하의 강점을 활용하여 가장 효과적인 구현 전략을 제안해 주세요.',
  },
  {
    id: 'rag-spec',
    title: 'RAG 기술명세서',
    prompt:
      'React + Vite 기반으로 조직용 RAG 챗봇을 구현하려고 합니다. 프로젝트 폴더 구조, API 설계, TypeScript 인터페이스, 구현 순서를 포함한 기술명세서를 작성해 주세요.',
  },
  {
    id: 'complex-reference',
    title: '복잡한 개념참조',
    prompt:
      'Claude’s Constitution 문서를 분석하여 핵심 내용을 요약하고, 사용자들이 가장 자주 질문할 만한 내용을 FAQ 형식으로 정리한 뒤 개선이 필요한 부분까지 제안해 주세요.\nhttps://www.anthropic.com/constitution',
  },
  {
    id: 'multi-requirements',
    title: '다양한 요구반영',
    prompt:
      "AI 입문자를 대상으로 'RAG와 AI 에이전트의 차이'를 이해하기 쉽게 설명해 주세요. 실생활 비유, 단계별 그림 설명, 발표 슬라이드 구성, 실습 아이디어까지 포함해 주세요.",
  },
  {
    id: 'latest-info',
    title: '최신성 정보참조',
    prompt:
      '2026년 기준 가장 많이 활용되는 RAG 프레임워크와 AI 에이전트 프레임워크를 조사하여 기능, 장단점, 사용 사례를 비교하고 신뢰할 수 있는 출처를 함께 제시해 주세요.',
  },
]
