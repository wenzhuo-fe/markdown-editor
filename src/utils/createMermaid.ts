

// 反引号围栏：String.fromCharCode(96) 就是 ` 这个字符
const F = String.fromCharCode(96).repeat(3);


export const diagramTemplates: Record<string, string> = {
  flowchart: F + 'mermaid\nflowchart TD\n  A[开始] --> B{条件?}\n  B -- 是 --> C[操作]\n  B -- 否 --> D[结束]\n' + F,
  sequence: F + 'mermaid\nsequenceDiagram\n  participant 用户\n  participant 系统\n  用户->>系统: 请求\n  系统-->>用户: 响应\n' + F,
  gantt: F + 'mermaid\ngantt\n  title 项目计划\n  section 阶段一\n    需求分析 :a1, 2024-01-01, 10d\n    开发 :a2, after a1, 20d\n' + F,
  class: F + 'mermaid\nclassDiagram\n  class Animal {\n    +String name\n    +eat()\n  }\n  Animal <|-- Dog\n' + F,
  state: F + 'mermaid\nstateDiagram-v2\n  [*] --> 空闲\n  空闲 --> 运行: 开始\n  运行 --> [*]: 结束\n' + F,
  pie: F + 'mermaid\npie title 占比\n  "支持" : 60\n  "反对" : 25\n  "弃权" : 15\n' + F,
  er: F + 'mermaid\nerDiagram\n  USER ||--o{ ORDER : 下单\n' + F,
  journey: F + 'mermaid\njourney\n  title 用户旅程\n  section 使用\n    打开页面: 5: 用户\n    插入图表: 4: 用户\n' + F,
};



