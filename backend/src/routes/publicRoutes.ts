import { Router } from "express";

import { getPublishedEvent, listCities, listPublishedEvents } from "../services/eventService.js";
import { eventQuerySchema } from "../validators/domainValidators.js";
import { ok, param, validate } from "../utils/http.js";

const router = Router();

router.get("/cities", async (_req, res) => {
    ok(res, { cities: await listCities() });
});

// Published events only, with optional ?city=&category=&search=
router.get("/events", validate(eventQuerySchema, "query"), async (_req, res) => {
    ok(res, { events: await listPublishedEvents(res.locals.query) });
});

router.get("/events/:eventId", async (req, res) => {
    ok(res, await getPublishedEvent(param(req, "eventId")));
});

export default router;
