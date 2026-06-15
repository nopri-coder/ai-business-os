import { TaskDispatcher } from "./task.dispatcher";
import { ResultAggregator } from "./result.aggregator";
import { ExecutionPlan } from "./execution.types";
import { io } from "../../realtime/ws.server";

export class SwarmExecutionEngine {
  private dispatcher = new TaskDispatcher();
  private aggregator = new ResultAggregator();

  async execute(plan: ExecutionPlan) {
    const { businessId, tasks } = plan;

    io?.to(businessId).emit("swarm:start", {
      planId: plan.planId,
      totalTasks: tasks.length,
    });

    // STEP 1: DISPATCH ALL TASKS IN PARALLEL
    await Promise.all(
      tasks.map(async (task) => {
        await this.dispatcher.dispatch(task, {
          planId: plan.planId,
          businessId,
        });
      })
    );

    // STEP 2: SIMULATE RESULT COLLECTION (V1)
    const fakeResults = tasks.map((t) => ({
      taskId: t.id,
      agent: t.agent,
      output: `[${t.agent}] processed: ${t.input}`,
    }));

    fakeResults.forEach((r) => this.aggregator.add(r));

    // STEP 3: MERGE RESULTS
    const finalOutput = this.aggregator.merge();

    io?.to(businessId).emit("swarm:complete", {
      planId: plan.planId,
      result: finalOutput,
    });

    return finalOutput;
  }
}
