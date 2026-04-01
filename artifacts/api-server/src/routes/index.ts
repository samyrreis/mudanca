import { Router, type IRouter } from "express";
import healthRouter from "./health";
import itemsRouter from "./items";
import dashboardRouter from "./dashboard";
import budgetRouter from "./budget";

const router: IRouter = Router();

router.use(healthRouter);
router.use(itemsRouter);
router.use(dashboardRouter);
router.use(budgetRouter);

export default router;
