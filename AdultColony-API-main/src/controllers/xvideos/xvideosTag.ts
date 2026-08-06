import { scrapeContent } from "../../services/scrapers/xvideos/xvideosSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function tagXvideos(req: Request, res: Response) {
  try {
    /**
     * @api {get} /xvideos/tag Browse an xvideos tag page
     * @apiName Tag xvideos
     * @apiGroup xvideos
     * @apiDescription Browse a curated tag/category page (e.g. gay-hunks, muscle,
     * military) instead of free-text search. These pages use the same listing
     * markup as search results, so the same scraper applies.
     * @apiParam {String} slug Tag slug, e.g. gay-hunks
     * @apiParam {Number} [page=1] Page number
     */
    const slug = req.query.slug as string;
    const page = Number(req.query.page || 1);
    if (!slug) throw Error("Parameter slug is required");
    if (isNaN(page)) throw Error("Parameter page must be a number");

    const url = page > 1 ? `${c.XVIDEOS}/tags/${slug}/${page}` : `${c.XVIDEOS}/tags/${slug}`;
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
