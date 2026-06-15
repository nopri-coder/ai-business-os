"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PLANS = void 0;
exports.PLANS = {
    FREE: {
        name: "FREE",
        maxRequestsPerDay: 50,
        maxTokensPerDay: 20000,
        maxConcurrentJobs: 2,
    },
    PRO: {
        name: "PRO",
        maxRequestsPerDay: 2000,
        maxTokensPerDay: 1000000,
        maxConcurrentJobs: 10,
    },
    ENTERPRISE: {
        name: "ENTERPRISE",
        maxRequestsPerDay: 999999,
        maxTokensPerDay: 999999999,
        maxConcurrentJobs: 50,
    },
};
