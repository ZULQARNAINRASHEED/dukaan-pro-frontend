import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Snackbar,
    TextField,
    Typography,
} from "@mui/material";

import {
    Add,
    Delete,
    Edit,
    Inventory2Outlined,
    Search,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./Products.css";

// =========================
// CATEGORY EMOJI MAP
// Matched by lowercase category name.
// New categories from the API get an emoji
// automatically - nothing is hardcoded here.
// =========================

const CATEGORY_EMOJIS = [
    {
        match: ["grocery", "food", "kiryana", "kirana"],
        emoji: "🛒",
    },
    { match: ["electronic"], emoji: "📱" },
    {
        match: ["clothing", "fashion", "apparel", "garment"],
        emoji: "👕",
    },
    { match: ["footwear", "shoe"], emoji: "👟" },
    { match: ["home", "kitchen"], emoji: "🏠" },
    {
        match: ["beauty", "personal", "cosmetic"],
        emoji: "💄",
    },
    {
        match: ["health", "pharmacy", "medicine", "medical"],
        emoji: "💊",
    },
    { match: ["mobile", "accessor"], emoji: "🎧" },
    { match: ["stationery", "office"], emoji: "📎" },
    { match: ["hardware", "tool"], emoji: "🔧" },
    { match: ["toy", "game"], emoji: "🧸" },
    { match: ["sport", "fitness", "gym"], emoji: "⚽" },
    { match: ["furniture"], emoji: "🪑" },
    { match: ["auto", "vehicle", "car", "bike"], emoji: "🚗" },
];

function getCategoryEmoji(name) {
    const lower = (name || "").toLowerCase();

    for (const entry of CATEGORY_EMOJIS) {
        if (entry.match.some((word) => lower.includes(word))) {
            return entry.emoji;
        }
    }

    return "🛍️";
}


function Products() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [stockFilter, setStockFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
    });

    // DELETE DIALOG
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        product: null,
    });

    // =========================
    // FETCH PRODUCTS
    // =========================

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products");

            setProducts(response.data.data || []);
        } catch (err) {
            console.error("Products error:", err);

            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.message ||
                    "Failed to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // FETCH CATEGORIES
    // =========================

    const fetchCategories = async () => {
        try {
            const response = await api.get("/categories");

            setCategories(response.data.data || []);
        } catch (err) {
            console.error("Categories error:", err);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    // =========================
    // OPEN DELETE POPUP
    // =========================

    const handleDeleteClick = (product) => {
        setDeleteDialog({
            open: true,
            product: product,
        });
    };

    // =========================
    // CLOSE DELETE POPUP
    // =========================

    const handleDeleteCancel = () => {
        setDeleteDialog({
            open: false,
            product: null,
        });
    };

    // =========================
    // CONFIRM DELETE
    // =========================

    const handleDeleteConfirm = async () => {
        const product = deleteDialog.product;

        if (!product) return;

        try {
            await api.delete(`/products/${product.id}`);

            setProducts((previous) =>
                previous.filter(
                    (item) => item.id !== product.id
                )
            );

            setSnackbar({
                open: true,
                message: "Product deleted successfully.",
            });

            handleDeleteCancel();
        } catch (err) {
            console.error("Delete error:", err);

            setSnackbar({
                open: true,
                message:
                    err.response?.data?.message ||
                    "Failed to delete product.",
            });

            handleDeleteCancel();
        }
    };

    // =========================
    // FILTER PRODUCTS
    // =========================

    const filteredProducts = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return products.filter((product) => {
            const matchesSearch =
                product.name
                    ?.toLowerCase()
                    .includes(searchText) ||
                product.sku
                    ?.toLowerCase()
                    .includes(searchText);

            const matchesCategory =
                categoryFilter === "all" ||
                String(product.category_id) ===
                    String(categoryFilter);

            const stock = Number(product.current_stock) || 0;

            const minimumStock =
                Number(product.minimum_stock) || 0;

            let matchesStock = true;

            if (stockFilter === "in_stock") {
                matchesStock = stock > minimumStock;
            }

            if (stockFilter === "low_stock") {
                matchesStock =
                    stock > 0 && stock <= minimumStock;
            }

            if (stockFilter === "out_of_stock") {
                matchesStock = stock === 0;
            }

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock
            );
        });
    }, [
        products,
        search,
        categoryFilter,
        stockFilter,
    ]);

    // =========================
    // PRODUCT COUNT PER CATEGORY
    // (shown as a badge on each chip)
    // =========================

    const categoryCounts = useMemo(() => {
        const counts = {};

        products.forEach((product) => {
            const key = String(product.category_id);
            counts[key] = (counts[key] || 0) + 1;
        });

        return counts;
    }, [products]);

    // =========================
    // CLEAR FILTERS
    // =========================

    const clearFilters = () => {
        setSearch("");
        setCategoryFilter("all");
        setStockFilter("all");
    };

    return (
        <Box className="products-page">

            {/* ================= HEADER ================= */}

            <Box className="products-header">

                <Box>
                    <Typography className="products-eyebrow">
                        DUKAAN PRO
                    </Typography>

                    <Typography className="products-title">
                        Products
                    </Typography>

                    <Typography className="products-subtitle">
                        Manage your shop inventory
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<Add />}
                    className="add-product-btn"
                    onClick={() =>
                        navigate("/products/add")
                    }
                >
                    Add Product
                </Button>

            </Box>

            {/* ================= FILTERS ================= */}

            <Card className="products-filter-card">

                <Box className="products-filter-grid">

                    {/* SEARCH */}

                    <TextField
                        fullWidth
                        placeholder="Search product name or SKU..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        className="product-search-field"
                        InputProps={{
                            startAdornment: (
                                <Search className="search-icon" />
                            ),
                        }}
                    />

                    {/* STOCK */}

                    <FormControl fullWidth>
                        <InputLabel>
                            Stock Status
                        </InputLabel>

                        <Select
                            value={stockFilter}
                            label="Stock Status"
                            onChange={(e) =>
                                setStockFilter(
                                    e.target.value
                                )
                            }
                        >
                            <MenuItem value="all">
                                All Stock
                            </MenuItem>

                            <MenuItem value="in_stock">
                                In Stock
                            </MenuItem>

                            <MenuItem value="low_stock">
                                Low Stock
                            </MenuItem>

                            <MenuItem value="out_of_stock">
                                Out of Stock
                            </MenuItem>
                        </Select>
                    </FormControl>

                    {/* CLEAR */}

                    <Button
                        variant="outlined"
                        className="clear-filter-btn"
                        onClick={clearFilters}
                    >
                        Clear
                    </Button>

                </Box>

                {/* ================= CATEGORY CHIPS ================= */}
                {/* Animated chips replace the old category dropdown. */}
                {/* They use the same filter values ("all" or category.id). */}

                <Box className="category-chips-row">
                    <button
                        type="button"
                        className={`category-chip ${
                            categoryFilter === "all" ? "active" : ""
                        }`}
                        style={{ animationDelay: "0ms" }}
                        onClick={() => setCategoryFilter("all")}
                    >
                        <span className="chip-icon">🛍️</span>
                        <span className="chip-label">All</span>
                        <span className="chip-count">
                            {products.length}
                        </span>
                    </button>

                    {categories.map((category, index) => (
                        <button
                            type="button"
                            key={category.id}
                            className={`category-chip ${
                                String(categoryFilter) ===
                                String(category.id)
                                    ? "active"
                                    : ""
                            }`}
                            style={{
                                animationDelay: `${(index + 1) * 40}ms`,
                            }}
                            onClick={() =>
                                setCategoryFilter(category.id)
                            }
                        >
                            <span className="chip-icon">
                                {getCategoryEmoji(category.name)}
                            </span>
                            <span className="chip-label">
                                {category.name}
                            </span>
                            <span className="chip-count">
                                {categoryCounts[
                                    String(category.id)
                                ] || 0}
                            </span>
                        </button>
                    ))}
                </Box>

            </Card>

            {/* ================= ERROR ================= */}

            {error && (
                <Alert
                    severity="error"
                    className="products-alert"
                >
                    {error}
                </Alert>
            )}

            {/* ================= RESULT COUNT ================= */}

            {!loading && !error && (
                <Box className="products-result-bar">

                    <Typography>
                        Showing{" "}
                        <strong>
                            {filteredProducts.length}
                        </strong>{" "}
                        of{" "}
                        <strong>
                            {products.length}
                        </strong>{" "}
                        products
                    </Typography>

                </Box>
            )}

            {/* ================= LOADING ================= */}

            {loading ? (
                <Box className="products-loading">

                    <CircularProgress />

                    <Typography>
                        Loading products...
                    </Typography>

                </Box>

            ) : filteredProducts.length === 0 ? (

                /* ================= EMPTY ================= */

                <Card className="empty-products">

                    <Inventory2Outlined />

                    <Typography className="empty-title">
                        No products found
                    </Typography>

                    <Typography className="empty-text">
                        {search ||
                        categoryFilter !== "all" ||
                        stockFilter !== "all"
                            ? "Try changing your filters."
                            : "Add your first product to start managing inventory."}
                    </Typography>

                    {products.length === 0 ? (
                        <Button
                            variant="contained"
                            startIcon={<Add />}
                            onClick={() =>
                                navigate(
                                    "/products/add"
                                )
                            }
                        >
                            Add Product
                        </Button>
                    ) : (
                        <Button
                            variant="outlined"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </Button>
                    )}

                </Card>

            ) : (

                /* ================= PRODUCT GRID ================= */

                <Box
                    className="products-grid grid-animated"
                    key={`${categoryFilter}-${search}-${stockFilter}`}
                >

                    {filteredProducts.map(
                        (product, index) => {

                            const stock =
                                Number(
                                    product.current_stock
                                ) || 0;

                            const minimumStock =
                                Number(
                                    product.minimum_stock
                                ) || 0;

                            const isOutOfStock =
                                stock === 0;

                            const lowStock =
                                !isOutOfStock &&
                                stock <= minimumStock;

                            const categoryName =
                                product.category
                                    ?.name ||
                                "Uncategorized";

                            return (
                                <Card
                                    key={product.id}
                                    className="product-card card-enter"
                                    style={{
                                        animationDelay: `${Math.min(index, 11) * 40}ms`,
                                    }}
                                >

                                    <CardContent>

                                        {/* TOP */}

                                        <Box className="product-card-top">

                                            <Box className="product-icon">
                                                <Inventory2Outlined />
                                            </Box>

                                            <Chip
                                                label={
                                                    isOutOfStock
                                                        ? "Out of Stock"
                                                        : lowStock
                                                        ? "Low Stock"
                                                        : "In Stock"
                                                }
                                                size="small"
                                                className={
                                                    isOutOfStock
                                                        ? "stock-chip out"
                                                        : lowStock
                                                        ? "stock-chip low"
                                                        : "stock-chip"
                                                }
                                            />

                                        </Box>

                                        {/* CATEGORY */}

                                        <Typography className="product-category">
                                            {categoryName}
                                        </Typography>

                                        {/* NAME */}

                                        <Typography className="product-name">
                                            {product.name ||
                                                "Unnamed Product"}
                                        </Typography>

                                        {/* SKU */}

                                        <Typography className="product-sku">
                                            SKU:{" "}
                                            {product.sku ||
                                                "N/A"}
                                        </Typography>

                                        {/* INFO */}

                                        <Box className="product-info">

                                            <Box>
                                                <span>
                                                    Sale Price
                                                </span>

                                                <strong>
                                                    Rs.{" "}
                                                    {Number(
                                                        product.sale_price ||
                                                            0
                                                    ).toLocaleString()}
                                                </strong>
                                            </Box>

                                            <Box>
                                                <span>
                                                    Stock
                                                </span>

                                                <strong>
                                                    {stock}{" "}
                                                    {product.unit ||
                                                        ""}
                                                </strong>
                                            </Box>

                                        </Box>

                                        {/* MIN STOCK */}

                                        <Box className="minimum-stock-info">
                                            Minimum Stock:{" "}
                                            {minimumStock}{" "}
                                            {product.unit ||
                                                ""}
                                        </Box>

                                        {/* ACTIONS */}

                                        <Box className="product-actions">

                                            {/* EDIT */}

                                            <IconButton
                                                className="edit-product-btn"
                                                onClick={() =>
                                                    navigate(
                                                        `/products/edit/${product.id}`
                                                    )
                                                }
                                            >
                                                <Edit />
                                            </IconButton>

                                            {/* DELETE */}

                                            <IconButton
                                                className="delete-product-btn"
                                                onClick={() =>
                                                    handleDeleteClick(
                                                        product
                                                    )
                                                }
                                            >
                                                <Delete />
                                            </IconButton>

                                        </Box>

                                    </CardContent>

                                </Card>
                            );
                        }
                    )}

                </Box>
            )}

            {/* ================= DELETE POPUP ================= */}

            <Dialog
                open={deleteDialog.open}
                onClose={handleDeleteCancel}
                PaperProps={{
                    sx: {
                        backgroundColor: "#111111",
                        color: "#ffffff",
                        borderRadius: 3,
                        border: "1px solid rgba(139, 92, 246, 0.35)",
                        minWidth: {
                            xs: "90%",
                            sm: 420,
                        },
                    },
                }}
            >

                <DialogTitle
                    sx={{
                        fontWeight: 700,
                        color: "#ffffff",
                    }}
                >
                    Delete Product?
                </DialogTitle>

                <DialogContent>

                    <DialogContentText
                        sx={{
                            color: "#a1a1aa",
                            lineHeight: 1.7,
                        }}
                    >
                        Are you sure you want to delete{" "}
                        <strong
                            style={{
                                color: "#ffffff",
                            }}
                        >
                            {deleteDialog.product?.name}
                        </strong>
                        ?

                        <br />

                        This action cannot be undone.
                    </DialogContentText>

                </DialogContent>

                <DialogActions
                    sx={{
                        padding: "16px 24px 20px",
                        gap: 1,
                    }}
                >

                    <Button
                        onClick={handleDeleteCancel}
                        sx={{
                            color: "#a1a1aa",
                            fontWeight: 600,

                            "&:hover": {
                                backgroundColor:
                                    "rgba(255,255,255,0.05)",
                            },
                        }}
                    >
                        Cancel
                    </Button>

                    <Button
                        onClick={handleDeleteConfirm}
                        variant="contained"
                        sx={{
                            backgroundColor: "#ef4444",
                            color: "#ffffff",
                            fontWeight: 700,

                            "&:hover": {
                                backgroundColor: "#dc2626",
                            },
                        }}
                    >
                        Delete
                    </Button>

                </DialogActions>

            </Dialog>

            {/* ================= SNACKBAR ================= */}

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() =>
                    setSnackbar({
                        ...snackbar,
                        open: false,
                    })
                }
                message={snackbar.message}
            />

        </Box>
    );
}

export default Products;