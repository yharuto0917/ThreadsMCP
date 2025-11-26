import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Get_UserInfo } from "./tools/getUserInfo.js";
import { z } from "zod";

const server = new McpServer({
    name: "Threads MCP",
    version: "1.0.0"
});

server.registerTool(
    "getUserInfo",
    {
        title: "Get User Info",
        description: "Get user info"
    },
    async () => {
        try{
            const result = await Get_UserInfo();
            const text_result = JSON.stringify(result, null, 2);
            return { content: [{ type: "text" as const, text: text_result }] };
        } catch (error) {
            return { content: [{ type: "text" as const, text: `Error: ${error}` }] };
        }
    }
);

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Threads MCP Server running on stdio");
}

main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
})