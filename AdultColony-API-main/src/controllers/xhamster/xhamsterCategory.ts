import { scrapeContent } from "../../services/scrapers/xhamster/xhamsterCategoryController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function categoryXhamster(req: Request, res: Response) {
  try {
    /**
     * @api {get} /xhamster/category Browse an xHamster gay category page
     * @apiName Category xhamster
     * @apiGroup xhamster
     * @apiDescription Browse a curated gay category like /gay/categories/muscular.
     * Unlike /xhamster/search, this reads the page's embedded initial-state JSON
     * rather than static HTML, since the visible markup is client-rendered.
     * @apiParam {String} slug Category slug, e.g. muscular
     * @apiParam {Number} [page=1] Page number
     */
    const slug = req.query.slug as string;
    const page = Number(req.query.page || 1);
    if (!slug) throw Error("Parameter slug is required");
    if (isNaN(page)) throw Error("Parameter page must be a number");

    const url = page > 1 ? `${c.XHAMSTER}/gay/categories/${slug}/${page}` : `${c.XHAMSTER}/gay/categories/${slug}`;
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
