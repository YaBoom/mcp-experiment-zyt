/**
 * 简单测试脚本
 * 
 * 测试 MCP Client-Server 连接
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.resolve(__dirname, '../src/server.js');

async function test() {
  console.log('🧪 测试 MCP 连接...\n');
  
  const transport = new StdioClientTransport({
    command: 'node',
    args: [SERVER_PATH]
  });
  
  const client = new Client(
    { name: 'test-client', version: '0.1.0' },
    { capabilities: {} }
  );
  
  try {
    await client.connect(transport);
    console.log('✅ Client-Server 连接成功');
    
    const tools = await client.listTools();
    console.log(`✅ 发现 ${tools.tools.length} 个工具:`);
    tools.tools.forEach(t => console.log(`   - ${t.name}`));
    
    const info = await client.callTool({
      name: 'get_system_info',
      arguments: {}
    });
    console.log('\n✅ 工具调用测试通过');
    console.log('   系统:', JSON.parse(info.content[0].text).platform);
    
    console.log('\n🎉 所有测试通过！');
  } catch (err) {
    console.error('❌ 测试失败:', err.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

test();
