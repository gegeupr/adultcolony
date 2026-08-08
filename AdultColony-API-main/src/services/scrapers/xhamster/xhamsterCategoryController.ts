import AdultColony from "../../../AdultColony";
import { ISearchVideoData } from "../../../interfaces";

const adultcolony = new AdultColony();

// xHamster's /gay/categories/<slug> pages hydrate their video grid client-side —
// the listing never appears as plain <a>/<img> markup, but the full page-1 data
// is embedded as JSON in a `window.initials = {...}` script tag, so it can be
// read directly without running any JS.
export async function scrapeContent(url: string) {
  try {
    const res = await adultcolony.fetchBody(url);
    const html = res.toString("utf-8");

    const match = html.match(/window\.initials\s*=\s*(\{.*?\});?\s*<\/script>/s);
    if (!match) throw Error("No result found");

    const initials = JSON.parse(match[1]);
    const items = initials?.pagesCategoryComponent?.trendingVideoListProps?.videoThumbProps || [];

    const mapped = items.map((it: any) => {
      // /xhamster/get expects the "videos/<slug>" path (matching how
      // xhamsterSearchController derives its id), not xhamster's own
      // internal numeric video ID — using the numeric id here made every
      // video from this category page open its detail page with an empty
      // player, since the get-controller would fetch a nonexistent URL.
      const link: string = it.pageURL;
      const path = link?.split("/")[3] + "/" + link?.split("/")[4];
      return {
        link,
        id: path,
        title: it.title,
        image: it.thumbURL,
        duration: it.duration ? `${Math.floor(it.duration / 60)}:${String(it.duration % 60).padStart(2, "0")}` : "None",
        views: it.views,
        video: link,
      };
    });

    if (mapped.length === 0) throw Error("No result found");

    const result: ISearchVideoData = {
      success: true,
      data: mapped as unknown as string[],
      source: url,
    };
    return result;
  } catch (err) {
    const e = err as Error;
    throw Error(e.message);
  }
}
