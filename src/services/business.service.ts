import { v4 as uuidv4 } from "uuid";

import { BusinessRepository } from "../repositories/business.repository";

export class BusinessService {
  private repository =
    new BusinessRepository();

  async create(name: string) {
    const business =
      await this.repository.create(
        uuidv4(),
        name
      );

    return business;
  }

  async findAll() {
    return this.repository.findAll();
  }

  async findById(id: string) {
    return this.repository.findById(id);
  }
}
