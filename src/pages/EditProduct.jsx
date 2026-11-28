import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Container,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from "@mui/material";

import {
    ArrowBack,
    Save,
} from "@mui/icons-material";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import api from "../api/axios";
import "./AddProduct.css";


const fieldSx = {
    "& .MuiOutlinedInput-root": {
        color: "#ffffff",
        backgroundColor: "#21182b",
        borderRadius: "10px",

        "& fieldset": {
            borderColor:
                "rgba(168, 85, 247, 0.35)",
        },

        "&:hover fieldset": {
            borderColor: "#a855f7",
        },

        "&.Mui-focused fieldset": {
            borderColor: "#a855f7",
            borderWidth: "2px",
        },
    },

    "& .MuiInputLabel-root": {
        color: "rgba(255,255,255,0.65)",
    },

    "& .MuiInputLabel-root.Mui-focused": {
        color: "#c084fc",
    },

    "& .MuiInputBase-input": {
        color: "#ffffff",
    },

    "& .MuiInputBase-input::placeholder": {
        color: "rgba(255,255,255,0.4)",
        opacity: 1,
    },
};


function EditProduct() {

    const navigate = useNavigate();
    const { id } = useParams();

    const [categories, setCategories] =
        useState([]);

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

    const [loading, setLoading] =
        useState(true);

    const [saving, setSaving] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");


    /* =========================
       LOAD PRODUCT
    ========================= */

    useEffect(() => {

        const loadData = async () => {

            try {

                setLoading(true);
                setError("");

                const [
                    categoriesResponse,
                    productResponse,
                ] = await Promise.all([
                    api.get("/categories"),
                    api.get(`/products/${id}`),
                ]);


                setCategories(
                    categoriesResponse.data.data || []
                );


                const product =
                    productResponse.data.data;


                setForm({
                    category_id:
                        product.category_id || "",

                    name:
                        product.name || "",

                    sku:
                        product.sku || "",

                    unit:
                        product.unit || "piece",

                    purchase_price:
                        product.purchase_price ?? "",

                    sale_price:
                        product.sale_price ?? "",

                    current_stock:
                        product.current_stock ?? "",

                    minimum_stock:
                        product.minimum_stock ?? "",

                    description:
                        product.description || "",

                    is_active:
                        product.is_active ?? true,
                });

            } catch (err) {

                console.error(
                    "Edit product load error:",
                    err
                );


                if (
                    err.response?.status === 401
                ) {

                    localStorage.removeItem(
                        "token"
                    );

                    localStorage.removeItem(
                        "user"
                    );

                    navigate("/login");

                    return;
                }


                setError(
                    err.response?.data?.message ||
                    "Unable to load product."
                );

            } finally {

                setLoading(false);

            }
        };


        loadData();

    }, [id, navigate]);


    /* =========================
       HANDLE INPUT
    ========================= */

    const handleChange = (event) => {

        const {
            name,
            value,
        } = event.target;


        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };


    /* =========================
       UPDATE PRODUCT
    ========================= */

    const handleSubmit = async (event) => {

        event.preventDefault();

        setMessage("");
        setError("");
        setSaving(true);


        try {

            const response =
                await api.put(
                    `/products/${id}`,
                    {
                        category_id:
                            Number(
                                form.category_id
                            ),

                        name:
                            form.name.trim(),

                        sku:
                            form.sku.trim() ||
                            null,

                        unit:
                            form.unit.trim(),

                        purchase_price:
                            Number(
                                form.purchase_price
                            ),

                        sale_price:
                            Number(
                                form.sale_price
                            ),

                        current_stock:
                            Number(
                                form.current_stock
                            ),

                        minimum_stock:
                            Number(
                                form.minimum_stock
                            ),

                        description:
                            form.description.trim() ||
                            null,

                        is_active:
                            form.is_active,
                    }
                );


            console.log(
                "Product updated:",
                response.data
            );


            setMessage(
                "Product updated successfully!"
            );


            setTimeout(() => {

                navigate("/products");

            }, 800);


        } catch (err) {

            console.error(
                "Update product error:",
                err
            );


            if (
                err.response?.status === 422
            ) {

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


            } else if (
                err.response?.status === 401
            ) {

                localStorage.removeItem(
                    "token"
                );

                localStorage.removeItem(
                    "user"
                );

                navigate("/login");


            } else {

                setError(
                    err.response?.data?.message ||
                    "Unable to update product."
                );
            }

        } finally {

            setSaving(false);

        }
    };


    /* =========================
       LOADING
    ========================= */

    if (loading) {

        return (
            <Box
                sx={{
                    minHeight: "60vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <CircularProgress
                    sx={{
                        color: "#a855f7",
                    }}
                />
            </Box>
        );
    }


    /* =========================
       PAGE
    ========================= */

    return (

        <Container
            maxWidth="md"
            sx={{
                py: 5,
            }}
        >

            {/* BACK */}

            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    mb: 1,
                }}
            >

                <Button
                    startIcon={<ArrowBack />}
                    onClick={() =>
                        navigate(
                            "/products"
                        )
                    }
                    sx={{
                        color: "#c084fc",

                        "&:hover": {
                            backgroundColor:
                                "rgba(168,85,247,0.1)",
                        },
                    }}
                >
                    Back
                </Button>

            </Box>


            {/* TITLE */}

            <Typography
                variant="h4"
                fontWeight="bold"
                mb={1}
                sx={{
                    color: "#ffffff",
                }}
            >
                Edit Product
            </Typography>


            <Typography
                sx={{
                    color:
                        "rgba(255,255,255,0.6)",
                    mb: 3,
                }}
            >
                Update your product information.
            </Typography>


            {/* CARD */}

            <Paper
                elevation={3}
                sx={{
                    p: {
                        xs: 2,
                        sm: 4,
                    },

                    borderRadius: 3,

                    background:
                        "linear-gradient(145deg, #0b0b0b, #151515)",

                    border:
                        "1px solid rgba(168,85,247,0.2)",
                }}
            >


                {/* SUCCESS */}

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


                {/* ERROR */}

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


                {/* FORM */}

                <Box
                    component="form"
                    onSubmit={handleSubmit}
                >


                    {/* CATEGORY */}

                    <TextField
                        fullWidth
                        select
                        required
                        label="Category"
                        name="category_id"
                        value={
                            form.category_id
                        }
                        onChange={
                            handleChange
                        }
                        margin="normal"
                        sx={fieldSx}
                        SelectProps={{
                            MenuProps: {
                                PaperProps: {
                                    sx: {
                                        backgroundColor:
                                            "#21182b",

                                        color:
                                            "#ffffff",

                                        "& .MuiMenuItem-root:hover":
                                            {
                                                backgroundColor:
                                                    "rgba(168,85,247,0.2)",
                                            },

                                        "& .Mui-selected":
                                            {
                                                backgroundColor:
                                                    "rgba(168,85,247,0.3) !important",
                                            },
                                    },
                                },
                            },
                        }}
                    >

                        <MenuItem value="">
                            Select Category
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

                    </TextField>


                    {/* PRODUCT NAME */}

                    <TextField
                        fullWidth
                        required
                        label="Product Name"
                        name="name"
                        value={
                            form.name
                        }
                        onChange={
                            handleChange
                        }
                        margin="normal"
                        sx={fieldSx}
                    />


                    {/* SKU */}

                    <TextField
                        fullWidth
                        label="SKU"
                        name="sku"
                        value={
                            form.sku
                        }
                        onChange={
                            handleChange
                        }
                        margin="normal"
                        placeholder="Example: ATA-20KG"
                        sx={fieldSx}
                    />


                    {/* UNIT */}

                    <TextField
                        fullWidth
                        required
                        label="Unit"
                        name="unit"
                        value={
                            form.unit
                        }
                        onChange={
                            handleChange
                        }
                        margin="normal"
                        placeholder="piece, bag, kg, liter..."
                        sx={fieldSx}
                    />


                    {/* PURCHASE PRICE */}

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
                        margin="normal"
                        inputProps={{
                            min: 0,
                            step: "0.01",
                        }}
                        sx={fieldSx}
                    />


                    {/* SALE PRICE */}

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
                        margin="normal"
                        inputProps={{
                            min: 0,
                            step: "0.01",
                        }}
                        sx={fieldSx}
                    />


                    {/* CURRENT STOCK */}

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
                        margin="normal"
                        inputProps={{
                            min: 0,
                            step: "0.01",
                        }}
                        sx={fieldSx}
                    />


                    {/* MINIMUM STOCK */}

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
                        margin="normal"
                        inputProps={{
                            min: 0,
                            step: "0.01",
                        }}
                        sx={fieldSx}
                    />


                    {/* DESCRIPTION */}

                    <TextField
                        fullWidth
                        multiline
                        rows={3}
                        label="Description"
                        name="description"
                        value={
                            form.description
                        }
                        onChange={
                            handleChange
                        }
                        margin="normal"
                        sx={fieldSx}
                    />


                    {/* BUTTONS */}

                    <Box
                        sx={{
                            display: "flex",
                            gap: 2,
                            mt: 3,
                        }}
                    >

                        <Button
                            type="button"
                            variant="outlined"
                            size="large"
                            fullWidth
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                            disabled={saving}
                            sx={{
                                color:
                                    "#c084fc",

                                borderColor:
                                    "rgba(168,85,247,0.5)",

                                "&:hover": {
                                    borderColor:
                                        "#a855f7",

                                    backgroundColor:
                                        "rgba(168,85,247,0.08)",
                                },
                            }}
                        >
                            Cancel
                        </Button>


                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            fullWidth
                            startIcon={
                                <Save />
                            }
                            disabled={saving}
                            sx={{
                                py: 1.5,

                                borderRadius: 2,

                                background:
                                    "linear-gradient(135deg, #7c3aed, #a855f7)",

                                "&:hover": {
                                    background:
                                        "linear-gradient(135deg, #6d28d9, #9333ea)",
                                },
                            }}
                        >

                            {saving
                                ? "Updating..."
                                : "Update Product"}

                        </Button>

                    </Box>

                </Box>

            </Paper>

        </Container>
    );
}

export default EditProduct;