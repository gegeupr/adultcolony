import { scrapeContent } from "../../services/scrapers/pornhub/pornhubSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function tagPornhub(req: Request, res: Response) {
  try {
    /**
     * @api {get} /pornhub/tag Browse a pornhub category/channel page
     * @apiName Tag pornhub
     * @apiGroup pornhub
     * @apiDescription Browse a curated category page (e.g. gayporn) instead of
     * free-text search. Uses the same listing markup as search results.
     * @apiParam {String} slug Category slug, e.g. gayporn
     */
    const slug = req.query.slug as string;
    if (!slug) throw Error("Parameter slug is required");

    const url = `${c.PORNHUB}/${slug}`;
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
