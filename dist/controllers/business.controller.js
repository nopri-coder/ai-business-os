"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessController = void 0;
const business_service_1 = require("../services/business.service");
class BusinessController {
    service = new business_service_1.BusinessService();
    create = async (req, res) => {
        try {
            const { name } = req.body;
            const result = await this.service.create(name);
            return res.status(201).json(result);
        }
        catch (error) {
            return res.status(500).json({
                error
            });
        }
    };
    findAll = async (req, res) => {
        const result = await this.service.findAll();
        return res.json(result);
    };
    findById = async (req, res) => {
        const id = String(req.params.id);
        const result = await this.service.findById(id);
        return res.json(result);
    };
}
exports.BusinessController = BusinessController;
