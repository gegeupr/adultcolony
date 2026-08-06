import { scrapeContent } from "../../services/scrapers/eporner/epornerSearchController";
import c from "../../utils/options";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";
import { Request, Response } from "express";

export async function tagV2Eporner(req: Request, res: Response) {
  try {
    /**
     * @api {get} /eporner/tag2 Browse an eporner /tag/ page (distinct namespace from /cat/)
     * @apiName TagV2 eporner
     * @apiGroup eporner
     * @apiDescription Eporner has two separate category namespaces: /cat/<slug>/
     * for broad categories (gay) and /tag/<slug>/ for specific combos like
     * muscle-gay. Same listing markup as search results either way.
     * @apiParam {String} slug Tag slug, e.g. muscle-gay
     * @apiParam {Number} [page=1] Page number
     */
    const slug = req.query.slug as string;
    const page = Number(req.query.page || 1);
    if (!slug) throw Error("Parameter slug is required");
    if (isNaN(page)) throw Error("Parameter page must be a number");

    const url = page > 1 ? `${c.EPORNER}/tag/${slug}/${page}/` : `${c.EPORNER}/tag/${slug}/`;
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
