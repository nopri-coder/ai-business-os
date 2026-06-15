import { Request, Response } from "express";

import { BusinessService } from "../services/business.service";

export class BusinessController {
  private service =
    new BusinessService();

  create = async (
    req: Request,
    res: Response
  ) => {
    try {
      const { name } = req.body;

      const result =
        await this.service.create(name);

      return res.status(201).json(result);
    } catch (error) {
      return res.status(500).json({
        error
      });
    }
  };

  findAll = async (
    req: Request,
    res: Response
  ) => {
    const result =
      await this.service.findAll();

    return res.json(result);
  };

  findById = async (
    req: Request,
    res: Response
  ) => {
    const id = String(req.params.id);

const result =
  await this.service.findById(id);

    return res.json(result);
  };
}
