/**
 * 实验版本 v3 - 工具定义的纠结
 * 
 * 一开始我以为工具定义用 JSON Schema，结果发现 MCP 有自己的格式。
 * 后来又发现其实和 JSON Schema 差不多，但是有些字段名不一样。
 * 
 * 纠结点 1：inputSchema vs parameters
 * 有些版本用 parameters，有些用 inputSchema
 * 最后发现 MCP spec 用的是 inputSchema
 * 
 * 纠结点 2：zod 要不要用？
 * 本来想直接用 zod 定义然后转 JSON Schema，
 * 但后来发现直接写对象更简单，反正工具不多。
 * 
 * 纠结点 3：工具描述怎么写？
 * 描述会影响 LLM 选择工具的效果，
 * 但我也不知道 AI 怎么理解这些描述...
 */

// 最初的尝试（太繁琐）
const oldWay = {
  name: 'read_file',
  parameters: {  // ❌ 错误，应该是 inputSchema
    type: 'object',
    properties: {
      path: { type: 'string' }
    }
  }
};

// 修正后的版本
const newWay = {
  name: 'read_file',
  description: '读取文件内容',  // 必须写，不然 LLM 不知道怎么用
  inputSchema: {  // ✅ 正确
    type: 'object',
    properties: {
      path: {
        type: 'string',
        description: '文件路径'  // 也要写，帮助 AI 理解
      }
    },
    required: ['path']
  }
};

console.log('工具定义看似简单，但要让 AI 理解得好还是得琢磨');
console.log('描述写得越清楚，LLM 调用越准确');
