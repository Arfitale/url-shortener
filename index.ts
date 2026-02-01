import { Elysia, redirect } from "elysia";
import { shortenerRoutes } from "./routes/shortener";
import { db } from "./db/client";
import { urls } from "./db/schema";
import { eq } from "drizzle-orm";

const app = new Elysia()
  .use(shortenerRoutes)
  .get("/:code", async ({ params, set }) => {
    const [result] = await db
      .select()
      .from(urls)
      .where(eq(urls.shortCode, params.code));

    if (!result) {
      set.status = 401;
      throw redirect("/");
    }

    set.status = 303;
    throw redirect(result?.originalUrl);
  })
  .listen(3000);

console.log("Server running on http://localhost:3000");
