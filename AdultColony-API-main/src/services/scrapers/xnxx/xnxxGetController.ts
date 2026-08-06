import { load } from "cheerio";
import { IVideoData } from "../../../interfaces";
import AdultColony from "../../../AdultColony";

const adultcolony = new AdultColony();

export async function scrapeContent(url: string) {
  try {
    const resolve = await adultcolony.fetchBody(url);
    const $ = load(resolve);

    class XnxxGet {
      link: string;
      id: string;
      title: string;
      image: string;
      duration: string;
      views: string;
      uploaded: string;
      action: string[];
      upVote: string;
      downVote: string;
      favVote: string;
      tags: string[];
      models: string[];
      thumbnail: string;
      bigimg: string;
      video: string;
      embed: string;
      constructor() {
        const thumb =
          $("script")
            .map((i, el) => {
              return $(el).text();
            })
            .get()
            .filter((el) => el.includes("html5player.setThumbSlideBig"))[0] ||
          "None";

        this.thumbnail =
          thumb.match(/html5player.setThumbSlideBig\((.*?)\)/)?.[1] || "None";
        this.bigimg =
          thumb.match(/html5player.setThumbUrl169\((.*?)\)/)?.[1] || "None";
        this.video =
          thumb.match(/html5player.setVideoUrlHigh\((.*?)\)/)?.[1] || "None";
        this.link = $("meta[property='og:url']").attr("content") || "None";
        this.id = this.link.split(".com/")[1] || "None";
        this.title = $("meta[property='og:title']").attr("content") || "None";
        this.image = $("meta[property='og:image']").attr("content") || "None";
        this.duration =
          $("meta[property='og:duration']").attr("content") || "None";
        this.views = $("span.metadata").text() || "None";
        this.views = this.views.split("-")[2] || "None";
        // Regex-extract the field instead of a positional split chain — if
        // "uploadDate" isn't present (e.g. the ld+json block changes shape),
        // a chained .split(...)[1].split(...) throws on the missing segment
        // before the `|| "None"` fallback ever gets a chance to apply.
        const ldJson =
          $("script[type='application/ld+json']").text() || "None";
        this.uploaded =
          ldJson.match(/"uploadDate"\s*:\s*"([^"]+)"/)?.[1] || "None";
        this.action = $("span.vote-actions")
          .find("span.value")
          .map((i, el) => {
            return $(el).text();
          })
          .get();

        this.upVote = this.action[0] || "None";
        this.downVote = this.action[1] || "None";
        this.favVote = $("span.rating-box.value").text() || "None";
        this.models = $("a.is-pornstar")
          .map((i, el) => {
            return $(el).text();
          })
          .get();
        this.tags = $("div.metadata-row.video-tags")
          .find("a")
          .map((i, el) => {
            return $(el).text();
          })
          .get();
        const embedSnippet =
          $("input#copy-video-embed").attr("value") || "None";
        this.embed = embedSnippet.match(/src="([^"]+)"/)?.[1] || "None";
      }
    }

    const x = new XnxxGet();

    const data: IVideoData = {
      success: true,
      data: {
        title: adultcolony.removeHtmlTagWithoutSpace(x.title),
        id: x.id,
        image: x.image,
        duration: adultcolony.secondToMinute(Number(x.duration)),
        views: adultcolony.removeHtmlTag(x.views),
        rating: x.favVote,
        uploaded: x.uploaded.trim(),
        upvoted: x.upVote,
        downvoted: x.downVote,
        models: x.models,
        tags: x.tags.filter((el) => el !== "Edit tags and models"),
      },
      assets: adultcolony.removeAllSingleQuoteOnArray([
        x.embed,
        x.thumbnail,
        x.bigimg,
        x.video,
      ]),
      source: x.link,
    };
    return data;
  } catch (err) {
    const e = err as Error;
    throw Error(e.message);
  }
}
