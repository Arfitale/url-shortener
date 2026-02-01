import { Elysia, t } from "elysia";
import { generateShortCode } from "../utils/shortcode";
import { db } from "../db/client";
import { urls } from "../db/schema";

export const shortenerRoutes = new Elysia({ prefix: "/api" }).post(
  "shorten",
  async ({ body, set }) => {
    const shortCode = generateShortCode();

    await db.insert(urls).values({
      originalUrl: body.url,
      shortCode,
    });

    set.status = 201;
    return {
      shortenUrl: `http://localhost:3000/${shortCode}`,
    };
  },
  {
    body: t.Object({
      url: t.String({ format: "uri" }),
    }),
  },
);
