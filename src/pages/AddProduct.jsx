import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./AddProduct.css";

function AddProduct() {
    const navigate = useNavigate();

    // =========================
    // CATEGORIES
    // =========================

    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] =
        useState(true);

    // =========================
    // CUSTOM CATEGORY DIALOG
    // =========================

    const [categoryDialogOpen, setCategoryDialogOpen] =
        useState(false);

    const [customCategoryName, setCustomCategoryName] =
        useState("");

    const [categoryCreating, setCategoryCreating] =
        useState(false);

    const [categoryError, setCategoryError] =
        useState("");

    // =========================
    // PRODUCT FORM
    // =========================

    const [form, setForm] = useState({
        category_id: "",
        name: "",
        sku: "",
        unit: "piece",
        purchase_price: "",
        sale_price: "",
        current_stock: "",
        minimum_stock: "",
        description: "",
        is_active: true,
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // =========================
    // FETCH CATEGORIES
    // =========================

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setCategoriesLoading(true);
                setError("");

                const response = await api.get("/categories");

                setCategories(
                    response.data?.data || []
                );
            } catch (err) {
                console.error(
                    "Categories error:",
                    err
                );

                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    navigate("/login");
                    return;
                }

                setError(
                    err.response?.data?.message ||
                        "Failed to load categories."
                );
            } finally {
                setCategoriesLoading(false);
            }
        };

        fetchCategories();
    }, [navigate]);

    // =========================
    // HANDLE FORM INPUT
    // =========================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setMessage("");
    };

    // =========================
    // OPEN CUSTOM CATEGORY
    // =========================

    const openCategoryDialog = () => {
        setCustomCategoryName("");
        setCategoryError("");
        setCategoryDialogOpen(true);
    };

    // =========================
    // CLOSE CUSTOM CATEGORY
    // =========================

    const closeCategoryDialog = () => {
        if (categoryCreating) {
            return;
        }

        setCategoryDialogOpen(false);
        setCustomCategoryName("");
        setCategoryError("");
    };

    // =========================
    // CREATE CUSTOM CATEGORY
    // =========================

    const handleCreateCategory = async () => {
        const categoryName =
            customCategoryName.trim();

        if (!categoryName) {
            setCategoryError(
                "Please enter a category name."
            );
            return;
        }

        const alreadyExists = categories.some(
            (category) =>
                category.name?.toLowerCase() ===
                categoryName.toLowerCase()
        );

        if (alreadyExists) {
            setCategoryError(
                "This category already exists."
            );
            return;
        }

        setCategoryCreating(true);
        setCategoryError("");
        setError("");

        try {
            const response = await api.post(
                "/categories",
                {
                    name: categoryName,
                    description: null,
                }
            );

            const newCategory =
                response.data?.data;

            if (!newCategory?.id) {
                throw new Error(
                    "Invalid category response."
                );
            }

            // Add new category
            setCategories((previous) => [
                newCategory,
                ...previous,
            ]);

            // Automatically select it
            setForm((previous) => ({
                ...previous,
                category_id: newCategory.id,
            }));

            setMessage(
                `"${newCategory.name}" category created successfully.`
            );

            // Close dialog
            setCategoryDialogOpen(false);
            setCustomCategoryName("");
            setCategoryError("");
        } catch (err) {
            console.error(
                "Create category error:",
                err
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");
                return;
            }

            if (err.response?.status === 422) {
                const validationErrors =
                    err.response?.data?.errors;

                if (validationErrors) {
                    const firstError =
                        Object.values(
                            validationErrors
                        )[0]?.[0];

                    setCategoryError(
                        firstError ||
                            "Unable to create category."
                    );
                } else {
                    setCategoryError(
                        err.response?.data?.message ||
                            "Unable to create category."
                    );
                }

                return;
            }

            setCategoryError(
                err.response?.data?.message ||
                    "Unable to create category."
            );
        } finally {
            setCategoryCreating(false);
        }
    };

    // =========================
    // CREATE PRODUCT
    // =========================

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setError("");

        // Category
        if (!form.category_id) {
            setError(
                "Please select a category."
            );
            return;
        }

        // Product name
        if (!form.name.trim()) {
            setError(
                "Please enter product name."
            );
            return;
        }

        // SKU
        if (!form.sku.trim()) {
            setError(
                "Please enter SKU."
            );
            return;
        }

        // Unit
        if (!form.unit.trim()) {
            setError(
                "Please enter unit."
            );
            return;
        }

        // Purchase price
        if (
            form.purchase_price === "" ||
            Number(form.purchase_price) < 0
        ) {
            setError(
                "Please enter a valid purchase price."
            );
            return;
        }

        // Sale price
        if (
            form.sale_price === "" ||
            Number(form.sale_price) < 0
        ) {
            setError(
                "Please enter a valid sale price."
            );
            return;
        }

        // Current stock
        if (
            form.current_stock === "" ||
            Number(form.current_stock) < 0
        ) {
            setError(
                "Please enter a valid current stock."
            );
            return;
        }

        // Minimum stock
        if (
            form.minimum_stock === "" ||
            Number(form.minimum_stock) < 0
        ) {
            setError(
                "Please enter a valid minimum stock."
            );
            return;
        }

        setLoading(true);

        try {
            const productData = {
                category_id:
                    Number(form.category_id),

                name:
                    form.name.trim(),

                sku:
                    form.sku.trim(),

                unit:
                    form.unit.trim(),

                purchase_price:
                    Number(form.purchase_price),

                sale_price:
                    Number(form.sale_price),

                current_stock:
                    Number(form.current_stock),

                minimum_stock:
                    Number(form.minimum_stock),

                description:
                    form.description.trim() ||
                    null,

                is_active: true,
            };

            console.log(
                "Creating product:",
                productData
            );

            const response = await api.post(
                "/products",
                productData
            );

            console.log(
                "Product created:",
                response.data
            );

            setMessage(
                "Product created successfully!"
            );

            // Reset form
            setForm({
                category_id: "",
                name: "",
                sku: "",
                unit: "piece",
                purchase_price: "",
                sale_price: "",
                current_stock: "",
                minimum_stock: "",
                description: "",
                is_active: true,
            });

            setTimeout(() => {
                navigate("/products");
            }, 800);
        } catch (err) {
            console.error(
                "Create product error:",
                err
            );

            if (err.response?.status === 401) {
                setError(
                    "Your login session has expired. Please login again."
                );

                setTimeout(() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    navigate("/login");
                }, 1200);

                return;
            }

            if (err.response?.status === 403) {
                setError(
                    err.response?.data?.message ||
                        "You are not allowed to create this product."
                );

                return;
            }

            if (err.response?.status === 422) {
                const validationErrors =
                    err.response?.data?.errors;

                if (validationErrors) {
                    const firstError =
                        Object.values(
                            validationErrors
                        )[0]?.[0];

                    setError(
                        firstError ||
                            "Please check the product information."
                    );
                } else {
                    setError(
                        err.response?.data?.message ||
                            "Validation failed."
                    );
                }

                return;
            }

            setError(
                err.response?.data?.message ||
                    "Unable to create product. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box className="add-product-page">
            <Container maxWidth="lg">

                {/* =========================
                    HEADER
                ========================= */}

                <Box className="add-product-header">

                    <Box>
                        <Typography className="add-product-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="add-product-title">
                            Add Product
                        </Typography>

                        <Typography className="add-product-subtitle">
                            Add a new product to your inventory.
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        className="back-products-btn"
                        onClick={() =>
                            navigate("/products")
                        }
                    >
                        Back to Products
                    </Button>

                </Box>

                {/* =========================
                    ALERTS
                ========================= */}

                {message && (
                    <Alert
                        severity="success"
                        sx={{
                            mb: 3,
                        }}
                    >
                        {message}
                    </Alert>
                )}

                {error && (
                    <Alert
                        severity="error"
                        sx={{
                            mb: 3,
                        }}
                    >
                        {error}
                    </Alert>
                )}

                {/* =========================
                    FORM CARD
                ========================= */}

                <Paper className="add-product-card">

                    <Box className="add-product-card-header">

                        <Typography className="form-card-title">
                            Product Information
                        </Typography>

                        <Typography className="form-card-subtitle">
                            Enter the details of your new product.
                        </Typography>

                    </Box>

                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        className="add-product-form"
                    >

                        {/* =========================
                            CATEGORY
                        ========================= */}

                        <TextField
                            fullWidth
                            select
                            required
                            label="Category"
                            name="category_id"
                            value={
                                form.category_id
                            }
                            onChange={(event) => {

                                const value =
                                    event.target.value;

                                if (
                                    value ===
                                    "__add_custom__"
                                ) {
                                    openCategoryDialog();
                                    return;
                                }

                                handleChange(event);
                            }}
                            disabled={
                                categoriesLoading ||
                                loading
                            }
                        >

                            <MenuItem value="">
                                {categoriesLoading
                                    ? "Loading categories..."
                                    : categories.length === 0
                                    ? "No categories found"
                                    : "Select Category"}
                            </MenuItem>

                            {categories.map(
                                (category) => (
                                    <MenuItem
                                        key={
                                            category.id
                                        }
                                        value={
                                            category.id
                                        }
                                    >
                                        {
                                            category.name
                                        }
                                    </MenuItem>
                                )
                            )}

                            {/* CUSTOM CATEGORY OPTION */}

                            <MenuItem
                                value={
                                    "__add_custom__"
                                }
                                sx={{
                                    color:
                                        "#a78bfa",

                                    fontWeight:
                                        700,

                                    borderTop:
                                        "1px solid rgba(139,92,246,0.25)",

                                    marginTop:
                                        "5px",

                                    "&:hover": {
                                        background:
                                            "rgba(139,92,246,0.12)",
                                    },
                                }}
                            >
                                + Add Custom Category
                            </MenuItem>

                        </TextField>

                        {/* =========================
                            PRODUCT NAME
                        ========================= */}

                        <TextField
                            fullWidth
                            required
                            label="Product Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Example: Premium Wheat"
                        />

                        {/* =========================
                            SKU
                        ========================= */}

                        <TextField
                            fullWidth
                            required
                            label="SKU"
                            name="sku"
                            value={form.sku}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="Example: ATA-002"
                        />

                        {/* =========================
                            UNIT
                        ========================= */}

                        <TextField
                            fullWidth
                            required
                            label="Unit"
                            name="unit"
                            value={form.unit}
                            onChange={handleChange}
                            disabled={loading}
                            placeholder="piece, bag, kg, liter..."
                        />

                        {/* =========================
                            PRICES
                        ========================= */}

                        <Box className="form-row">

                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="Purchase Price"
                                name="purchase_price"
                                value={
                                    form.purchase_price
                                }
                                onChange={
                                    handleChange
                                }
                                disabled={loading}
                                inputProps={{
                                    min: 0,
                                    step: "0.01",
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="Sale Price"
                                name="sale_price"
                                value={
                                    form.sale_price
                                }
                                onChange={
                                    handleChange
                                }
                                disabled={loading}
                                inputProps={{
                                    min: 0,
                                    step: "0.01",
                                }}
                            />

                        </Box>

                        {/* =========================
                            STOCK
                        ========================= */}

                        <Box className="form-row">

                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="Current Stock"
                                name="current_stock"
                                value={
                                    form.current_stock
                                }
                                onChange={
                                    handleChange
                                }
                                disabled={loading}
                                inputProps={{
                                    min: 0,
                                    step: "0.01",
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                type="number"
                                label="Minimum Stock"
                                name="minimum_stock"
                                value={
                                    form.minimum_stock
                                }
                                onChange={
                                    handleChange
                                }
                                disabled={loading}
                                inputProps={{
                                    min: 0,
                                    step: "0.01",
                                }}
                            />

                        </Box>

                        {/* =========================
                            DESCRIPTION
                        ========================= */}

                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Description"
                            name="description"
                            value={
                                form.description
                            }
                            onChange={
                                handleChange
                            }
                            disabled={loading}
                            placeholder="Product description..."
                        />

                        {/* =========================
                            BUTTONS
                        ========================= */}

                        <Box className="form-actions">

                            <Button
                                type="button"
                                className="cancel-product-btn"
                                onClick={() =>
                                    navigate(
                                        "/products"
                                    )
                                }
                                disabled={loading}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                variant="contained"
                                className="create-product-btn"
                                disabled={
                                    loading ||
                                    categoriesLoading ||
                                    categories.length === 0 ||
                                    !form.category_id
                                }
                            >
                                {loading ? (
                                    <>
                                        <CircularProgress
                                            size={18}
                                            sx={{
                                                color:
                                                    "#fff",
                                                mr: 1,
                                            }}
                                        />

                                        Creating...
                                    </>
                                ) : (
                                    "Create Product"
                                )}
                            </Button>

                        </Box>

                    </Box>

                </Paper>

               {/* =========================
    CUSTOM CATEGORY DIALOG
========================= */}

<Dialog
    open={categoryDialogOpen}
    onClose={closeCategoryDialog}
    fullWidth
    maxWidth="sm"
    slotProps={{
        paper: {
            sx: {
                backgroundColor: "#0b0b12",
                backgroundImage: "none",
                color: "#ffffff",
                border: "1px solid #7c3aed",
                borderRadius: "18px",
                boxShadow:
                    "0 0 40px rgba(124, 58, 237, 0.35)",
                overflow: "hidden",
            },
        },
    }}
>
    {/* PURPLE TOP LINE */}

    <Box
        sx={{
            height: "4px",
            width: "100%",
            background:
                "linear-gradient(90deg, #7c3aed, #a855f7, #c084fc)",
        }}
    />

    {/* TITLE */}

    <DialogTitle
        sx={{
            backgroundColor: "#0b0b12",
            color: "#ffffff",
            fontSize: "22px",
            fontWeight: 800,
            padding: "24px 28px 8px",
        }}
    >
        Add Custom Category
    </DialogTitle>

    {/* CONTENT */}

    <DialogContent
        sx={{
            backgroundColor: "#0b0b12",
            padding: "8px 28px 20px",
        }}
    >
        <Typography
            sx={{
                color: "#a1a1aa",
                fontSize: "14px",
                marginBottom: "20px",
            }}
        >
            Create a custom category for your current shop.
        </Typography>

        {categoryError && (
            <Alert
                severity="error"
                sx={{
                    mb: 2,
                    backgroundColor:
                        "rgba(239, 68, 68, 0.10)",
                    color: "#ff8a8a",
                    border:
                        "1px solid rgba(239, 68, 68, 0.30)",
                }}
            >
                {categoryError}
            </Alert>
        )}

        <TextField
            autoFocus
            fullWidth
            label="Category Name"
            placeholder="Example: Trophies"
            value={customCategoryName}
            onChange={(event) =>
                setCustomCategoryName(
                    event.target.value
                )
            }
            disabled={categoryCreating}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    event.preventDefault();

                    if (!categoryCreating) {
                        handleCreateCategory();
                    }
                }
            }}
            sx={{
                "& .MuiInputBase-root": {
                    backgroundColor:
                        "#11111b",
                    color: "#ffffff",
                },

                "& .MuiOutlinedInput-notchedOutline": {
                    borderColor:
                        "rgba(139, 92, 246, 0.45)",
                },

                "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor:
                        "#8b5cf6",
                },

                "& .Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor:
                        "#a855f7",
                    borderWidth: "2px",
                },

                "& .MuiInputLabel-root": {
                    color: "#a1a1aa",
                },

                "& .MuiInputLabel-root.Mui-focused": {
                    color: "#a78bfa",
                },

                "& input::placeholder": {
                    color: "#666678",
                    opacity: 1,
                },
            }}
        />
    </DialogContent>

    {/* BUTTONS */}

    <DialogActions
        sx={{
            backgroundColor: "#0b0b12",
            padding: "8px 28px 24px",
            gap: 1,
        }}
    >
        <Button
            onClick={closeCategoryDialog}
            disabled={categoryCreating}
            sx={{
                color: "#a1a1aa",
                textTransform: "none",
                fontWeight: 600,

                "&:hover": {
                    backgroundColor:
                        "rgba(255,255,255,0.06)",
                    color: "#ffffff",
                },
            }}
        >
            Cancel
        </Button>

        <Button
            onClick={handleCreateCategory}
            disabled={
                categoryCreating ||
                !customCategoryName.trim()
            }
            variant="contained"
            sx={{
                background:
                    "linear-gradient(135deg, #7c3aed, #a855f7)",
                color: "#ffffff",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "9px",
                padding: "9px 22px",

                boxShadow:
                    "0 8px 25px rgba(124, 58, 237, 0.35)",

                "&:hover": {
                    background:
                        "linear-gradient(135deg, #8b5cf6, #c084fc)",

                    boxShadow:
                        "0 10px 35px rgba(124, 58, 237, 0.50)",
                },

                "&.Mui-disabled": {
                    background:
                        "rgba(124, 58, 237, 0.25)",
                    color:
                        "rgba(255,255,255,0.45)",
                },
            }}
        >
            {categoryCreating ? (
                <>
                    <CircularProgress
                        size={17}
                        sx={{
                            color: "#ffffff",
                            mr: 1,
                        }}
                    />
                    Adding...
                </>
            ) : (
                "Add Category"
            )}
        </Button>
    </DialogActions>
</Dialog>

            </Container>
        </Box>
    );
}

export default AddProduct;