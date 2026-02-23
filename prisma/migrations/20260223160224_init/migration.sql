-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "platforms" TEXT NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT NOT NULL,
    "metrics" TEXT NOT NULL,
    "granularity" TEXT NOT NULL,
    "metricsData" TEXT NOT NULL,
    "insightsData" TEXT NOT NULL
);
