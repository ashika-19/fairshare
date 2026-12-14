const express = require("express");
const cors = require("cors");
const { CLIENT_URL } = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const authRoutes = require("./routes/auth.routes");
const groupRoutes = require("./routes/group.routes");
const expenseRoutes = require("./routes/expense.routes");
const balanceRoutes = require("./routes/balance.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const pendingRoutes = require("./routes/pending.routes");

const budgetRoutes = require("./routes/budget.routes");
const app = express();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/groups/:groupId/expenses", expenseRoutes);
app.use("/api/groups/:groupId", balanceRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/groups/:groupId/budget", budgetRoutes);
app.use("/api/groups/:groupId/pending", pendingRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
