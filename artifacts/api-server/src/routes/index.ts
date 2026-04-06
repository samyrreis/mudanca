import { Router, type IRouter } from "express";
import healthRouter from "./health";
import itemsRouter from "./items";
import dashboardRouter from "./dashboard";
import budgetRouter from "./budget";
import poupancaRouter from "./poupanca";

const router: IRouter = Router();

router.use(healthRouter);
router.use(itemsRouter);
router.use(dashboardRouter);
router.use(budgetRouter);
router.use(poupancaRouter);

export default router;
