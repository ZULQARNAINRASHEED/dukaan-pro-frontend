import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Divider,
    Grid,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import {
    TrendingUp,
    DownloadOutlined,
    SearchOutlined,
    EmojiEventsOutlined,
} from "@mui/icons-material";
import api from "../api/axios";
import "./ProfitReport.css";

function todayISO() {
    return new Date().toISOString().split("T")[0];
}
function thirtyDaysAgoISO() {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
}

function ProfitReport() {
    const [from, setFrom] = useState(thirtyDaysAgoISO());
    const [to, setTo] = useState(todayISO());
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadProfit = async (f = from, t = to) => {
        try {
            setError("");
            const res = await api.get(
                `/reports/profit?from=${f}&to=${t}`
            );
            setData(res.data);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message || "Unable to load profit report."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfit();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const applyFilters = () => {
        setLoading(true);
        loadProfit(from, to);
    };

    // CSV is built in the browser — no backend needed.
    const exportCSV = () => {
        const rows = daily || [];
        const header = ["Date", "Sales (Rs.)", "Cost (Rs.)", "Profit (Rs.)"];
        const lines = rows.map((d) => [
            d.date || "",
            Number(d.sales || 0),
            Number(d.cost || 0),
            Number(d.profit || 0),
        ].join(","));
        const csv = [header.join(","), ...lines].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `profit-report-${from}-to-${to}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const totalSales = Number(data?.total_sales || 0);
    const totalCost = Number(data?.total_cost || 0);
    const totalProfit = Number(
        data?.total_profit ?? totalSales - totalCost
    );
    const margin = Number(
        data?.profit_margin ??
            (totalSales > 0 ? (totalProfit / totalSales) * 100 : 0)
    );
    const daily = data?.daily || [];
    const topProducts = data?.top_products || [];

    if (loading) {
        return (
            <Box className="page-loading">
                <CircularProgress sx={{ color: "#8b5cf6" }} />
            </Box>
        );
    }

    return (
        <Box className="profit-page">
            <Container maxWidth="xl">
                <Box className="page-header fade-up">
                    <Box>
                        <Typography className="page-eyebrow">
                            DUKAAN PRO
                        </Typography>
                        <Typography className="page-title">
                            Profit Report
                        </Typography>
                        <Typography className="page-description">
                            Munafa — sales minus cost, day by day.
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        className="btn-primary"
                        startIcon={<DownloadOutlined />}
                        onClick={exportCSV}
                        disabled={daily.length === 0}
                    >
                        Export CSV
                    </Button>
                </Box>

                {/* Filters */}
                <Paper className="filter-card fade-up" sx={{ mb: 3 }}>
                    <TextField
                        label="From"
                        type="date"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                        className="form-field"
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        label="To"
                        type="date"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                        className="form-field"
                        InputLabelProps={{ shrink: true }}
                    />
                    <Button
                        variant="contained"
                        className="btn-primary"
                        startIcon={<SearchOutlined />}
                        onClick={applyFilters}
                    >
                        Show Report
                    </Button>
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Stat cards */}
                <Grid container spacing={2.5} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper className="stat-card fade-up">
                            <Typography className="stat-title">
                                Total Sales
                            </Typography>
                            <Typography className="stat-value">
                                Rs. {totalSales.toLocaleString()}
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper
                            className="stat-card fade-up"
                            style={{ animationDelay: "0.08s" }}
                        >
                            <Typography className="stat-title">
                                Total Cost
                            </Typography>
                            <Typography className="stat-value cyan">
                                Rs. {totalCost.toLocaleString()}
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper
                            className="stat-card profit-card fade-up"
                            style={{ animationDelay: "0.16s" }}
                        >
                            <Typography className="stat-title">
                                Total Profit
                            </Typography>
                            <Typography
                                className={`stat-value ${
                                    totalProfit >= 0 ? "green" : "red"
                                }`}
                            >
                                Rs. {totalProfit.toLocaleString()}
                            </Typography>
                            <Typography className="stat-subtitle">
                                <TrendingUp fontSize="small" /> Margin{" "}
                                {margin.toFixed(1)}%
                            </Typography>
                        </Paper>
                    </Grid>
                </Grid>

                <Grid container spacing={2.5}>
                    {/* Daily table */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper className="list-card fade-up">
                            <Typography className="card-title">
                                Daily Profit
                            </Typography>
                            {daily.length === 0 ? (
                                <Typography className="empty-text">
                                    No sales in this period. Try a wider
                                    date range.
                                </Typography>
                            ) : (
                                <Box className="profit-table-wrap">
                                    <Box className="profit-table-inner">
                                        <Box className="profit-head">
                                            <span>Date</span>
                                            <span>Sales</span>
                                            <span>Cost</span>
                                            <span>Profit</span>
                                        </Box>
                                        {daily.map((d, i) => {
                                            const profit = Number(
                                                d.profit ?? 0
                                            );
                                            return (
                                                <Box
                                                    key={d.date || i}
                                                    className="profit-row fade-up"
                                                    style={{
                                                        animationDelay: `${i *
                                                            0.04}s`,
                                                    }}
                                                >
                                                    <span className="profit-date">
                                                        {d.date
                                                            ? new Date(
                                                                  `${d.date}T00:00:00`
                                                              ).toLocaleDateString(
                                                                  "en-GB"
                                                              )
                                                            : "-"}
                                                    </span>
                                                    <span>
                                                        Rs.{" "}
                                                        {Number(
                                                            d.sales || 0
                                                        ).toLocaleString()}
                                                    </span>
                                                    <span>
                                                        Rs.{" "}
                                                        {Number(
                                                            d.cost || 0
                                                        ).toLocaleString()}
                                                    </span>
                                                    <span
                                                        className={`profit-amount ${
                                                            profit >= 0
                                                                ? "green"
                                                                : "red"
                                                        }`}
                                                    >
                                                        Rs.{" "}
                                                        {profit.toLocaleString()}
                                                    </span>
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                </Box>
                            )}
                        </Paper>
                    </Grid>

                    {/* Top products */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Paper className="list-card fade-up">
                            <Box className="card-heading">
                                <Box>
                                    <Typography className="card-title">
                                        Top Products by Profit
                                    </Typography>
                                    <Typography className="card-subtitle">
                                        Most profitable items
                                    </Typography>
                                </Box>
                                <EmojiEventsOutlined
                                    sx={{ color: "#f59e0b" }}
                                />
                            </Box>
                            <Divider className="dark-divider" />
                            {topProducts.length === 0 ? (
                                <Typography className="empty-text">
                                    No product profit data yet.
                                </Typography>
                            ) : (
                                <Box className="top-list">
                                    {topProducts.map((p, i) => (
                                        <Box
                                            key={p.name || i}
                                            className="top-row fade-up"
                                            style={{
                                                animationDelay: `${i * 0.05}s`,
                                            }}
                                        >
                                            <span className="top-rank">
                                                #{i + 1}
                                            </span>
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography className="top-name">
                                                    {p.name}
                                                </Typography>
                                                <Typography className="top-qty">
                                                    {Number(
                                                        p.qty || p.quantity || 0
                                                    )}{" "}
                                                    sold
                                                </Typography>
                                            </Box>
                                            <Typography className="top-profit">
                                                Rs.{" "}
                                                {Number(
                                                    p.profit || 0
                                                ).toLocaleString()}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}

export default ProfitReport;
