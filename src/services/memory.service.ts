import { CustomerMemoryRepository } from "../repositories/customer-memory.repository";
import { ConversationRepository } from "../repositories/conversation.repository";

export class MemoryService {
  private memoryRepo = new CustomerMemoryRepository();
  private conversationRepo = new ConversationRepository();

  async buildContext(
    businessId: string,
    customerId: string
  ) {
    const memory =
      await this.memoryRepo.getByCustomer(
        businessId,
        customerId
      );

    const history =
      await this.conversationRepo.getLastMessages(
        businessId,
        customerId,
        20
      );

    return {
      memory,
      history,
    };
  }
}
