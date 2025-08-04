import { userRouter } from "./userRoutes";
import { blogRouter } from "./blogRoutes";
import { commentRouter } from "./commentRoutes";
import { likeRouter } from "./likeRoutes";
import newsletterRouter from "./newsletterRoutes";
import healthRouter from "./healthRoutes";

import { Router } from "express";

const routers = Router();

// Add a simple test route
routers.get('/test', (req, res) => {
  res.json({ message: 'Test route working!' });
});

// Mount all routes under /api/v2
routers.use('/api/v2', userRouter);
routers.use('/api/v2', blogRouter);
routers.use('/api/v2', commentRouter);
routers.use('/api/v2', likeRouter);
routers.use('/api/v2', newsletterRouter);
routers.use('/api/v2', healthRouter);

export { routers };