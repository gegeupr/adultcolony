import { Request, Response } from "express";
import p from "phin";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";

// The frontend hands back the exact "detailsUrl" it got from /promo/videos,
// which already carries the accessKey/clientIp AWEmpire issued — but since
// that URL is client-supplied input, it's validated against a fixed host
// allowlist before this server ever fetches it, so this can't be turned into
// an open proxy for arbitrary URLs (SSRF).
const ALLOWED_HOSTS = ["atwmcd.com"];

export async function getPromoVideoDetails(req: Request, res: Response) {
  try {
    const targetUrl = req.query.url as string;
    if (!targetUrl) throw Error("Parameter url is required");

    let parsed: URL;
    try {
      parsed = new URL(targetUrl);
    } catch {
      throw Error("Parameter url is not a valid URL");
    }
    if (!ALLOWED_HOSTS.includes(parsed.hostname)) {
      throw Error("URL host is not allowed");
    }

    const response = await p({ url: targetUrl, parse: "json", timeout: 8000 });
    res.json(response.body);
    logger.info({
      path: req.path,
      method: req.method,
      ip: req.ip,
      useragent: req.get("User-Agent"),
    });
  } catch (err) {
    const e = err as Error;
    res.status(400).json(maybeError(false, e.message));
  }
}
