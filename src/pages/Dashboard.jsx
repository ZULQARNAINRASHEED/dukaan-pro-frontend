
import { useEffect, useState } from "react";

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
    CalendarMonthOutlined,
    SearchOutlined,
    ClearOutlined,
} from "@mui/icons-material";

import api from "../api/axios";
import "./Dashboard.css";


function StatCard({
    icon,
    title,
    value,
    subtitle,
    accent,
}) {
    return (
        <Paper className="stat-card">

            <Box
                className="stat-icon"
                sx={{ color: accent }}
            >
                {icon}
            </Box>

            <Typography className="stat-title">
                {title}
            </Typography>

            <Typography className="stat-value">
                {value}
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

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedDate, setSelectedDate] = useState("");
    const [searchingDate, setSearchingDate] = useState(false);


    // =====================================================
    // LOAD DASHBOARD
    // =====================================================

    const loadDashboard = async (date = "") => {

        try {

            setSearchingDate(Boolean(date));
            setError("");

            const url = date
                ? `/dashboard?date=${date}`
                : "/dashboard";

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

    }, []);


    // =====================================================
    // DATE SEARCH
    // =====================================================

    const handleDateSearch = () => {

        if (!selectedDate) {
            return;
        }

        loadDashboard(selectedDate);

    };


    // =====================================================
    // CLEAR DATE
    // =====================================================

    const handleClearDate = () => {

        setSelectedDate("");

        loadDashboard();

    };


    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {

        return (
            <Box className="dashboard-loading">
                <CircularProgress />
            </Box>
        );

    }


    // =====================================================
    // ERROR
    // =====================================================

    if (error) {

        return (
            <Container sx={{ py: 5 }}>

                <Alert severity="error">
                    {error}
                </Alert>

            </Container>
        );

    }


    const summary =
        dashboard?.summary || {};

    const recentSales =
        dashboard?.recent_sales || [];

    const lowStockItems =
        dashboard?.low_stock_items || [];

    const dailySales =
        dashboard?.daily_sales || [];

    const dailyPurchases =
        dashboard?.daily_purchases || [];


    // =====================================================
    // DAILY DATA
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

        dailyData[date].sales =
            Number(sale.total_sales || 0);

        dailyData[date].received =
            Number(sale.total_received || 0);

        dailyData[date].pending =
            Number(sale.total_pending || 0);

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

        dailyData[date].purchases =
            Number(
                purchase.total_purchases || 0
            );

        dailyData[date].purchasePaid =
            Number(
                purchase.total_paid || 0
            );

        dailyData[date].purchasePending =
            Number(
                purchase.total_pending || 0
            );

    });


    const dailyHistory =
        Object.values(dailyData)
            .sort(
                (a, b) =>
                    new Date(b.date) -
                    new Date(a.date)
            );


    // =====================================================
    // DATE FORMAT
    // =====================================================

    const formatDate = (date) => {

        if (!date) return "-";

        return new Date(
            `${date}T00:00:00`
        ).toLocaleDateString(
            "en-GB",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );

    };


    // =====================================================
    // TODAY
    // =====================================================

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    // =====================================================
    // RENDER
    // =====================================================

    return (

        <Box className="dashboard-page">

            <Container maxWidth="xl">


                {/* =====================================================
                    HEADER
                ===================================================== */}

                <Box className="dashboard-header">

                    <Box>

                        <Typography className="dashboard-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="dashboard-title">
                            Dashboard
                        </Typography>

                        <Typography className="dashboard-description">
                            Manage your shop, inventory and sales from one place.
                        </Typography>

                    </Box>


                    <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                    >

                        <Box className="online-dot" />

                        <Typography className="online-text">
                            System Online
                        </Typography>

                        <Avatar className="admin-avatar">
                            A
                        </Avatar>

                    </Stack>

                </Box>


                {/* =====================================================
                    LOW STOCK TOP NOTIFICATION
                ===================================================== */}

                {lowStockItems.length > 0 && (

                    <Box
                        sx={{
                            mb: 3,
                            p: 2,
                            borderRadius: "14px",

                            background:
                                "linear-gradient(135deg, rgba(245,158,11,0.12), rgba(139,92,246,0.08))",

                            border:
                                "1px solid rgba(245,158,11,0.30)",

                            display: "flex",
                            alignItems: "flex-start",
                            gap: 1.5,

                            boxShadow:
                                "0 8px 30px rgba(0,0,0,0.18)",
                        }}
                    >

                        <Box
                            sx={{
                                width: 42,
                                height: 42,
                                minWidth: 42,

                                borderRadius: "12px",

                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",

                                background:
                                    "rgba(245,158,11,0.15)",

                                color: "#f59e0b",
                            }}
                        >
                            <WarningAmberOutlined />
                        </Box>


                        <Box sx={{ flex: 1 }}>

                            <Typography
                                sx={{
                                    color: "#f8fafc",
                                    fontWeight: 700,
                                    fontSize: "15px",
                                    mb: 0.5,
                                }}
                            >
                                Low Stock Alert
                            </Typography>

                            <Typography
                                sx={{
                                    color: "#94a3b8",
                                    fontSize: "13px",
                                    mb: 1,
                                }}
                            >
                                The following products are running low on stock:
                            </Typography>


                            <Box
                                sx={{
                                    display: "flex",
                                    flexWrap: "wrap",
                                    gap: 1,
                                }}
                            >

                                {lowStockItems.map((product) => (

                                    <Box
                                        key={product.id}
                                        sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 1,

                                            px: 1.5,
                                            py: 0.7,

                                            borderRadius: "8px",

                                            background:
                                                "rgba(15,23,42,0.65)",

                                            border:
                                                "1px solid rgba(255,255,255,0.07)",
                                        }}
                                    >

                                        <Typography
                                            sx={{
                                                color: "#e2e8f0",
                                                fontSize: "12px",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {product.name}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                color: "#f59e0b",
                                                fontSize: "12px",
                                                fontWeight: 800,
                                            }}
                                        >
                                            {product.current_stock} left
                                        </Typography>

                                    </Box>

                                ))}

                            </Box>

                        </Box>

                    </Box>

                )}


                {/* =====================================================
                    STATS
                ===================================================== */}

                <Grid
                    container
                    spacing={2.5}
                    sx={{ mb: 4 }}
                >

                    <Grid
                        size={{
                            xs: 12,
                            sm: 6,
                            md: 3,
                        }}
                    >

                        <StatCard
                            icon={<Inventory2Outlined />}
                            title="Total Products"
                            value={
                                summary.total_products ?? 0
                            }
                            subtitle="Products available"
                            accent="#8b5cf6"
                        />

                    </Grid>


                    <Grid
                        size={{
                            xs: 12,
                            sm: 6,
                            md: 3,
                        }}
                    >

                        <StatCard
                            icon={<Inventory2Outlined />}
                            title="Total Stock"
                            value={Number(
                                summary.total_stock || 0
                            ).toLocaleString()}
                            subtitle="Units in inventory"
                            accent="#06b6d4"
                        />

                    </Grid>


                    <Grid
                        size={{
                            xs: 12,
                            sm: 6,
                            md: 3,
                        }}
                    >

                        <StatCard
                            icon={<PaymentsOutlined />}
                            title="Today's Sales"
                            value={`Rs. ${Number(
                                summary.today_sales || 0
                            ).toLocaleString()}`}
                            subtitle="Today's revenue"
                            accent="#22c55e"
                        />

                    </Grid>


                    <Grid
                        size={{
                            xs: 12,
                            sm: 6,
                            md: 3,
                        }}
                    >

                        <StatCard
                            icon={<WarningAmberOutlined />}
                            title="Low Stock"
                            value={
                                summary.low_stock_products ?? 0
                            }
                            subtitle="Need attention"
                            accent="#f59e0b"
                        />

                    </Grid>

                </Grid>


                {/* =====================================================
                    MAIN GRID
                ===================================================== */}

                <Grid
                    container
                    spacing={2.5}
                >


                    {/* =================================================
                        SALES OVERVIEW
                    ================================================= */}

                    <Grid
                        size={{
                            xs: 12,
                            md: 8,
                        }}
                    >

                        <Paper className="dashboard-card sales-card">

                            <Box className="card-heading">

                                <Box>

                                    <Typography className="card-title">
                                        Sales Overview
                                    </Typography>

                                    <Typography className="card-subtitle">
                                        Your business performance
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

                                        Rs.{" "}

                                        {Number(
                                            summary.total_sales || 0
                                        ).toLocaleString()}

                                    </Typography>

                                    <Typography className="muted-text">
                                        Total Sales
                                    </Typography>

                                </Box>


                                <Box>

                                    <Typography className="big-number green">

                                        Rs.{" "}

                                        {Number(
                                            summary.total_received || 0
                                        ).toLocaleString()}

                                    </Typography>

                                    <Typography className="muted-text">
                                        Total Received
                                    </Typography>

                                </Box>


                                <Box>

                                    <Typography className="big-number orange">

                                        Rs.{" "}

                                        {Number(
                                            summary.total_pending || 0
                                        ).toLocaleString()}

                                    </Typography>

                                    <Typography className="muted-text">
                                        Pending
                                    </Typography>

                                </Box>

                            </Box>


                            <Box className="fake-chart">

                                <Box className="chart-bars">

                                    {[
                                        35,
                                        48,
                                        42,
                                        65,
                                        54,
                                        76,
                                        68,
                                        88,
                                        72,
                                        95,
                                    ].map(
                                        (
                                            height,
                                            index
                                        ) => (

                                            <Box
                                                key={index}
                                                className="chart-bar"
                                                sx={{
                                                    height:
                                                        `${height}%`,
                                                }}
                                            />

                                        )
                                    )}

                                </Box>


                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    className="chart-labels"
                                >

                                    <span>Mon</span>
                                    <span>Tue</span>
                                    <span>Wed</span>
                                    <span>Thu</span>
                                    <span>Fri</span>
                                    <span>Sat</span>
                                    <span>Sun</span>

                                </Stack>

                            </Box>

                        </Paper>

                    </Grid>


                    {/* =================================================
                        QUICK ACTIONS
                    ================================================= */}

                    <Grid
                        size={{
                            xs: 12,
                            md: 4,
                        }}
                    >

                        <Paper className="dashboard-card">

                            <Typography className="card-title">
                                Quick Actions
                            </Typography>

                            <Typography className="card-subtitle">
                                Manage your store
                            </Typography>


                            <Stack
                                spacing={1.5}
                                mt={3}
                            >

                                <Box
                                    className="quick-action purple"
                                    onClick={() =>
                                        window.location.href =
                                            "/sales/new"
                                    }
                                >

                                    <ShoppingCartOutlined />

                                    <Box>

                                        <Typography>
                                            New Sale
                                        </Typography>

                                        <span>
                                            Create a new sale
                                        </span>

                                    </Box>

                                </Box>


                                <Box
                                    className="quick-action cyan"
                                    onClick={() =>
                                        window.location.href =
                                            "/products"
                                    }
                                >

                                    <Inventory2Outlined />

                                    <Box>

                                        <Typography>
                                            Products
                                        </Typography>

                                        <span>
                                            Manage inventory
                                        </span>

                                    </Box>

                                </Box>


                                <Box
                                    className="quick-action green"
                                    onClick={() =>
                                        window.location.href =
                                            "/purchases"
                                    }
                                >

                                    <PaymentsOutlined />

                                    <Box>

                                        <Typography>
                                            Purchases
                                        </Typography>

                                        <span>
                                            Manage purchases
                                        </span>

                                    </Box>

                                </Box>

                            </Stack>

                        </Paper>

                    </Grid>


                    {/* =================================================
                        DAILY BUSINESS HISTORY
                    ================================================= */}

                    <Grid
                        size={{
                            xs: 12,
                        }}
                    >

                        <Paper className="dashboard-card">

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


                            {/* =================================================
                                DATE SEARCH
                            ================================================= */}

                            <Box
                                sx={{
                                    mt: 2,
                                    p: 2,
                                    borderRadius: "14px",

                                    background:
                                        "rgba(139,92,246,0.07)",

                                    border:
                                        "1px solid rgba(139,92,246,0.18)",

                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.5,
                                    flexWrap: "wrap",
                                }}
                            >

                                <CalendarMonthOutlined
                                    sx={{
                                        color: "#a78bfa",
                                    }}
                                />


                                <TextField
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) =>
                                        setSelectedDate(
                                            e.target.value
                                        )
                                    }
                                    size="small"
                                    sx={{
                                        minWidth: {
                                            xs: "100%",
                                            sm: 210,
                                        },

                                        "& .MuiInputBase-root": {
                                            color: "#f8fafc",
                                            background:
                                                "rgba(191, 101, 233, 0.7)",
                                            borderRadius:
                                                "10px",
                                        },

                                        "& .MuiOutlinedInput-notchedOutline": {
                                            borderColor:
                                                "rgba(255,255,255,0.12)",
                                        },

                                        "& .MuiSvgIcon-root": {
                                            color:
                                                "#a78bfa",
                                        },

                                        "& input": {
                                            color:
                                                "#f8fafc",
                                        },

                                        "& input::-webkit-calendar-picker-indicator": {
                                            filter:
                                                "invert(1)",
                                            cursor:
                                                "pointer",
                                        },
                                    }}
                                />


                                <Button
                                    variant="contained"
                                    startIcon={
                                        searchingDate ? (
                                            <CircularProgress
                                                size={18}
                                                sx={{
                                                    color:
                                                        "#fff",
                                                }}
                                            />
                                        ) : (
                                            <SearchOutlined />
                                        )
                                    }
                                    onClick={
                                        handleDateSearch
                                    }
                                    disabled={
                                        !selectedDate ||
                                        searchingDate
                                    }
                                    sx={{
                                        minHeight: 40,
                                        borderRadius:
                                            "10px",

                                        background:
                                            "linear-gradient(135deg,#7c3aed,#9333ea)",

                                        textTransform:
                                            "none",

                                        fontWeight: 700,

                                        "&:hover": {
                                            background:
                                                "linear-gradient(135deg,#6d28d9,#7e22ce)",
                                        },
                                    }}
                                >
                                    Search Date
                                </Button>


                            <Button
    variant="outlined"
    startIcon={<ClearOutlined />}
    onClick={handleClearDate}
    disabled={!selectedDate && !dashboard?.selected_date}
    sx={{
        minHeight: 40,
        borderRadius: "10px",

        color: "#ffffff",

        borderColor: "rgba(255,255,255,0.35)",

        background: "rgba(255,255,255,0.05)",

        textTransform: "none",
        fontWeight: 700,

        "& .MuiSvgIcon-root": {
            color: "#ffffff",
        },

        "&:hover": {
            borderColor: "#ffffff",
            color: "#ffffff",
            background: "rgba(255,255,255,0.10)",
        },

        "&.Mui-disabled": {
            color: "rgba(255,255,255,0.45)",
            borderColor: "rgba(255,255,255,0.15)",
        },
    }}
>
    Show All
</Button>
                            </Box>


                            {/* =================================================
                                SELECTED DATE
                            ================================================= */}

                            {dashboard?.selected_date && (

                                <Box
                                    sx={{
                                        mt: 1.5,
                                        display: "flex",
                                        alignItems:
                                            "center",
                                        gap: 1,
                                    }}
                                >

                                    <Typography
                                        sx={{
                                            color:
                                                "#a78bfa",
                                            fontSize:
                                                "13px",
                                            fontWeight:
                                                600,
                                        }}
                                    >
                                        Showing history for:
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color:
                                                "#f8fafc",
                                            fontSize:
                                                "13px",
                                            fontWeight:
                                                700,
                                        }}
                                    >
                                        {formatDate(
                                            dashboard.selected_date
                                        )}
                                    </Typography>

                                </Box>

                            )}


                            <Divider
                                className="dark-divider"
                                sx={{ mt: 2 }}
                            />


                            {/* =================================================
                                HISTORY TABLE
                            ================================================= */}

                            {dailyHistory.length === 0 ? (

                                <Box
                                    sx={{
                                        py: 5,
                                        textAlign:
                                            "center",
                                    }}
                                >

                                    <CalendarMonthOutlined
                                        sx={{
                                            fontSize: 42,
                                            color:
                                                "#64748b",
                                            mb: 1,
                                        }}
                                    />

                                    <Typography
                                        className="muted-text"
                                    >
                                        No business data found for this date.
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color:
                                                "#64748b",
                                            fontSize:
                                                "12px",
                                            mt: 0.5,
                                        }}
                                    >
                                        Try another date or click "Show All".
                                    </Typography>

                                </Box>

                            ) : (

                                <Box
                                    sx={{
                                        overflowX:
                                            "auto",
                                        mt: 2,
                                    }}
                                >

                                    <Box
                                        sx={{
                                            minWidth:
                                                "850px",
                                        }}
                                    >

                                        {/* TABLE HEADER */}

                                        <Box
                                            sx={{
                                                display:
                                                    "grid",

                                                gridTemplateColumns:
                                                    "1.3fr 1fr 1fr 1fr 1fr 1fr",

                                                gap: 2,

                                                p: 2,

                                                borderRadius:
                                                    "12px",

                                                background:
                                                    "rgba(255,255,255,0.04)",

                                                mb: 1,
                                            }}
                                        >

                                            {[
                                                "Date",
                                                "Sales",
                                                "Received",
                                                "Pending",
                                                "Purchases",
                                                "Purchase Paid",
                                            ].map(
                                                (
                                                    heading
                                                ) => (

                                                    <Typography
                                                        key={
                                                            heading
                                                        }
                                                        sx={{
                                                            color:
                                                                "#94a3b8",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        {
                                                            heading
                                                        }
                                                    </Typography>

                                                )
                                            )}

                                        </Box>


                                        {/* DAILY ROWS */}

                                        {dailyHistory.map(
                                            (day) => (

                                                <Box
                                                    key={
                                                        day.date
                                                    }
                                                    sx={{
                                                        display:
                                                            "grid",

                                                        gridTemplateColumns:
                                                            "1.3fr 1fr 1fr 1fr 1fr 1fr",

                                                        gap: 2,

                                                        p: 2,

                                                        borderBottom:
                                                            "1px solid rgba(255,255,255,0.08)",

                                                        alignItems:
                                                            "center",
                                                    }}
                                                >

                                                    <Typography
                                                        sx={{
                                                            color:
                                                                "#f8fafc",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >

                                                        {formatDate(
                                                            day.date
                                                        )}

                                                        {day.date ===
                                                            today && (

                                                            <Typography
                                                                component="span"
                                                                sx={{
                                                                    ml: 1,
                                                                    fontSize:
                                                                        "12px",
                                                                    fontWeight:
                                                                        700,
                                                                    color:
                                                                        "#22c55e",
                                                                }}
                                                            >
                                                                TODAY
                                                            </Typography>

                                                        )}

                                                    </Typography>


                                                    <Typography
                                                        sx={{
                                                            color:
                                                                "#f8fafc",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        Rs.{" "}
                                                        {Number(
                                                            day.sales ||
                                                            0
                                                        ).toLocaleString()}
                                                    </Typography>


                                                    <Typography
                                                        sx={{
                                                            color:
                                                                "#22c55e",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        Rs.{" "}
                                                        {Number(
                                                            day.received ||
                                                            0
                                                        ).toLocaleString()}
                                                    </Typography>


                                                    <Typography
                                                        sx={{
                                                            color:
                                                                Number(
                                                                    day.pending ||
                                                                    0
                                                                ) > 0
                                                                    ? "#f59e0b"
                                                                    : "#f8fafc",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        Rs.{" "}
                                                        {Number(
                                                            day.pending ||
                                                            0
                                                        ).toLocaleString()}
                                                    </Typography>


                                                    <Typography
                                                        sx={{
                                                            color:
                                                                "#38bdf8",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        Rs.{" "}
                                                        {Number(
                                                            day.purchases ||
                                                            0
                                                        ).toLocaleString()}
                                                    </Typography>


                                                    <Typography
                                                        sx={{
                                                            color:
                                                                "#a78bfa",
                                                            fontWeight:
                                                                600,
                                                        }}
                                                    >
                                                        Rs.{" "}
                                                        {Number(
                                                            day.purchasePaid ||
                                                            0
                                                        ).toLocaleString()}
                                                    </Typography>

                                                </Box>

                                            )
                                        )}

                                    </Box>

                                </Box>

                            )}

                        </Paper>

                    </Grid>


                    {/* =================================================
                        RECENT SALES
                    ================================================= */}

                    <Grid
                        size={{
                            xs: 12,
                            md: 7,
                        }}
                    >

                        <Paper className="dashboard-card">

                            <Box className="card-heading">

                                <Box>

                                    <Typography className="card-title">
                                        Recent Sales
                                    </Typography>

                                    <Typography className="card-subtitle">
                                        Latest transactions
                                    </Typography>

                                </Box>

                            </Box>


                            <Box className="sales-list">

                                {recentSales.length === 0 ? (

                                    <Typography className="muted-text">
                                        No recent sales.
                                    </Typography>

                                ) : (

                                    recentSales.map(
                                        (sale) => (

                                            <Box
                                                key={
                                                    sale.id
                                                }
                                                className="sale-row"
                                            >

                                                <Avatar className="sale-avatar">
                                                    $
                                                </Avatar>


                                                <Box
                                                    sx={{
                                                        flex: 1,
                                                    }}
                                                >

                                                    <Typography className="sale-customer">
                                                        {sale.customer_name ||
                                                            "Walk-in Customer"}
                                                    </Typography>

                                                    <Typography className="sale-invoice">
                                                        {
                                                            sale.invoice_number
                                                        }
                                                    </Typography>

                                                </Box>


                                                <Typography className="sale-amount">

                                                    Rs.{" "}

                                                    {Number(
                                                        sale.total_amount ||
                                                        0
                                                    ).toLocaleString()}

                                                </Typography>

                                            </Box>

                                        )
                                    )

                                )}

                            </Box>

                        </Paper>

                    </Grid>


                    {/* =================================================
                        LOW STOCK
                    ================================================= */}

                    <Grid
                        size={{
                            xs: 12,
                            md: 5,
                        }}
                    >

                        <Paper
                            className="dashboard-card"
                            sx={{
                                border:
                                    "1px solid rgba(245,158,11,0.25)",
                            }}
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
                                    sx={{
                                        color:
                                            "#f59e0b",
                                        fontSize: 28,
                                    }}
                                />

                            </Box>


                            <Divider className="dark-divider" />


                            {lowStockItems.length === 0 ? (

                                <Box
                                    sx={{
                                        py: 4,
                                        textAlign:
                                            "center",
                                    }}
                                >

                                    <Typography
                                        sx={{
                                            color:
                                                "#22c55e",
                                            fontWeight:
                                                600,
                                        }}
                                    >
                                        All products have healthy stock 🎉
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color:
                                                "#94a3b8",
                                            fontSize:
                                                13,
                                            mt: 0.5,
                                        }}
                                    >
                                        No products need restocking.
                                    </Typography>

                                </Box>

                            ) : (

                                <Box sx={{ mt: 2 }}>


                                    <Box
                                        sx={{
                                            background:
                                                "rgba(245,158,11,0.10)",

                                            border:
                                                "1px solid rgba(245,158,11,0.25)",

                                            borderRadius:
                                                "12px",

                                            p: 1.5,

                                            mb: 2,
                                        }}
                                    >

                                        <Typography
                                            sx={{
                                                color:
                                                    "#fbbf24",
                                                fontWeight:
                                                    700,
                                                fontSize:
                                                    14,
                                            }}
                                        >
                                            ⚠️{" "}
                                            {
                                                lowStockItems.length
                                            }{" "}
                                            product
                                            {
                                                lowStockItems.length >
                                                1
                                                    ? "s"
                                                    : ""
                                            }{" "}
                                            {
                                                lowStockItems.length >
                                                1
                                                    ? "have"
                                                    : "has"
                                            }{" "}
                                            low stock
                                        </Typography>


                                        <Typography
                                            sx={{
                                                color:
                                                    "#94a3b8",
                                                fontSize:
                                                    12,
                                                mt: 0.5,
                                            }}
                                        >
                                            Please restock these products soon.
                                        </Typography>

                                    </Box>


                                    <Box
                                        sx={{
                                            display:
                                                "flex",
                                            flexDirection:
                                                "column",
                                            gap: 1,
                                        }}
                                    >

                                        {lowStockItems.map(
                                            (
                                                product
                                            ) => (

                                                <Box
                                                    key={
                                                        product.id
                                                    }
                                                    sx={{
                                                        display:
                                                            "flex",
                                                        alignItems:
                                                            "center",
                                                        justifyContent:
                                                            "space-between",
                                                        background:
                                                            "rgba(255,255,255,0.03)",
                                                        border:
                                                            "1px solid rgba(255,255,255,0.06)",
                                                        borderRadius:
                                                            "10px",
                                                        p: 1.5,
                                                    }}
                                                >

                                                    <Box
                                                        sx={{
                                                            minWidth:
                                                                0,
                                                        }}
                                                    >

                                                        <Typography
                                                            sx={{
                                                                color:
                                                                    "#f8fafc",
                                                                fontWeight:
                                                                    600,
                                                                fontSize:
                                                                    14,
                                                                overflow:
                                                                    "hidden",
                                                                textOverflow:
                                                                    "ellipsis",
                                                                whiteSpace:
                                                                    "nowrap",
                                                            }}
                                                        >
                                                            {
                                                                product.name
                                                            }
                                                        </Typography>


                                                        <Typography
                                                            sx={{
                                                                color:
                                                                    "#64748b",
                                                                fontSize:
                                                                    12,
                                                                mt: 0.3,
                                                            }}
                                                        >
                                                            SKU:{" "}
                                                            {
                                                                product.sku
                                                            }
                                                        </Typography>

                                                    </Box>


                                                    <Box
                                                        sx={{
                                                            ml: 2,
                                                            textAlign:
                                                                "right",
                                                            flexShrink:
                                                                0,
                                                        }}
                                                    >

                                                        <Typography
                                                            sx={{
                                                                color:
                                                                    "#f59e0b",
                                                                fontWeight:
                                                                    800,
                                                                fontSize:
                                                                    18,
                                                            }}
                                                        >
                                                            {
                                                                product.current_stock
                                                            }
                                                        </Typography>


                                                        <Typography
                                                            sx={{
                                                                color:
                                                                    "#64748b",
                                                                fontSize:
                                                                    11,
                                                            }}
                                                        >
                                                            remaining
                                                        </Typography>

                                                    </Box>

                                                </Box>

                                            )
                                        )}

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
