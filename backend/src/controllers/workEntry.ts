import type { FastifyReply, FastifyRequest } from "fastify";
import { workEntryService, type EntryInput } from "../services/workEntry.js";
import { EntryNotFoundError, InvalidEntryError } from "../errors.js";

type EntryIdParams = {
  id: number;
};

type MonthQuery = {
  year: number;
  month: number;
};

export const workEntryController = {
  async create(request: FastifyRequest, reply: FastifyReply) {
    const { accountId } = request.user;
    const body = request.body as EntryInput;

    try {
      const entry = await workEntryService.create(accountId, body);
      return reply.code(201).send({ entry });
    } catch (err) {
      if (err instanceof InvalidEntryError) {
        return reply.code(409).send({ error: err.message });
      }
      throw err;
    }
  },

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { accountId } = request.user;
    const { id } = request.params as EntryIdParams;
    const body = request.body as EntryInput;

    try {
      const entry = await workEntryService.update(id, accountId, body);
      return reply.code(200).send({ entry });
    } catch (err) {
      if (err instanceof EntryNotFoundError) {
        return reply.code(404).send({ error: err.message });
      }
      if (err instanceof InvalidEntryError) {
        return reply.code(409).send({ error: err.message });
      }
      throw err;
    }
  },

  async remove(request: FastifyRequest, reply: FastifyReply) {
    const { accountId } = request.user;
    const { id } = request.params as EntryIdParams;

    try {
      await workEntryService.delete(id, accountId);
      return reply.code(204).send();
    } catch (err) {
      if (err instanceof EntryNotFoundError) {
        return reply.code(404).send({ error: err.message });
      }
      throw err;
    }
  },

  async listByMonth(request: FastifyRequest, reply: FastifyReply) {
    const { accountId } = request.user;
    const { year, month } = request.query as MonthQuery;

    const result = await workEntryService.listByMonth(accountId, year, month);
    return reply.code(200).send(result);
  },
};
