import { CustomerMemoryRepository } from "../repositories/customer-memory.repository";
import { BusinessMemoryRepository } from "../repositories/business-memory.repository";
import { db } from "../config/database";

export class ContextBuilderService {
  private memoryRepo = new CustomerMemoryRepository();
  private businessRepo = new BusinessMemoryRepository();

  async build(
    businessId: string,
    customerId: string,
    currentMessage: string
  ) {
    const memories = await this.memoryRepo.getByCustomer(
      businessId,
      customerId
    );

    const businessMemories = await this.businessRepo.getByBusiness(
      businessId
    );

    const conversations = await db.query(
      `
      SELECT role, message
      FROM conversations
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT 10
      `,
      [businessId, customerId]
    );

    const memoryText =
      memories.length > 0
        ? memories.map((m: any) => `- ${m.memory}`).join("\n")
        : "No customer memories";

    const businessText =
      businessMemories.length > 0
        ? businessMemories
            .map((b: any) => `[${b.category}] ${b.content}`)
            .join("\n")
        : "No business memories";

    const conversationText =
      conversations.rows.length > 0
        ? conversations.rows
            .reverse()
            .map((c: any) => `${c.role}: ${c.message}`)
            .join("\n")
        : "No conversation history";

    return `
=== BUSINESS MEMORY ===
${businessText}

=== CUSTOMER MEMORY ===
${memoryText}

=== CONVERSATION HISTORY ===
${conversationText}

=== CURRENT MESSAGE ===
${currentMessage}
`;
  }
}
