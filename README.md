# MCP Client from Scratch

A simple implementation of an MCP (Model Context Protocol) client in TypeScript/JavaScript without using the official MCP library. This project demonstrates how to build an MCP client from scratch using raw JSON-RPC protocol implementation over Node.js stdio streams.

## 🎯 What is this project?

This project is part of a YouTube tutorial that explains the inner workings of MCP (Model Context Protocol) by building a client from the ground up. Instead of using the official MCP library, we implement the JSON-RPC protocol manually over stdio streams to understand what happens behind the scenes when making MCP tool calls.

## Link to Presentation
[https://docs.google.com/presentation/d/1HsWsSYI_uOuXvlXX9-eDZxsOfHzIJ5fk4qKt4WjT9ac/edit?usp=sharing](https://docs.google.com/presentation/d/1HsWsSYI_uOuXvlXX9-eDZxsOfHzIJ5fk4qKt4WjT9ac/edit?usp=sharing)

## 🔧 How it works

The project consists of a TypeScript client that:

1. **Connects to an MCP Server** via stdio streams using child processes
2. **Implements JSON-RPC protocol** manually for communication
3. **Integrates with OpenAI** to use LLM capabilities
4. **Dynamically loads tools** from the MCP server
5. **Provides an interactive chat interface** where you can ask questions and the system will automatically call relevant MCP tools

### Key Components

- **MCP Server Connection**: Uses `child_process.spawn()` to start an MCP server and communicate via stdin/stdout
- **JSON-RPC Client**: Implements the JSON-RPC 2.0 protocol for MCP communication
- **Tool Discovery**: Automatically discovers and registers available tools from the MCP server
- **LLM Integration**: Uses OpenAI's GPT-4o-mini to process user queries and determine which tools to call
- **Interactive Interface**: Provides a command-line interface for user interaction

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- An OpenAI API key

### Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd stdiotransport
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env
```

4. Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
```

### Running the Project

1. Make sure you have an MCP server running (In my case , the mcp server is at `/Users/anands/code/npm-docs-mcp/src/server.ts`). Or you can even pull one directly using `npx repository_name`

2. Start the client:
```bash
npx ts-node src/client2.ts
```

3. The client will:
   - Initialize the MCP server connection
   - Discover available tools
   - Present an interactive prompt

4. Type your questions and the system will automatically use MCP tools to answer them

5. Type `exit` to quit

## 📁 Project Structure

```
stdiotransport/
├── src/
│   └── client2.ts          # Main MCP client implementation
├── types/
│   └── tool.ts             # TypeScript type definitions
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── env.example             # Environment variables template
└── README.md               # This file
```

## 🔍 Key Features Explained

### MCP Server Connection
```typescript
function setupMCPServerConnection(){
   server = child_process.spawn("npx", ["ts-node", "/path/to/mcp/server.ts"]);
   mcpClient = new JSONRPCClient((jsonRPCRequest) => {
    server.stdin?.write(JSON.stringify(jsonRPCRequest)+"\n")
   })
}
```

### Tool Discovery and Registration
```typescript
async function listTools(){
    const response = await mcpClient.request("tools/list", {})
    return response.tools;
}
```

### Dynamic Tool Calling
```typescript
async function callTool(name: string, params: Record<string, any>): Promise<string>{
    const response = await mcpClient.request("tools/call", {
        name, arguments: params
    })
    return response.content[0].text
}
```

## 🎥 Video Tutorial

This project is part of a YouTube tutorial that explains:
- What MCP (Model Context Protocol) is
- How JSON-RPC works in the context of MCP
- How to implement an MCP client without using official libraries
- The complete flow from user query to tool execution

[Video link will be shared here]

## 🤔 Why Build from Scratch?

Building an MCP client from scratch helps you understand:
- The JSON-RPC protocol implementation
- How stdio streams work for inter-process communication
- The MCP protocol flow (initialize → list tools → call tools)
- How LLMs can dynamically use external tools
- The complete architecture behind MCP tool calls

## 📚 Dependencies

- `openai`: OpenAI API client
- `json-rpc-2.0`: JSON-RPC 2.0 protocol implementation
- `dotenv`: Environment variable management
- `readline`: Command-line interface
- `child_process`: Process spawning for MCP server communication
- `typescript` & `ts-node`: TypeScript support

## 🔧 Customization

To use this with a different MCP server, modify the server path in `setupMCPServerConnection()`:

```typescript
server = child_process.spawn("npx", ["ts-node", "/path/to/your/mcp/server.ts"]);
```

## 🤝 Contributing

This is a learning project, but contributions are welcome! Feel free to:
- Add error handling
- Improve the user interface
- Add support for different MCP servers
- Enhance the documentation

## 📄 License

This project is open source and available under the ISC License.

---

**Note**: This project is for educational purposes to understand MCP internals. For production use, consider using the official MCP libraries.
