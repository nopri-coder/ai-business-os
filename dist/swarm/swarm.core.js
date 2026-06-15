"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwarmCore = void 0;
const crypto_1 = require("crypto");
const events_1 = require("events");
class SwarmCore extends events_1.EventEmitter {
    nodes = new Map();
    /**
     * REGISTER NODE
     */
    register(node) {
        this.nodes.set(node.id, node);
    }
    /**
     * MAIN EXECUTION PIPELINE
     */
    async execute(task) {
        const traceId = (0, crypto_1.randomUUID)();
        const ctx = {
            traceId,
            memory: [],
            emit: (event, data) => {
                this.emit(event, data);
            },
        };
        this.emit("swarm:start", {
            traceId,
            task,
        });
        /**
         * 1. PLANNER PHASE
         */
        const planner = this.getByRole("planner");
        const plan = await planner?.run(task, ctx);
        this.emit("swarm:plan", plan);
        /**
         * 2. EXECUTE WORKERS (PARALLEL)
         */
        const workers = this.getAllByRole("worker");
        const workerResults = await Promise.all(workers.map((w) => w.run({
            task,
            plan,
        }, ctx)));
        this.emit("swarm:workers_done", workerResults);
        /**
         * 3. TOOL EXECUTION LAYER
         */
        const tools = this.getAllByRole("tool");
        const toolResults = [];
        for (const t of tools) {
            const res = await t.run({
                task,
                workerResults,
            }, ctx);
            toolResults.push(res);
        }
        this.emit("swarm:tools_done", toolResults);
        /**
         * 4. MEMORY WRITE
         */
        const memory = this.getByRole("memory");
        const memResult = await memory?.run({
            task,
            workerResults,
            toolResults,
        }, ctx);
        ctx.memory.push(memResult);
        /**
         * 5. FINAL SYNTHESIS
         */
        const synth = this.getByRole("synth");
        const final = await synth?.run({
            task,
            workerResults,
            toolResults,
            memory: ctx.memory,
        }, ctx);
        this.emit("swarm:done", final);
        return final;
    }
    /**
     * HELPERS
     */
    getByRole(role) {
        return Array.from(this.nodes.values()).find((n) => n.role === role);
    }
    getAllByRole(role) {
        return Array.from(this.nodes.values()).filter((n) => n.role === role);
    }
}
exports.SwarmCore = SwarmCore;
