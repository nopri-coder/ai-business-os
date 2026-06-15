import { LoggerService } from "../observability/logger.service";

interface EconomyContext {
  businessId: string;
  task: string;
  tokensEstimated?: number;
  toolsUsed?: string[];
}

interface AgentScore {
  agentId: string;
  cost: number;
  value: number;
  efficiency: number;
}

export class CivilizationEconomyEngine {
  private logger = new LoggerService();

  /**
   * =====================================
   * MAIN ECONOMY DECISION ENGINE
   * =====================================
   */
  evaluate(context: EconomyContext) {
    this.logger.log("ECONOMY_EVAL_START", context);

    const cost = this.calculateCost(context);
    const value = this.predictValue(context);
    const budget = this.calculateBudget(context);

    const decision = {
      allowed: cost <= budget.maxCost,
      cost,
      value,
      budget,
      efficiency: value / (cost || 1),
    };

    this.logger.log("ECONOMY_DECISION", decision);

    return decision;
  }

  /**
   * =====================================
   * COST MODEL (compute + tools + agents)
   * =====================================
   */
  private calculateCost(context: EconomyContext) {
    const baseCost = (context.tokensEstimated || 100) * 0.00001;

    const toolCost = (context.toolsUsed || []).length * 0.002;

    const agentCost = 0.01; // swarm overhead

    return baseCost + toolCost + agentCost;
  }

  /**
   * =====================================
   * VALUE PREDICTION MODEL
   * =====================================
   */
  private predictValue(context: EconomyContext) {
    let value = 0.05;

    if (context.task.includes("business")) value += 0.2;
    if (context.task.includes("automation")) value += 0.3;
    if (context.task.includes("analysis")) value += 0.25;
    if (context.task.length > 100) value += 0.1;

    return value;
  }

  /**
   * =====================================
   * DYNAMIC BUDGET SYSTEM
   * =====================================
   */
  private calculateBudget(context: EconomyContext) {
    const baseBudget = 0.05;

    const scaling = context.businessId.length % 10;

    return {
      maxCost: baseBudget + scaling * 0.01,
      tier: scaling > 5 ? "enterprise" : "standard",
    };
  }
}
