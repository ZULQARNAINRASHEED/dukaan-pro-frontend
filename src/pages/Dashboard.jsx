import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Alert,
    Avatar,
    Box,
    Button,
    CircularProgress,
    Container,
    Divider,
    Grid,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import {
    Inventory2Outlined,
    ShoppingCartOutlined,
    PaymentsOutlined,
    WarningAmberOutlined,
    TrendingUp,
    ArrowUpward,
    ArrowForward,
    CalendarMonthOutlined,
    SearchOutlined,
    ClearOutlined,
} from "@mui/icons-material";

import api from "../api/axios";
import "./Dashboard.css";

// =====================================================
// Count-up hook — number 0 se asli value tak ginta hai
// Koi naya package nahi, sirf requestAnimationFrame
// =====================================================
function useCountUp(target, duration = 900) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        let raf;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setValue(Math.round(Number(target || 0) * eased));
            if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [target, duration]);
    return value;
}

// Chhota component: animated number with prefix, e.g. "Rs. 12,500"
function AnimatedNumber({ value, prefix = "" }) {
    const animated = useCountUp(value, 900);
    return (
        <>
            {prefix}
            {Number(animated).toLocaleString()}
        </>
    );
}

// =====================================================
// Stat card — top accent line + staggered fade-up
// + count-up number + shine on hover
// =====================================================
function StatCard({
    icon,
    title,
    numericValue,
    prefix = "",
    subtitle,
    accent,
    delay = 0,
}) {
    const animated = useCountUp(numericValue, 1000);
    return (
        <Paper
            className="stat-card fade-up"
            style={{ "--accent": accent, animationDelay: `${delay}s` }}
        >
            <Box className="stat-icon pop-in" sx={{ color: accent }}>
                {icon}
            </Box>
            <Typography className="stat-title">{title}</Typography>
            <Typography className="stat-value">
                {prefix}
                {Number(animated).toLocaleString()}
            </Typography>
            <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                className="stat-subtitle"
            >
                <ArrowUpward fontSize="small" />
                <span>{subtitle}</span>
            </Stack>
        </Paper>
    );
}

function Dashboard() {
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedDate, setSelectedDate] = useState("");
    const [searchingDate, setSearchingDate] = useState(false);

    // =====================================================
    // LOAD DASHBOARD — logic bilkul same, kuch nahi badla
    // =====================================================
    const loadDashboard = async (date = "") => {
        try {
            setSearchingDate(Boolean(date));
            setError("");
            const url = date ? `/dashboard?date=${date}` : "/dashboard";
            const response = await api.get(url);
            setDashboard(response.data);
        } catch (err) {
            console.error(err);
            setError(
                err.response?.data?.message ||
                    "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
            setSearchingDate(false);
        }
    };

    useEffect(() => {
        loadDashboard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // =====================================================
    // DATE SEARCH
    // =====================================================
    const handleDateSearch = () => {
        if (!selectedDate) return;
        loadDashboard(selectedDate);
    };

    const handleClearDate = () => {
        setSelectedDate("");
        loadDashboard();
    };

    // =====================================================
    // LOADING — skeleton (spinner se behtar lagta hai)
    // =====================================================
    if (loading) {
        return (
            <Box className="dashboard-loading">
                <CircularProgress sx={{ color: "#8b5cf6" }} />
                <Typography className="loading-text">
                    Loading your dashboard...
                </Typography>
                <Box className="skeleton-grid">
                    <Box className="skeleton skeleton-card" />
                    <Box className="skeleton skeleton-card" />
                    <Box className="skeleton skeleton-card" />
                    <Box className="skeleton skeleton-card" />
                </Box>
                <Box className="skeleton skeleton-wide" />
            </Box>
        );
    }

    // =====================================================
    // ERROR — retry button ke saath
    // =====================================================
    if (error) {
        return (
            <Container sx={{ py: 5 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
                <Button
                    variant="contained"
                    className="btn-search"
                    onClick={() => {
                        setLoading(true);
                        loadDashboard();
                    }}
                >
                    Try Again
                </Button>
            </Container>
        );
    }

    const summary = dashboard?.summary || {};
    const recentSales = dashboard?.recent_sales || [];
    const lowStockItems = dashboard?.low_stock_items || [];
    const dailySales = dashboard?.daily_sales || [];
    const dailyPurchases = dashboard?.daily_purchases || [];

    // =====================================================
    // DAILY DATA — logic bilkul same
    // =====================================================
    const dailyData = {};

    dailySales.forEach((sale) => {
        const date = sale.date;
        if (!dailyData[date]) {
            dailyData[date] = {
                date,
                sales: 0,
                received: 0,
                pending: 0,
                purchases: 0,
                purchasePaid: 0,
                purchasePending: 0,
            };
        }
        dailyData[date].sales = Number(sale.total_sales || 0);
        dailyData[date].received = Number(sale.total_received || 0);
        dailyData[date].pending = Number(sale.total_pending || 0);
    });

    dailyPurchases.forEach((purchase) => {
        const date = purchase.date;
        if (!dailyData[date]) {
            dailyData[date] = {
                date,
                sales: 0,
                received: 0,
                pending: 0,
                purchases: 0,
                purchasePaid: 0,
                purchasePending: 0,
            };
        }
        dailyData[date].purchases = Number(purchase.total_purchases || 0);
        dailyData[date].purchasePaid = Number(purchase.total_paid || 0);
        dailyData[date].purchasePending = Number(purchase.total_pending || 0);
    });

    const dailyHistory = Object.values(dailyData).sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    // =====================================================
    // REAL CHART — nakli [35, 48, ...] ki jagah asli data
    // Aakhri 7 din ki sales, sab se bari sale = 100%
    // =====================================================
    const chartData = [...dailyHistory]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-7);
    const maxSales = Math.max(
        ...chartData.map((d) => Number(d.sales || 0)),
        1
    );

    // =====================================================
    // DATE FORMAT
    // =====================================================
    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const dayShort = (date) =>
        new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
            weekday: "short",
        });

    // =====================================================
    // TODAY + GREETING
    // =====================================================
    const today = new Date().toISOString().split("T")[0];
    const todayLabel = new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const hour = new Date().getHours();
    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 17
              ? "Good afternoon"
              : "Good evening";

    // =====================================================
    // RENDER
    // =====================================================
    return (
        <Box className="dashboard-page">
            {/* Animated background orbs — halke rang ke golay, ahista tairte hain */}
            <Box className="bg-orbs" aria-hidden="true">
                <span className="orb orb-1" />
                <span className="orb orb-2" />
                <span className="orb orb-3" />
            </Box>
            <Container maxWidth="xl" className="dashboard-container">
                {/* ============ HEADER ============ */}
                <Box className="dashboard-header fade-up">
                    <Box>
                        <Typography className="dashboard-eyebrow">
                            DUKAAN PRO
                        </Typography>
                        <Typography className="dashboard-title gradient-title">
                            Dashboard
                        </Typography>
                        <Typography className="dashboard-description">
                            {greeting} — manage your shop, inventory and
                            sales from one place.
                        </Typography>
                        <Typography className="today-chip">
                            <CalendarMonthOutlined fontSize="small" />
                            {todayLabel}
                        </Typography>
                    </Box>
                    <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        className="header-right"
                    >
                        <Box className="online-dot" />
                        <Typography className="online-text">
                            System Online
                        </Typography>
                        <Avatar className="admin-avatar">A</Avatar>
                    </Stack>
                </Box>

                {/* ============ LOW STOCK BANNER ============ */}
                {lowStockItems.length > 0 && (
                    <Box className="low-stock-banner fade-up">
                        <Box className="low-stock-icon">
                            <WarningAmberOutlined />
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography className="low-stock-title">
                                Low Stock Alert
                            </Typography>
                            <Typography className="low-stock-sub">
                                The following products are running low on
                                stock:
                            </Typography>
                            <Box className="low-stock-chips">
                                {lowStockItems.map((product) => (
                                    <span
                                        key={product.id}
                                        className="low-stock-chip"
                                    >
                                        {product.name}{" "}
                                        <b>
                                            {product.current_stock} left
                                        </b>
                                    </span>
                                ))}
                            </Box>
                        </Box>
                    </Box>
                )}

                {/* ============ STATS ============ */}
                <Grid container spacing={2.5} sx={{ mb: 4 }}>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <StatCard
                            icon={<Inventory2Outlined />}
                            title="Total Products"
                            numericValue={summary.total_products ?? 0}
                            subtitle="Products available"
                            accent="#8b5cf6"
                            delay={0}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <StatCard
                            icon={<Inventory2Outlined />}
                            title="Total Stock"
                            numericValue={Number(summary.total_stock || 0)}
                            subtitle="Units in inventory"
                            accent="#06b6d4"
                            delay={0.08}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <StatCard
                            icon={<PaymentsOutlined />}
                            title="Today's Sales"
                            numericValue={Number(summary.today_sales || 0)}
                            prefix="Rs. "
                            subtitle="Today's revenue"
                            accent="#22c55e"
                            delay={0.16}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <StatCard
                            icon={<WarningAmberOutlined />}
                            title="Low Stock"
                            numericValue={summary.low_stock_products ?? 0}
                            subtitle="Need attention"
                            accent="#f59e0b"
                            delay={0.24}
                        />
                    </Grid>
                </Grid>

                {/* ============ MAIN GRID ============ */}
                <Grid container spacing={2.5}>
                    {/* ===== SALES OVERVIEW ===== */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Paper
                            className="dashboard-card sales-card fade-up"
                            style={{ animationDelay: "0.1s" }}
                        >
                            <Box className="card-heading">
                                <Box>
                                    <Typography className="card-title">
                                        Sales Overview
                                    </Typography>
                                    <Typography className="card-subtitle">
                                        Your business performance — last 7
                                        days
                                    </Typography>
                                </Box>
                                <Box className="trend-badge">
                                    <TrendingUp fontSize="small" />
                                    Growing
                                </Box>
                            </Box>
                            <Divider className="dark-divider" />
                            <Box className="sales-overview">
                                <Box>
                                    <Typography className="big-number">
                                        <AnimatedNumber
                                            value={Number(
                                                summary.total_sales || 0
                                            )}
                                            prefix="Rs. "
                                        />
                                    </Typography>
                                    <Typography className="muted-text">
                                        Total Sales
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography className="big-number green">
                                        <AnimatedNumber
                                            value={Number(
                                                summary.total_received || 0
                                            )}
                                            prefix="Rs. "
                                        />
                                    </Typography>
                                    <Typography className="muted-text">
                                        Total Received
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography className="big-number orange">
                                        <AnimatedNumber
                                            value={Number(
                                                summary.total_pending || 0
                                            )}
                                            prefix="Rs. "
                                        />
                                    </Typography>
                                    <Typography className="muted-text">
                                        Pending
                                    </Typography>
                                </Box>
                            </Box>

                            {chartData.length === 0 ? (
                                <Box className="chart-empty">
                                    No sales data yet — make your first sale
                                    to see the chart.
                                </Box>
                            ) : (
                                <Box className="real-chart">
                                    <Box className="chart-bars">
                                        {chartData.map((day, index) => (
                                            <Box
                                                key={day.date}
                                                className={`chart-bar${
                                                    day.date === today
                                                        ? " is-today"
                                                        : ""
                                                }`}
                                                title={`${formatDate(day.date)} — Rs. ${Number(
                                                    day.sales || 0
                                                ).toLocaleString()}`}
                                                sx={{
                                                    height: `${Math.max(
                                                        8,
                                                        (Number(
                                                            day.sales || 0
                                                        ) /
                                                            maxSales) *
                                                            100
                                                    )}%`,
                                                    animationDelay: `${0.15 +
                                                        index * 0.06}s`,
                                                }}
                                            />
                                        ))}
                                    </Box>
                                    <Box className="chart-labels">
                                        {chartData.map((day) => (
                                            <span key={day.date}>
                                                {dayShort(day.date)}
                                            </span>
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Paper>
                    </Grid>

                    {/* ===== QUICK ACTIONS ===== */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Paper
                            className="dashboard-card fade-up"
                            style={{ animationDelay: "0.18s" }}
                        >
                            <Typography className="card-title">
                                Quick Actions
                            </Typography>
                            <Typography className="card-subtitle">
                                Manage your store
                            </Typography>
                            <Stack spacing={1.5} mt={3}>
                                <Box
                                    className="quick-action purple"
                                    onClick={() => navigate("/sales/new")}
                                >
                                    <ShoppingCartOutlined />
                                    <Box>
                                        <Typography>New Sale</Typography>
                                        <span>Create a new sale</span>
                                    </Box>
                                    <ArrowForward className="qa-arrow" />
                                </Box>
                                <Box
                                    className="quick-action cyan"
                                    onClick={() => navigate("/products")}
                                >
                                    <Inventory2Outlined />
                                    <Box>
                                        <Typography>Products</Typography>
                                        <span>Manage inventory</span>
                                    </Box>
                                    <ArrowForward className="qa-arrow" />
                                </Box>
                                <Box
                                    className="quick-action green"
                                    onClick={() => navigate("/purchases")}
                                >
                                    <PaymentsOutlined />
                                    <Box>
                                        <Typography>Purchases</Typography>
                                        <span>Manage purchases</span>
                                    </Box>
                                    <ArrowForward className="qa-arrow" />
                                </Box>
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* ===== DAILY BUSINESS HISTORY ===== */}
                    <Grid size={{ xs: 12 }}>
                        <Paper
                            className="dashboard-card fade-up"
                            style={{ animationDelay: "0.22s" }}
                        >
                            <Box className="card-heading">
                                <Box>
                                    <Typography className="card-title">
                                        Daily Business History
                                    </Typography>
                                    <Typography className="card-subtitle">
                                        Your sales and purchases by date
                                    </Typography>
                                </Box>
                            </Box>

                            <Box className="date-search-box">
                                <CalendarMonthOutlined className="date-icon" />
                                <TextField
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) =>
                                        setSelectedDate(e.target.value)
                                    }
                                    size="small"
                                    className="date-input"
                                />
                                <Button
                                    variant="contained"
                                    className="btn-search"
                                    startIcon={
                                        searchingDate ? (
                                            <CircularProgress
                                                size={18}
                                                sx={{ color: "#fff" }}
                                            />
                                        ) : (
                                            <SearchOutlined />
                                        )
                                    }
                                    onClick={handleDateSearch}
                                    disabled={
                                        !selectedDate || searchingDate
                                    }
                                >
                                    Search Date
                                </Button>
                                <Button
                                    variant="outlined"
                                    className="btn-clear"
                                    startIcon={<ClearOutlined />}
                                    onClick={handleClearDate}
                                    disabled={
                                        !selectedDate &&
                                        !dashboard?.selected_date
                                    }
                                >
                                    Show All
                                </Button>
                            </Box>

                            {dashboard?.selected_date && (
                                <Box className="selected-date-line">
                                    <span className="label">
                                        Showing history for:
                                    </span>
                                    <span className="value">
                                        {formatDate(
                                            dashboard.selected_date
                                        )}
                                    </span>
                                </Box>
                            )}

                            <Divider className="dark-divider" sx={{ mt: 2 }} />

                            {dailyHistory.length === 0 ? (
                                <Box className="history-empty">
                                    <CalendarMonthOutlined />
                                    <Typography className="muted-text">
                                        No business data found for this date.
                                    </Typography>
                                    <Typography
                                        sx={{
                                            color: "#64748b",
                                            fontSize: "12px",
                                            mt: 0.5,
                                        }}
                                    >
                                        Try another date or click &quot;Show
                                        All&quot;.
                                    </Typography>
                                </Box>
                            ) : (
                                <Box className="history-wrap">
                                    <Box className="history-inner">
                                        <Box className="history-head">
                                            {[
                                                "Date",
                                                "Sales",
                                                "Received",
                                                "Pending",
                                                "Purchases",
                                                "Purchase Paid",
                                            ].map((heading) => (
                                                <span key={heading}>
                                                    {heading}
                                                </span>
                                            ))}
                                        </Box>
                                        {dailyHistory.map((day, index) => (
                                            <Box
                                                key={day.date}
                                                className="history-row"
                                                style={{
                                                    animationDelay: `${index *
                                                        0.04}s`,
                                                }}
                                            >
                                                <Typography className="history-date">
                                                    {formatDate(day.date)}
                                                    {day.date === today && (
                                                        <span className="today-badge">
                                                            TODAY
                                                        </span>
                                                    )}
                                                </Typography>
                                                <Typography className="history-amount">
                                                    Rs.{" "}
                                                    {Number(
                                                        day.sales || 0
                                                    ).toLocaleString()}
                                                </Typography>
                                                <Typography className="history-amount green">
                                                    Rs.{" "}
                                                    {Number(
                                                        day.received || 0
                                                    ).toLocaleString()}
                                                </Typography>
                                                <Typography
                                                    className={`history-amount ${
                                                        Number(
                                                            day.pending || 0
                                                        ) > 0
                                                            ? "amber"
                                                            : ""
                                                    }`}
                                                >
                                                    Rs.{" "}
                                                    {Number(
                                                        day.pending || 0
                                                    ).toLocaleString()}
                                                </Typography>
                                                <Typography className="history-amount cyan">
                                                    Rs.{" "}
                                                    {Number(
                                                        day.purchases || 0
                                                    ).toLocaleString()}
                                                </Typography>
                                                <Typography className="history-amount purple">
                                                    Rs.{" "}
                                                    {Number(
                                                        day.purchasePaid || 0
                                                    ).toLocaleString()}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Paper>
                    </Grid>

                    {/* ===== RECENT SALES ===== */}
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Paper
                            className="dashboard-card fade-up"
                            style={{ animationDelay: "0.26s" }}
                        >
                            <Box className="card-heading">
                                <Box>
                                    <Typography className="card-title">
                                        Recent Sales
                                    </Typography>
                                    <Typography className="card-subtitle">
                                        Latest transactions
                                    </Typography>
                                </Box>
                                <Button
                                    className="card-link"
                                    onClick={() => navigate("/sales")}
                                >
                                    View all
                                </Button>
                            </Box>
                            <Box className="sales-list">
                                {recentSales.length === 0 ? (
                                    <Typography className="muted-text">
                                        No recent sales.
                                    </Typography>
                                ) : (
                                    recentSales.map((sale, index) => (
                                        <Box
                                            key={sale.id}
                                            className="sale-row"
                                            style={{
                                                animationDelay: `${index *
                                                    0.05}s`,
                                            }}
                                        >
                                            <Avatar className="sale-avatar">
                                                $
                                            </Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography className="sale-customer">
                                                    {sale.customer_name ||
                                                        "Walk-in Customer"}
                                                </Typography>
                                                <Typography className="sale-invoice">
                                                    {sale.invoice_number}
                                                </Typography>
                                            </Box>
                                            <Typography className="sale-amount">
                                                Rs.{" "}
                                                {Number(
                                                    sale.total_amount || 0
                                                ).toLocaleString()}
                                            </Typography>
                                        </Box>
                                    ))
                                )}
                            </Box>
                        </Paper>
                    </Grid>

                    {/* ===== LOW STOCK ===== */}
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Paper
                            className="dashboard-card low-stock-card fade-up"
                            style={{ animationDelay: "0.3s" }}
                        >
                            <Box className="card-heading">
                                <Box>
                                    <Typography className="card-title">
                                        Low Stock Alert
                                    </Typography>
                                    <Typography className="card-subtitle">
                                        Products that need restocking
                                    </Typography>
                                </Box>
                                <WarningAmberOutlined
                                    sx={{ color: "#f59e0b", fontSize: 28 }}
                                />
                            </Box>
                            <Divider className="dark-divider" />
                            {lowStockItems.length === 0 ? (
                                <Box sx={{ py: 4, textAlign: "center" }}>
                                    <Typography
                                        sx={{
                                            color: "#22c55e",
                                            fontWeight: 600,
                                        }}
                                    >
                                        All products have healthy stock 🎉
                                    </Typography>
                                    <Typography
                                        sx={{
                                            color: "#94a3b8",
                                            fontSize: 13,
                                            mt: 0.5,
                                        }}
                                    >
                                        No products need restocking.
                                    </Typography>
                                </Box>
                            ) : (
                                <Box sx={{ mt: 2 }}>
                                    <Box className="low-stock-summary">
                                        <Typography className="warn-title">
                                            ⚠️ {lowStockItems.length} product
                                            {lowStockItems.length > 1
                                                ? "s have"
                                                : " has"}{" "}
                                            low stock
                                        </Typography>
                                        <Typography className="warn-sub">
                                            Please restock these products
                                            soon.
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 1,
                                        }}
                                    >
                                        {lowStockItems.map((product) => (
                                            <Box
                                                key={product.id}
                                                className="stock-item"
                                            >
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography className="stock-item-name">
                                                        {product.name}
                                                    </Typography>
                                                    <Typography className="stock-item-sku">
                                                        SKU: {product.sku}
                                                    </Typography>
                                                </Box>
                                                <Box className="stock-item-count">
                                                    <b>
                                                        {
                                                            product.current_stock
                                                        }
                                                    </b>
                                                    <span>remaining</span>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
}

export default Dashboard;
