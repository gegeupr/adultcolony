import { scrapeContent } from "../../services/scrapers/eporner/epornerSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function tagEporner(req: Request, res: Response) {
  try {
    /**
     * @api {get} /eporner/tag Browse an eporner category page
     * @apiName Tag eporner
     * @apiGroup eporner
     * @apiDescription Browse a curated category page (e.g. gay) instead of
     * free-text search. Uses the same listing markup as search results.
     * @apiParam {String} slug Category slug, e.g. gay
     * @apiParam {Number} [page=1] Page number
     */
    const slug = req.query.slug as string;
    const page = Number(req.query.page || 1);
    if (!slug) throw Error("Parameter slug is required");
    if (isNaN(page)) throw Error("Parameter page must be a number");

    const url = page > 1 ? `${c.EPORNER}/cat/${slug}/${page}/` : `${c.EPORNER}/cat/${slug}/`;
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
