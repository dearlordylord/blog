import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE_DESCRIPTION, SITE_TITLE } from "../constants";

import sanitizeHtml from 'sanitize-html';
import MarkdownIt from 'markdown-it';
const parser = new MarkdownIt();

export async function GET(context) {
  const posts = (await getCollection("blog"))
    .filter((p) => p.data.published)
    .sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    trailingSlash: false,
    items: posts.map((post) => ({
      ...post.data,
      title: post.data.llmGenerated ? `[LLM-generated] ${post.data.title}` : post.data.title,
      pubDate: post.data.published,
      link: `/blog/${post.id.replace(/\.(md|mdx)$/, "")}/`,
      // Note: this will not process components or JSX expressions in MDX files.
      content: sanitizeHtml(parser.render(post.body), {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'iframe'])
      }),
    })),
  });
}