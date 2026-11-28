import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Button,
    Container,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from "@mui/material";
import { Add, Delete, ArrowBack } from "@mui/icons-material";
import api from "../api/axios";
import "./NewPurchase.css";

function NewPurchase() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [supplierName, setSupplierName] = useState("");
    const [paidAmount, setPaidAmount] = useState("");
    const [note, setNote] = useState("");

    const [items, setItems] = useState([
        {
            product_id: "",
            quantity: 1,
            price: "",
        },
    ]);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await api.get("/products");

                setProducts(
                    response.data.data ||
                    response.data.products ||
                    []
                );
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load products."
                );
            } finally {
                setLoadingProducts(false);
            }
        };

        loadProducts();
    }, []);

    const addItem = () => {
        setItems([
            ...items,
            {
                product_id: "",
                quantity: 1,
                price: "",
            },
        ]);
    };

    const removeItem = (index) => {
        if (items.length === 1) {
            return;
        }

        setItems(
            items.filter((_, itemIndex) => itemIndex !== index)
        );
    };

    const updateItem = (index, field, value) => {
        const updatedItems = [...items];

        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value,
        };

        setItems(updatedItems);
    };

    const totalAmount = items.reduce((sum, item) => {
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;

        return sum + quantity * price;
    }, 0);

    const paid = Number(paidAmount) || 0;
    const pending = Math.max(totalAmount - paid, 0);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (items.length === 0) {
            setError("Please add at least one product.");
            return;
        }

        if (items.some((item) => !item.product_id)) {
            setError("Please select a product for every item.");
            return;
        }

        if (
            items.some(
                (item) =>
                    Number(item.quantity) <= 0 ||
                    Number(item.price) < 0
            )
        ) {
            setError(
                "Quantity must be greater than 0 and price cannot be negative."
            );
            return;
        }

        if (paid > totalAmount) {
            setError(
                "Paid amount cannot be greater than total amount."
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.post("/purchases", {
                supplier_name: supplierName || null,
                paid_amount: paid,
                note: note || null,
                items: items.map((item) => ({
                    product_id: Number(item.product_id),
                    quantity: Number(item.quantity),
                    price: Number(item.price),
                })),
            });

            console.log("Purchase created:", response.data);

            setSuccess("Purchase created successfully.");

            const purchaseId = response.data.data?.id;

            setTimeout(() => {
                if (purchaseId) {
                    navigate(`/purchases/${purchaseId}`);
                } else {
                    navigate("/purchases");
                }
            }, 700);

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to create purchase."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box className="new-purchase-page">
            <Container maxWidth="lg">

                <Box className="new-purchase-header">

                    <Box>
                        <Typography className="new-purchase-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="new-purchase-title">
                            New Purchase
                        </Typography>

                        <Typography className="new-purchase-description">
                            Add products received from your supplier.
                        </Typography>
                    </Box>

                    <Button
                        variant="outlined"
                        startIcon={<ArrowBack />}
                        onClick={() => navigate("/purchases")}
                    >
                        Back to Purchases
                    </Button>

                </Box>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                    >
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert
                        severity="success"
                        sx={{ mb: 3 }}
                    >
                        {success}
                    </Alert>
                )}

                <Box
                    component="form"
                    onSubmit={handleSubmit}
                >

                    {/* SUPPLIER */}
                    <Paper className="new-purchase-card">

                        <Typography className="new-purchase-section-title">
                            Supplier Information
                        </Typography>

                        <Typography className="new-purchase-section-subtitle">
                            Enter the supplier details for this purchase.
                        </Typography>

                        <TextField
                            fullWidth
                            label="Supplier Name"
                            value={supplierName}
                            onChange={(event) =>
                                setSupplierName(event.target.value)
                            }
                            sx={{ mt: 3 }}
                        />

                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Note"
                            value={note}
                            onChange={(event) =>
                                setNote(event.target.value)
                            }
                            sx={{ mt: 2 }}
                        />

                    </Paper>

                    {/* PRODUCTS */}
                    <Paper className="new-purchase-card">

                        <Box className="purchase-items-header">

                            <Box>
                                <Typography className="new-purchase-section-title">
                                    Purchase Items
                                </Typography>

                                <Typography className="new-purchase-section-subtitle">
                                    Select products and enter purchase quantities.
                                </Typography>
                            </Box>

                            <Button
                                variant="outlined"
                                startIcon={<Add />}
                                onClick={addItem}
                                type="button"
                            >
                                Add Product
                            </Button>

                        </Box>

                        {items.map((item, index) => {

                            const itemTotal =
                                (Number(item.quantity) || 0) *
                                (Number(item.price) || 0);

                            return (
                                <Box
                                    key={index}
                                    className="purchase-item"
                                >

                                    <TextField
                                        select
                                        fullWidth
                                        label="Product"
                                        value={item.product_id}
                                        onChange={(event) =>
                                            updateItem(
                                                index,
                                                "product_id",
                                                event.target.value
                                            )
                                        }
                                        disabled={loadingProducts}
                                    >
                                        {products.map((product) => (
                                            <MenuItem
                                                key={product.id}
                                                value={product.id}
                                            >
                                                {product.name}
                                            </MenuItem>
                                        ))}
                                    </TextField>

                                    <TextField
                                        label="Quantity"
                                        type="number"
                                        value={item.quantity}
                                        onChange={(event) =>
                                            updateItem(
                                                index,
                                                "quantity",
                                                event.target.value
                                            )
                                        }
                                        inputProps={{
                                            min: 0.01,
                                            step: 0.01,
                                        }}
                                    />

                                    <TextField
                                        label="Purchase Price"
                                        type="number"
                                        value={item.price}
                                        onChange={(event) =>
                                            updateItem(
                                                index,
                                                "price",
                                                event.target.value
                                            )
                                        }
                                        inputProps={{
                                            min: 0,
                                            step: 0.01,
                                        }}
                                    />

                                    <Box className="purchase-item-total">
                                        <Typography className="item-total-label">
                                            Total
                                        </Typography>

                                        <Typography className="item-total-value">
                                            Rs.{" "}
                                            {itemTotal.toLocaleString()}
                                        </Typography>
                                    </Box>

                                    <Button
                                        type="button"
                                        color="error"
                                        onClick={() =>
                                            removeItem(index)
                                        }
                                        disabled={items.length === 1}
                                    >
                                        <Delete />
                                    </Button>

                                </Box>
                            );
                        })}

                    </Paper>

                    {/* PAYMENT */}
                    <Paper className="new-purchase-card">

                        <Typography className="new-purchase-section-title">
                            Payment Summary
                        </Typography>

                        <Box className="purchase-summary">

                            <Box className="purchase-summary-row">
                                <Typography>
                                    Total Amount
                                </Typography>

                                <Typography className="summary-total">
                                    Rs. {totalAmount.toLocaleString()}
                                </Typography>
                            </Box>

                            <TextField
                                fullWidth
                                label="Paid Amount"
                                type="number"
                                value={paidAmount}
                                onChange={(event) =>
                                    setPaidAmount(event.target.value)
                                }
                                inputProps={{
                                    min: 0,
                                    step: 0.01,
                                }}
                            />

                            <Box className="purchase-summary-row">
                                <Typography>
                                    Pending Amount
                                </Typography>

                                <Typography className="summary-pending">
                                    Rs. {pending.toLocaleString()}
                                </Typography>
                            </Box>

                        </Box>

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            disabled={saving || loadingProducts}
                            className="create-purchase-button"
                        >
                            {saving
                                ? "Creating Purchase..."
                                : "Create Purchase"}
                        </Button>

                    </Paper>

                </Box>

            </Container>
        </Box>
    );
}

export default NewPurchase;