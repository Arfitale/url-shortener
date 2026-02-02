import { Elysia, t } from "elysia";
import { generateShortCode } from "../utils/shortcode";
import { db } from "../db/client";
import { urls } from "../db/schema";
import { eq } from "drizzle-orm";
import { rateLimit } from "elysia-rate-limit";

export const shortenerRoutes = new Elysia({ prefix: "/api" })
  .use(
    rateLimit({
      max: 10,
      duration: 60_000,
      generator: (req) => req.headers.get("x-forwarded-for") ?? "localhost",
      errorResponse: new Response(
        JSON.stringify({ error: "Rate limit exceeded" }),
        {
          status: 429,
        },
      ),
    }),
  )
  .post(
    "shorten",
    async ({ body, set }) => {
      const existing = await db
        .select()
        .from(urls)
        .where(eq(urls.originalUrl, body.url))
        .limit(1);

      if (existing.length) {
        return {
          shortenUrl: `http://localhost:3000/${existing[0]?.shortCode}`,
          reused: true,
        };
      }

      const shortCode = generateShortCode();
      try {
        await db.insert(urls).values({
          originalUrl: body.url,
          shortCode,
        });
      } catch (error) {
        console.log(error);
      }

      set.status = 201;
      return {
        shortenUrl: `http://localhost:3000/${shortCode}`,
        reused: false,
      };
    },
    {
      body: t.Object({
        url: t.String({ format: "uri" }),
      }),
    },
  );
