import { Request, Response } from "express";
import p from "phin";
import { logger } from "../../utils/logger";
import { maybeError } from "../../utils/modifier";

// AWEmpire's video-promotion API needs the real visitor IP per request (it
// uses it to filter out performers the visitor's country isn't allowed to
// see) — the browser itself has no way to learn its own public IP, but this
// server sees it on every request, so the proxy exists mainly to inject that.
const BASE_URL =
  "https://atwmcd.com/api/video-promotion/v1/list?psid=jalendarius85&pstool=421_1&accessKey=50f59eed286a9af1054e9a6098061ccc&ms_notrack=1&program=vpapi&campaign_id=135886&type=&site=cmb&sexualOrientation=gay&forcedPerformers=&limit=25&primaryColor=%23A21006&labelColor=%23212121";

export async function listPromoVideos(req: Request, res: Response) {
  try {
    const clientIp = req.ip || "";
    const url = `${BASE_URL}&clientIp=${encodeURIComponent(clientIp)}`;
    const response = await p({ url, parse: "json", timeout: 8000 });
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
