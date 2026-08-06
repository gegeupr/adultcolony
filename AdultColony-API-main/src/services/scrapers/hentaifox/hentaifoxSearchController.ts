import { load } from "cheerio";
import AdultColony from "../../../AdultColony";
import c from "../../../utils/options";

interface IHentaiFoxSearch {
  title: string;
  cover: string;
  id: number;
  language: string;
  category: string;
  image: string;
  link: string;
}

const adultcolony = new AdultColony();

export async function scrapeContent(url: string) {
  try {
    const res = await adultcolony.fetchBody(url);
    const $ = load(res);

    const title = $("h2.g_title")
      .map((i, abc) => {
        return $(abc).text();
      })
      .get();

    const link = $("h2.g_title")
      .map((i, abc) => {
        //return number only
        return $(abc)?.children("a")?.attr("href")?.split("/")[2];
      })
      .get();

    const category = $("h3.g_cat")
      .map((i, abc) => {
        return $(abc)?.children("a")?.attr("href")?.split("/")[2];
      })
      .get();

    const imgSrc = $("img")
      .map((i, el) => $(el).attr("data-cfsrc"))
      .get();
    const imgSrcClean = imgSrc.slice(0, imgSrc.length - 1);

    const imagesSrc = $("div.inner_thumb")
      .map((i, el) => $(el).find("img").attr("data-src"))
      .get();

    // Match by position, not by `title.indexOf(title)` — galleries frequently
    // share identical titles (common phrases, reused doujin titles), and
    // indexOf always resolves to the FIRST match, silently pairing every
    // duplicate-titled entry with the first one's cover/id/category instead
    // of its own.
    const content = title.map((titleText, i): IHentaiFoxSearch => ({
      title: titleText,
      cover: imgSrcClean[i],
      id: parseInt(link[i]),
      language: "Translated",
      category: category[i],
      image: imagesSrc[i],
      link: `${c.HENTAIFOX}/gallery/${link[i]}`,
    }));

    if (content.length === 0) throw Error("No result found");

    const data = {
      success: true,
      data: content.filter((con) => con.category !== ""),
      page: Number(url.split("&page=")[1]),
      sort: url.split("&sort=")[1].split("&")[0],
      source: url,
    };
    return data;
  } catch (err) {
    const e = err as Error;
    throw Error(e.message);
  }
}
