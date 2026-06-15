import express, { Request, Response } from "express";

const router = express.Router();

router.post(
"/stream",
async (req: Request, res: Response) => {
const { businessId, message } = req.body;

res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");

const chunks = [
  "Halo",
  " ini",
  " AI streaming",
];

for (const chunk of chunks) {
  res.write(`data: ${chunk}\n\n`);

  await new Promise((resolve) =>
    setTimeout(resolve, 500)
  );
}

res.end();

}
);

export default router;
