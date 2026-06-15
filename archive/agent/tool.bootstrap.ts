import { ToolRegistry } from "./tools/tool.registry";
import { searchTool } from "./tools/search.tool";
import { dbTool } from "./tools/db.tool";

export const toolRegistry = new ToolRegistry();

toolRegistry.register("search", searchTool);
toolRegistry.register("db_query", dbTool);
