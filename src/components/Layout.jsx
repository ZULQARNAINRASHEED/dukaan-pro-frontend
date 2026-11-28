import { useState } from "react";

import {
    AppBar,
    Avatar,
    Box,
    Button,
    Dialog,
    DialogContent,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from "@mui/material";

import {
    DashboardOutlined,
    Inventory2Outlined,
    ShoppingCartOutlined,
    ReceiptLongOutlined,
    LocalShippingOutlined,
    AssessmentOutlined,
    SettingsOutlined,
    Menu,
    Logout,
    Close,
    WarningAmberRounded,
    PeopleOutlined,
    TrendingUp,
} from "@mui/icons-material";

import { useLocation, useNavigate } from "react-router-dom";
import "./Layout.css";

const drawerWidth = 250;

function Layout({ children }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

    const menuItems = [
        {
            label: "Dashboard",
            path: "/dashboard",
            icon: <DashboardOutlined />,
        },
        {
            label: "Products",
            path: "/products",
            icon: <Inventory2Outlined />,
        },
        {
            label: "New Sale",
            path: "/sales/new",
            icon: <ShoppingCartOutlined />,
        },
        {
            label: "Sales",
            path: "/sales",
            icon: <ReceiptLongOutlined />,
        },
        {
            label: "Purchases",
            path: "/purchases",
            icon: <LocalShippingOutlined />,
        },
        {
            label: "Stock",
            path: "/stock",
            icon: <Inventory2Outlined />,
        },
        {
            label: "Reports",
            path: "/reports",
            icon: <AssessmentOutlined />,
        },
        {
            label: "Customers",
            path: "/customers",
            icon: <PeopleOutlined />,
        },
        {
            label: "Suppliers",
            path: "/suppliers",
            icon: <LocalShippingOutlined />,
        },
        {
            label: "Expenses",
            path: "/expenses",
            icon: <ReceiptLongOutlined />,
        },
        {
            label: "Profit Report",
            path: "/reports/profit",
            icon: <TrendingUp />,
        },
    ];

    const handleLogoutClick = () => {
        setLogoutDialogOpen(true);
    };

    const handleCancelLogout = () => {
        setLogoutDialogOpen(false);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setLogoutDialogOpen(false);
        setMobileOpen(false);

        navigate("/login");
    };

    const handleNavigation = (path) => {
        navigate(path);
        setMobileOpen(false);
    };

    return (
        <Box className="layout-root">

            {/* =====================================================
                TOP NAVBAR
            ===================================================== */}

            <AppBar
                position="fixed"
                className="top-navbar"
                sx={{
                    width: {
                        xs: "100%",
                        md: `calc(100% - ${drawerWidth}px)`,
                    },
                    ml: {
                        xs: 0,
                        md: `${drawerWidth}px`,
                    },
                }}
            >

                <Toolbar className="navbar-toolbar">

                    <IconButton
                        className="mobile-menu"
                        onClick={() => setMobileOpen(true)}
                        sx={{
                            display: {
                                xs: "flex",
                                md: "none",
                            },
                            color: "inherit",
                        }}
                        aria-label="Open menu"
                    >
                        <Menu />
                    </IconButton>

                    <Box sx={{ flex: 1 }}>

                        <Typography className="navbar-page-title">

                            {location.pathname === "/dashboard"
                                ? "Dashboard"
                                : location.pathname === "/products"
                                ? "Products"
                                : location.pathname === "/products/add"
                                ? "Add Product"
                                : location.pathname === "/sales/new"
                                ? "New Sale"
                                : location.pathname === "/sales"
                                ? "Sales"
                                : location.pathname === "/purchases"
                                ? "Purchases"
                                : location.pathname === "/stock"
                                ? "Stock"
                                : location.pathname === "/reports"
                                ? "Reports"
                                : location.pathname === "/customers"
                                ? "Customers"
                                : location.pathname === "/suppliers"
                                ? "Suppliers"
                                : location.pathname === "/expenses"
                                ? "Expenses"
                                : location.pathname === "/reports/profit"
                                ? "Profit Report"
                                : location.pathname === "/settings"
                                ? "Settings"
                                : "Dukaan Pro"}

                        </Typography>

                    </Box>

                    <Box className="profile-area">

                        <Box className="profile-info">

                            <Typography className="profile-name">
                                Dukaan Admin
                            </Typography>

                            <Typography className="profile-role">
                                Administrator
                            </Typography>

                        </Box>

                        <Avatar className="profile-avatar">
                            A
                        </Avatar>

                    </Box>

                </Toolbar>

            </AppBar>


            {/* =====================================================
                DESKTOP SIDEBAR
            ===================================================== */}

            <Drawer
                variant="permanent"
                className="desktop-sidebar"
                sx={{
                    display: {
                        xs: "none",
                        md: "block",
                    },

                    "& .MuiDrawer-paper": {
                        width: drawerWidth,
                    },
                }}
            >

                <Sidebar
                    menuItems={menuItems}
                    location={location}
                    handleNavigation={handleNavigation}
                    handleLogout={handleLogoutClick}
                />

            </Drawer>


            {/* =====================================================
                MOBILE SIDEBAR
            ===================================================== */}

            <Drawer
                anchor="left"
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                ModalProps={{
                    keepMounted: true,
                }}
                sx={{
                    display: {
                        xs: "block",
                        md: "none",
                    },

                    "& .MuiDrawer-paper": {
                        width: drawerWidth,
                        boxSizing: "border-box",
                    },
                }}
            >

                <Box
                    sx={{
                        height: "100%",
                        position: "relative",
                    }}
                >

                    <IconButton
                        onClick={() => setMobileOpen(false)}
                        sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            zIndex: 10,
                            color: "#94a3b8",
                        }}
                        aria-label="Close menu"
                    >
                        <Close />
                    </IconButton>

                    <Sidebar
                        menuItems={menuItems}
                        location={location}
                        handleNavigation={handleNavigation}
                        handleLogout={handleLogoutClick}
                    />

                </Box>

            </Drawer>


            {/* =====================================================
                PAGE CONTENT
            ===================================================== */}

            <Box
                component="main"
                className="main-content"
                sx={{
                    ml: {
                        xs: 0,
                        md: `${drawerWidth}px`,
                    },
                }}
            >

                <Toolbar />

                {children}

            </Box>


            {/* =====================================================
                LOGOUT CONFIRMATION
            ===================================================== */}

            <Dialog
                open={logoutDialogOpen}
                onClose={handleCancelLogout}
                fullWidth
                maxWidth="xs"
                PaperProps={{
                    sx: {
                        backgroundColor: "#0f172a !important",
                        backgroundImage: "none !important",
                        color: "#f8fafc !important",
                        border: "1px solid #6d28d9",
                        borderRadius: "20px",
                        boxShadow:
                            "0 25px 70px rgba(0,0,0,0.8)",
                        overflow: "hidden",
                    },
                }}
                BackdropProps={{
                    sx: {
                        backgroundColor:
                            "rgba(0,0,0,0.75)",
                    },
                }}
            >

                <DialogContent
                    sx={{
                        backgroundColor: "#0f172a !important",
                        color: "#f8fafc !important",
                        padding: "32px !important",
                        textAlign: "center",
                    }}
                >

                    {/* ICON */}

                    <Box
                        sx={{
                            width: 64,
                            height: 64,
                            margin: "0 auto 20px",
                            borderRadius: "18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor:
                                "rgba(139,92,246,0.15)",
                            border:
                                "1px solid rgba(139,92,246,0.4)",
                        }}
                    >

                        <WarningAmberRounded
                            sx={{
                                fontSize: 34,
                                color: "#a78bfa !important",
                            }}
                        />

                    </Box>


                    {/* TITLE */}

                    <Typography
                        sx={{
                            color:
                                "#ffffff !important",
                            fontSize: "23px",
                            fontWeight: 700,
                            marginBottom: "8px",
                        }}
                    >
                        Confirm Logout
                    </Typography>


                    {/* DESCRIPTION */}

                    <Typography
                        sx={{
                            color:
                                "#94a3b8 !important",
                            fontSize: "14px",
                            lineHeight: 1.7,
                            maxWidth: "300px",
                            margin:
                                "0 auto 28px",
                        }}
                    >
                        Are you sure you want to logout
                        from Dukaan Pro?
                    </Typography>


                    {/* BUTTONS */}

                    <Box
                        sx={{
                            display: "flex",
                            gap: "12px",
                            width: "100%",
                        }}
                    >

                        {/* CANCEL */}

                        <Button
                            onClick={handleCancelLogout}
                            sx={{
                                flex: 1,
                                minHeight: "46px",
                                borderRadius: "11px",
                                color:
                                    "#cbd5e1 !important",
                                border:
                                    "1px solid rgba(148,163,184,0.3)",
                                backgroundColor:
                                    "rgba(255,255,255,0.04)",
                                fontWeight: 600,
                                textTransform: "none",

                                "&:hover": {
                                    backgroundColor:
                                        "rgba(255,255,255,0.08)",
                                },
                            }}
                        >
                            Cancel
                        </Button>


                        {/* LOGOUT */}

                        <Button
                            onClick={handleLogout}
                            startIcon={<Logout />}
                            sx={{
                                flex: 1,
                                minHeight: "46px",
                                borderRadius: "11px",
                                color:
                                    "#ffffff !important",
                                background:
                                    "linear-gradient(135deg,#8b5cf6,#6d28d9)",
                                fontWeight: 700,
                                textTransform: "none",

                                "&:hover": {
                                    background:
                                        "linear-gradient(135deg,#9f67ff,#7c3aed)",
                                },
                            }}
                        >
                            Logout
                        </Button>

                    </Box>

                </DialogContent>

            </Dialog>

        </Box>
    );
}


/* =====================================================
   SIDEBAR
===================================================== */

function Sidebar({
    menuItems,
    location,
    handleNavigation,
    handleLogout,
}) {

    return (

        <Box className="sidebar-container">

            {/* LOGO */}

            <Box className="brand-area">

                <Box className="brand-icon">
                    D
                </Box>

                <Box>

                    <Typography className="brand-name">
                        DUKAAN
                    </Typography>

                    <Typography className="brand-subtitle">
                        PRO
                    </Typography>

                </Box>

            </Box>


            <Divider className="sidebar-divider" />


            {/* MENU */}

            <Typography className="menu-label">
                MENU
            </Typography>


            <List className="sidebar-list">

                {menuItems.map((item) => {

                    const active =
                        location.pathname === item.path ||
                        (
                            item.path === "/products" &&
                            location.pathname === "/products/add"
                        );

                    return (

                        <ListItemButton
                            key={item.path}
                            className={`sidebar-item ${
                                active ? "active" : ""
                            }`}
                            onClick={() =>
                                handleNavigation(item.path)
                            }
                        >

                            <ListItemIcon className="sidebar-icon">
                                {item.icon}
                            </ListItemIcon>

                            <ListItemText
                                primary={item.label}
                            />

                        </ListItemButton>

                    );

                })}

            </List>


            {/* BOTTOM */}

            <Box className="sidebar-bottom">

                {/* SETTINGS */}

                <ListItemButton
                    className={`sidebar-item ${
                        location.pathname === "/settings"
                            ? "active"
                            : ""
                    }`}
                    onClick={() =>
                        handleNavigation("/settings")
                    }
                >

                    <ListItemIcon className="sidebar-icon">
                        <SettingsOutlined />
                    </ListItemIcon>

                    <ListItemText primary="Settings" />

                </ListItemButton>


                {/* LOGOUT */}

                <ListItemButton
                    className="sidebar-item logout-item"
                    onClick={handleLogout}
                >

                    <ListItemIcon className="sidebar-icon">
                        <Logout />
                    </ListItemIcon>

                    <ListItemText primary="Logout" />

                </ListItemButton>


                {/* FOOTER */}

                <Box className="sidebar-footer">

                    <Typography>
                        Dukaan Pro
                    </Typography>

                    <span>
                        Inventory Management
                    </span>

                </Box>

            </Box>

        </Box>
    );
}

export default Layout;
