import type { FastifyInstance } from "fastify";
import { workEntryController } from "../controllers/workEntry.js";

const timePattern = "^([01]\\d|2[0-3]):[0-5]\\d$"; // "HH:MM"

const entryBodySchema = {
  type: "object",
  required: ["workDate", "startTime", "endTime", "breakMinutes"],
  additionalProperties: false,
  properties: {
    workDate: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
    startTime: { type: "string", pattern: timePattern },
    endTime: { type: "string", pattern: timePattern },
    breakMinutes: { type: "integer", minimum: 0 },
  },
} as const;

const entryIdParamsSchema = {
  type: "object",
  required: ["id"],
  properties: {
    id: { type: "integer", minimum: 1 },
  },
} as const;

const monthQuerySchema = {
  type: "object",
  required: ["year", "month"],
  additionalProperties: false,
  properties: {
    year: { type: "integer", minimum: 2000, maximum: 2100 },
    month: { type: "integer", minimum: 1, maximum: 12 },
  },
} as const;

export async function workEntryRoutes(app: FastifyInstance) {
  // 認証は呼び出し側のスコープ（app.ts の認証必須スコープ）で適用される

  app.post(
    "/entries",
    { schema: { body: entryBodySchema } },
    workEntryController.create,
  );

  app.patch(
    "/entries/:id",
    { schema: { params: entryIdParamsSchema, body: entryBodySchema } },
    workEntryController.update,
  );

  app.delete(
    "/entries/:id",
    { schema: { params: entryIdParamsSchema } },
    workEntryController.remove,
  );

  // 指定年月の記録一覧 + 合計実働分数
  app.get(
    "/entries",
    { schema: { querystring: monthQuerySchema } },
    workEntryController.listByMonth,
  );
}
