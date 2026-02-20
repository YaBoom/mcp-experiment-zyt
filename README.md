# MCP Experiment ZYT

> ⚠️ **警告：这只是实验代码！** ⚠️
> 
> 本项目是 MCP (Model Context Protocol) 的学习实验，代码可能不完整、有bug、不安全。
> **请勿用于生产环境！**

## 这是什么？

MCP 最近火得不行——Slack、Amazon、Google 都在搞。我也凑热闹，写了个简单的 MCP Server 和 Client 来理解这个协议到底是咋回事。

项目仓库：https://github.com/YaBoom/mcp-experiment-zyt

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/YaBoom/mcp-experiment-zyt.git
cd mcp-experiment-zyt

# 安装依赖
npm install

# 运行快速测试
npm run client -- --test

# 或者交互式客户端
npm run client
```

## 功能

### Server 提供的工具

1. `read_file` - 读取文件内容（限制在项目目录内）
2. `list_directory` - 列出目录内容
3. `write_file` - 写入文件（会覆盖，慎用）
4. `web_search` - 简单网页抓取（实验性）
5. `get_system_info` - 获取系统信息

### 架构

```
┌─────────────┐      MCP Protocol      ┌─────────────┐
│   Client    │  ◄──────────────────►  │   Server    │
│  (stdio)    │   JSON-RPC messages    │   (stdio)   │
└─────────────┘                        └──────┬──────┘
                                              │
                                       ┌──────┴──────┐
                                       │  Tools      │
                                       │  - 文件操作  │
                                       │  - Web抓取   │
                                       └─────────────┘
```

## TODO（还没做完的）

- [ ] 支持 resources（资源）功能
- [ ] 支持 prompts（提示模板）
- [ ] 更好的错误处理和重连机制
- [ ] 支持 SSE transport（不只是 stdio）
- [ ] 工具参数验证（现在只是简单校验）
- [ ] 真正的 Web 搜索（集成搜索引擎API）
- [ ] 权限控制（现在太宽松了）
- [ ] 单元测试

## 已知问题

1. **Web 抓取不稳定** - 有些网站会拒绝请求，或者返回乱码
2. **大文件读取** - 没有限制文件大小，可能内存爆炸
3. **路径安全** - 虽然有简单的目录遍历防护，但可能还有漏洞
4. **没有身份验证** - 任何人连接都能用工具
5. **错误信息太简陋** - 经常返回 "undefined"
6. **Client 交互体验差** - 没有命令历史、自动补全

## 实验记录

在 `experiment/` 目录下放了我踩坑的过程：

- `v1-basic-jsonrpc.js` - 最开始手动拼 JSON-RPC，发现太难了
- `v2-stdio-transport.js` - 折腾 stdio transport 的各种问题
- `v3-tool-definition.js` - 工具定义格式的试错

## 为什么做这个？

说实话，看到 Slack 官方出 MCP Server 的时候，我是懵的。之前只知道 Function Calling，MCP 又是什么新东西？

查了一圈发现，MCP 其实就是把 "AI 能用哪些工具" 这件事标准化了。好处是：
- AI 应用和工具之间解耦
- 一个 MCP Server 可以被多个 Client 使用
- 协议统一，不用每家都造轮子

但文档真的... 有点难啃。SDK 的 API 也在快速变化，我写的时候踩了不少坑。

## 参考

- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [MCP 规范](https://spec.modelcontextprotocol.io/)

## License

MIT - 随便用，但出问题别找我 😅
