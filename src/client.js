#!/usr/bin/env node
/**
 * MCP Client - 实验性实现
 * 
 * ⚠️ 这只是实验代码！不要用于生产环境
 * 
 * 连接到 MCP Server 并使用工具
 */

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.resolve(__dirname, 'server.js');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => rl.question(prompt, resolve));
}

async function main() {
  console.log('╔════════════════════════════════════════╗');
  console.log('║     MCP Experiment Client v0.1.0       ║');
  console.log('║     ⚠️  实验代码 - 仅供学习测试          ║');
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  
  // 启动 Server 子进程
  console.log('[Client] 启动 MCP Server...');
  const serverProcess = spawn('node', [SERVER_PATH], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  // 捕获 server 的 stderr 用于调试
  serverProcess.stderr.on('data', (data) => {
    const msg = data.toString().trim();
    if (msg && !msg.includes('等待连接')) {
      console.log(`[Server Log] ${msg}`);
    }
  });
  
  // 等待 server 启动
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 创建 transport
  const transport = new StdioClientTransport({
    command: 'node',
    args: [SERVER_PATH]
  });
  
  // 创建 client
  const client = new Client(
    {
      name: 'mcp-experiment-client',
      version: '0.1.0'
    },
    {
      capabilities: {}
    }
  );
  
  try {
    await client.connect(transport);
    console.log('[Client] ✅ 已连接到 MCP Server');
    
    // 获取可用工具列表
    const toolsResponse = await client.listTools();
    const tools = toolsResponse.tools;
    
    console.log('\n可用工具:');
    tools.forEach((tool, i) => {
      console.log(`  ${i + 1}. ${tool.name} - ${tool.description}`);
    });
    
    // 交互式循环
    console.log('\n输入工具编号使用工具，或输入 "q" 退出\n');
    
    while (true) {
      const input = await question('> ');
      
      if (input.toLowerCase() === 'q') {
        break;
      }
      
      const toolIndex = parseInt(input) - 1;
      if (isNaN(toolIndex) || toolIndex < 0 || toolIndex >= tools.length) {
        console.log('❌ 无效的输入');
        continue;
      }
      
      const tool = tools[toolIndex];
      console.log(`\n使用工具: ${tool.name}`);
      
      // 收集参数
      const args = {};
      const schema = tool.inputSchema;
      
      if (schema.properties) {
        for (const [key, prop] of Object.entries(schema.properties)) {
          const val = await question(`${key} (${prop.description}): `);
          if (val.trim()) {
            args[key] = val.trim();
          }
        }
      }
      
      console.log('\n执行中...');
      
      try {
        const result = await client.callTool({
          name: tool.name,
          arguments: args
        });
        
        console.log('\n✅ 结果:');
        if (result.content && result.content.length > 0) {
          result.content.forEach(item => {
            if (item.type === 'text') {
              console.log(item.text);
            }
          });
        }
      } catch (err) {
        console.log(`\n❌ 错误: ${err.message}`);
      }
      
      console.log('\n' + '-'.repeat(50) + '\n');
    }
    
  } catch (error) {
    console.error('[Client] 连接错误:', error.message);
  } finally {
    await client.close();
    serverProcess.kill();
    rl.close();
    console.log('\n[Client] 已断开连接');
  }
}

// 快速测试模式
if (process.argv.includes('--test')) {
  console.log('[Client] 运行快速测试模式...\n');
  
  async function runTest() {
    const transport = new StdioClientTransport({
      command: 'node',
      args: [SERVER_PATH]
    });
    
    const client = new Client(
      { name: 'test-client', version: '0.1.0' },
      { capabilities: {} }
    );
    
    await client.connect(transport);
    console.log('✅ 连接测试通过');
    
    // 测试 list_tools
    const tools = await client.listTools();
    console.log(`✅ 发现 ${tools.tools.length} 个工具`);
    
    // 测试 get_system_info
    const info = await client.callTool({
      name: 'get_system_info',
      arguments: {}
    });
    console.log('✅ 系统信息工具调用成功');
    console.log('   返回:', JSON.parse(info.content[0].text).platform);
    
    // 测试 list_directory
    const dir = await client.callTool({
      name: 'list_directory',
      arguments: { path: '.' }
    });
    console.log('✅ 目录列表工具调用成功');
    
    await client.close();
    console.log('\n所有测试通过！🎉');
  }
  
  runTest().catch(err => {
    console.error('❌ 测试失败:', err.message);
    process.exit(1);
  });
} else {
  main().catch(console.error);
}
