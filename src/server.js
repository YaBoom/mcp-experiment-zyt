#!/usr/bin/env node
/**
 * MCP Server - 实验性实现
 * 
 * ⚠️ 这只是实验代码！不要用于生产环境
 * 
 * 基于 MCP (Model Context Protocol) 的简单 Server 实现
 * 支持工具：文件系统操作、Web搜索
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

// 工具定义
const TOOLS = [
  {
    name: 'read_file',
    description: '读取指定路径的文件内容（限制在项目目录内）',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: '文件相对路径（相对于项目根目录）'
        }
      },
      required: ['path']
    }
  },
  {
    name: 'list_directory',
    description: '列出指定目录的内容',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: '目录相对路径，默认为根目录'
        }
      },
      required: ['path']
    }
  },
  {
    name: 'write_file',
    description: '写入内容到文件（会覆盖原有内容，谨慎使用）',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: '文件相对路径'
        },
        content: {
          type: 'string',
          description: '要写入的内容'
        }
      },
      required: ['path', 'content']
    }
  },
  {
    name: 'web_search',
    description: '简单的网页抓取（实验性功能，可能不稳定）',
    inputSchema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: '要抓取的URL'
        }
      },
      required: ['url']
    }
  },
  {
    name: 'get_system_info',
    description: '获取系统基本信息',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];

// 创建 Server 实例
const server = new Server(
  {
    name: 'mcp-experiment-server',
    version: '0.1.0'
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// 处理工具列表请求
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

// 辅助函数：安全的文件路径解析
function resolveSafePath(inputPath) {
  // 防止目录遍历攻击
  const cleanPath = path.normalize(inputPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.resolve(PROJECT_ROOT, cleanPath);
  
  // 确保路径在项目目录内
  if (!fullPath.startsWith(PROJECT_ROOT)) {
    throw new Error('路径超出项目目录范围');
  }
  
  return fullPath;
}

// 处理工具调用请求
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  console.error(`[Server] 调用工具: ${name}`, args);
  
  try {
    switch (name) {
      case 'read_file': {
        const filePath = resolveSafePath(args.path);
        const content = await fs.readFile(filePath, 'utf-8');
        return {
          content: [{ type: 'text', text: content }]
        };
      }
      
      case 'list_directory': {
        const dirPath = resolveSafePath(args.path);
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        const result = entries.map(e => ({
          name: e.name,
          type: e.isDirectory() ? 'directory' : 'file'
        }));
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
        };
      }
      
      case 'write_file': {
        const writePath = resolveSafePath(args.path);
        // 确保目录存在
        await fs.mkdir(path.dirname(writePath), { recursive: true });
        await fs.writeFile(writePath, args.content, 'utf-8');
        return {
          content: [{ type: 'text', text: `文件已写入: ${args.path}` }]
        };
      }
      
      case 'web_search': {
        // 简单的网页抓取
        try {
          const response = await fetch(args.url, {
            headers: {
              'User-Agent': 'MCP-Experiment-Bot/0.1'
            }
          });
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          const html = await response.text();
          // 提取文本内容（简单粗暴的方式）
          const text = html
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 5000); // 限制长度
          
          return {
            content: [{ 
              type: 'text', 
              text: `URL: ${args.url}\n\n内容预览:\n${text}\n\n(已截断至5000字符)` 
            }]
          };
        } catch (err) {
          return {
            content: [{ 
              type: 'text', 
              text: `抓取失败: ${err.message}` 
            }],
            isError: true
          };
        }
      }
      
      case 'get_system_info': {
        const info = {
          platform: process.platform,
          nodeVersion: process.version,
          cwd: process.cwd(),
          memory: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
          timestamp: new Date().toISOString()
        };
        return {
          content: [{ type: 'text', text: JSON.stringify(info, null, 2) }]
        };
      }
      
      default:
        throw new Error(`未知工具: ${name}`);
    }
  } catch (error) {
    console.error(`[Server] 工具调用错误:`, error);
    return {
      content: [{ type: 'text', text: `错误: ${error.message}` }],
      isError: true
    };
  }
});

// 启动 Server
async function main() {
  console.error('[Server] 启动 MCP Experiment Server...');
  console.error('[Server] 支持的工具:', TOOLS.map(t => t.name).join(', '));
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('[Server] 已就绪，等待连接...');
}

main().catch(console.error);
