import { Router } from "express";

import { BusinessController } from "../controllers/business.controller";

const router = Router();

const controller =
  new BusinessController();

router.post(
  "/business",
  controller.create
);

router.get(
  "/business",
  controller.findAll
);

router.get(
  "/business/:id",
  controller.findById
);

export default router;
