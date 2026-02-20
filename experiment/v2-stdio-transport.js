/**
 * 实验版本 v2 - stdio transport 踩坑
 * 
 * 踩的第一个坑：我以为 server 和 client 可以共用一个 process
 * 结果发现 MCP 设计是 Client 和 Server 通过 stdio 通信，
 * 这意味着 Server 要在单独的进程中运行。
 * 
 * 踩的第二个坑：消息分隔符。
 * stdio 传输需要明确的消息边界，一开始我忘了加 newline，
 * 结果消息粘在一起了。
 * 
 * 踩的第三个坑：server 的启动时序。
 * 需要等 server 准备好才能发请求，不然会丢消息。
 */

import { spawn } from 'child_process';

async function brokenApproach() {
  // ❌ 错误示范：直接 spawn 然后马上发消息
  const proc = spawn('node', ['../src/server.js']);
  
  // 可能 server 还没初始化完成！
  proc.stdin.write('{"jsonrpc":"2.0","method":"list_tools"}\n');
  
  // 结果：经常收不到响应，或者报 connection error
}

async function workingApproach() {
  // ✅ 正确做法：等待 server 启动
  const proc = spawn('node', ['../src/server.js']);
  
  // 等待一段时间确保 server 就绪
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // 或者监听 stderr 的 "ready" 消息
  proc.stderr.on('data', (data) => {
    if (data.toString().includes('已就绪')) {
      // 现在可以发消息了
    }
  });
}

console.log('stdio transport 的坑主要在时序控制');
console.log('实际代码里我用的是 SDK 的 StdioClientTransport，省事多了');
