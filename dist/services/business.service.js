"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessService = void 0;
const uuid_1 = require("uuid");
const business_repository_1 = require("../repositories/business.repository");
class BusinessService {
    repository = new business_repository_1.BusinessRepository();
    async create(name) {
        const business = await this.repository.create((0, uuid_1.v4)(), name);
        return business;
    }
    async findAll() {
        return this.repository.findAll();
    }
    async findById(id) {
        return this.repository.findById(id);
    }
}
exports.BusinessService = BusinessService;
