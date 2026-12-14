import { Router } from "express";

import * as content from "./Content.service.js";

const contentRouter = Router();

// Public, read-only. Only published articles/videos are exposed.
contentRouter.get("/articles", content.listArticles);
contentRouter.get("/videos", content.listVideos);
contentRouter.get("/faq", content.listFaq);

export default contentRouter;
