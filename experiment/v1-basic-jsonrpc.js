/**
 * 实验版本 v1 - 手动 JSON-RPC
 * 
 * 一开始我想手动实现 JSON-RPC 2.0 协议，不依赖 SDK。
 * 结果：太痛苦了，消息边界、id 管理、错误处理都很麻烦。
 * 
 * 结论：还是用官方 SDK 吧，别造轮子了。
 */

import { spawn } from 'child_process';

// 手动构造 JSON-RPC 请求
function createRequest(method, params, id) {
  return JSON.stringify({
    jsonrpc: '2.0',
    method,
    params,
    id
  }) + '\n';
}

// 这个版本没有实际使用，仅供参考
console.log('手动 JSON-RPC 的想法太天真了...');
console.log('正确的做法是用 @modelcontextprotocol/sdk');
