import OpenAI from "openai";
import readline from "readline"
import dotenv from "dotenv"
import child_process, { ChildProcess } from "child_process";
import { JSONRPCClient } from "json-rpc-2.0";
import { ChatCompletionToolMessageParam } from "openai/resources";

dotenv.config();

/**
 * Define client objects and variables
 */

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let openAIClient: OpenAI;
let messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = []
let server: ChildProcess;
let mcpClient: JSONRPCClient;
let openAITools: OpenAI.Chat.Completions.ChatCompletionTool[] = []

/**
 * Define functions
 */

function initOpenAI(){
    openAIClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    })
}

function setupMCPServerConnection(){
   server = child_process.spawn("npx", ["ts-node", "/Users/anands/code/npm-docs-mcp/src/server.ts"]);
   mcpClient = new JSONRPCClient((jsonRPCRequest) => {
    server.stdin?.write(JSON.stringify(jsonRPCRequest)+"\n")
   })

   server.stdout?.on("data", (data) => {
    mcpClient.receive(JSON.parse(data))
   })
}

async function initMCPServer(){
    const response = await mcpClient.request("initialize", {
        "protocolVersion": "2024-11-05",
        "capabilities": {
          "roots": {
            "listChanged": true
          },
          "sampling": {},
          "elicitation": {}
        },
        "clientInfo": {
          "name": "ExampleClient",
          "title": "Example Client Display Name",
          "version": "1.0.0"
        }
      })

      return response;
}

async function listTools(){
    const response = await mcpClient.request("tools/list", {})
    return response.tools;
}

async function callTool(name: string, params: Record<string, any>): Promise<string>{
    const response = await mcpClient.request("tools/call", {
        name, arguments: params
    })

    return response.content[0].text
}

async function sendToLLM(content: string, role: "user" | "tool", tool_call_id?: string){

    messages.push({
        role, content, tool_call_id
    } as ChatCompletionToolMessageParam);

    const response = await openAIClient.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        tools: openAITools
    })

    if(!response.choices[0]?.message){
        return "No response was received from the LLM"
    }

    messages.push(response.choices[0]?.message)

    const toolCalls = response.choices[0]?.message.tool_calls as OpenAI.ChatCompletionMessageFunctionToolCall[] || []

    for(const toolCall of toolCalls){
        const response = await callTool(toolCall.function.name, JSON.parse(toolCall.function.arguments))
        return await sendToLLM(response, "tool", toolCall.id)
    }


    

    return response.choices[0]?.message.content

}

async function saveTools(tools: any){
    for(const tool of tools){
        openAITools.push({
            type: "function",
            function:{
                name: tool.name,
                description: tool.description,
                parameters: tool.inputSchema,
            }
        })
    }
}

/**
 * Define the main function
 */

async function main(){

    //Init openAI
    initOpenAI();

    //Setup the MCP Sever
    setupMCPServerConnection();

    //Init MCP Server
    await initMCPServer();

    //List the Tools from the MCP Server
    const tools = await listTools();

    await saveTools(tools);
    
    while(true){
        const answer: string = await new Promise((resolve) => {
            rl.question("Say something: ", resolve);
        })

        if(answer.toLowerCase() === "exit"){
            rl.close();
            process.exit(0)
        }

        const response = await sendToLLM(answer, "user");

        console.log(response);

    }
}

main();