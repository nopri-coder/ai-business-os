export class OutputSanitizer {

  private blockedPatterns = [
    /api[_-]?key/i,
    /password/i,
    /secret/i,
    /BEGIN PRIVATE/i,
    /SELECT .* FROM/i,
    /DROP TABLE/i,
  ];

  sanitize(text: string) {
    let output = text;

    for (const pattern of this.blockedPatterns) {
      if (pattern.test(output)) {
        output = output.replace(pattern, "[REDACTED]");
      }
    }

    return output;
  }
}
