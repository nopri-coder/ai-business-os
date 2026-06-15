export function log(event: string, data: any) {
  console.log(JSON.stringify({
    event,
    data,
    timestamp: new Date().toISOString(),
  }));
}
