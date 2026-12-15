import { Router } from "express";

import { getPublishedEvent, listCities, listPublishedEvents } from "../services/eventService.js";
import { eventQuerySchema } from "../validators/domainValidators.js";
import { ok, param, validate } from "../utils/http.js";

/**
 * Public catalogue API, mounted at /api. No authentication: this is what the
 * customer-facing event browsing pages read.
 */
const router = Router();

router.get("/cities", async (_req, res) => {
    ok(res, { cities: await listCities() });
});

// Published events only, with optional ?city=&category=&search=
// The validated query is read from res.locals (see validate in utils/http).
router.get("/events", validate(eventQuerySchema, "query"), async (_req, res) => {
    ok(res, { events: await listPublishedEvents(res.locals.query) });
});

router.get("/events/:eventId", async (req, res) => {
    ok(res, await getPublishedEvent(param(req, "eventId")));
});

export default router;
