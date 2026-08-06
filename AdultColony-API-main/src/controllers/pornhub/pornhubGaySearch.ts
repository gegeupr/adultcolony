import { scrapeContent } from "../../services/scrapers/pornhub/pornhubSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError, spacer } from "../../utils/modifier";
import { Request, Response } from "express";

export async function searchPornhubGay(req: Request, res: Response) {
  try {
    /**
     * @api {get} /pornhub/gay-search Search pornhub videos scoped to the Gay section
     * @apiName SearchGay pornhub
     * @apiGroup pornhub
     * @apiDescription Same as /pornhub/search but scoped under /gay/, so every
     * result is guaranteed gay content regardless of the query — the query only
     * needs to match the body/muscle half, not "gay" too.
     * @apiParam {String} query queryword to search
     * @apiParam {Number} [page=1] Page number
     */
    const query = req.query.query as string;
    const page = req.query.page || 1;
    if (!query) throw Error("Parameter query is required");
    if (isNaN(Number(page))) throw Error("Parameter page must be a number");

    const url = `${c.PORNHUB}/gay/video/search?search=${spacer(query)}&page=${page}`;
    const data = await scrapeContent(url);
    logger.info({
      path: req.path,
      query: req.query,
      method: req.method,
      ip: req.ip,
      useragent: req.get("User-Agent"),
    });
    res.json(data);
  } catch (err) {
    const e = err as Error;
    res.status(400).json(maybeError(false, e.message));
  }
}
