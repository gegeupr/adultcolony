import { scrapeContent } from "../../services/scrapers/xvideos/xvideosSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function categoryXvideos(req: Request, res: Response) {
  try {
    /**
     * @api {get} /xvideos/category Browse an xvideos channel/category page
     * @apiName Category xvideos
     * @apiGroup xvideos
     * @apiDescription Browse a curated channel page like /c/Gay_muscles-129 —
     * a real editorial category (unlike the community-tagged /tags/* pages),
     * scoped by the site itself to a specific niche.
     * @apiParam {String} id Category id/slug, e.g. Gay_muscles-129
     * @apiParam {Number} [page=1] Page number
     */
    const id = req.query.id as string;
    const page = Number(req.query.page || 1);
    if (!id) throw Error("Parameter id is required");
    if (isNaN(page)) throw Error("Parameter page must be a number");

    const url = page > 1 ? `${c.XVIDEOS}/c/${id}/${page}` : `${c.XVIDEOS}/c/${id}`;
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
