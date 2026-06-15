export function errorMiddleware(err: any, req: any, res: any, next: any) {
  console.error("[GLOBAL ERROR]", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
}
