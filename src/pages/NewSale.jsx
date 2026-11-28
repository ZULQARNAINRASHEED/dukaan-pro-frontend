import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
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

import { Add, Delete, Print } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import "./NewSale.css";

function NewSale() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [customerName, setCustomerName] = useState("");
    const [paidAmount, setPaidAmount] = useState("");
    const [note, setNote] = useState("");

    const [items, setItems] = useState([
        {
            product_id: "",
            quantity: 1,
        },
    ]);

    const [loading, setLoading] = useState(false);
    const [productsLoading, setProductsLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =========================
    // TOKEN POPUP
    // =========================

    const [tokenDialog, setTokenDialog] = useState(false);

    const [createdSale, setCreatedSale] = useState(null);

    // =========================
    // LOAD PRODUCTS
    // =========================

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await api.get("/products");

                setProducts(response.data.data || []);
            } catch (err) {
                console.error(err);

                if (err.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");

                    navigate("/login");
                    return;
                }

                setError(
                    err.response?.data?.message ||
                        "Unable to load products."
                );
            } finally {
                setProductsLoading(false);
            }
        };

        loadProducts();
    }, [navigate]);

    // =========================
    // ITEM CHANGE
    // =========================

    const handleItemChange = (index, field, value) => {
        setItems((previous) =>
            previous.map((item, itemIndex) =>
                itemIndex === index
                    ? {
                          ...item,
                          [field]: value,
                      }
                    : item
            )
        );
    };

    // =========================
    // ADD ITEM
    // =========================

    const addItem = () => {
        setItems((previous) => [
            ...previous,
            {
                product_id: "",
                quantity: 1,
            },
        ]);
    };

    // =========================
    // REMOVE ITEM
    // =========================

    const removeItem = (index) => {
        if (items.length === 1) return;

        setItems((previous) =>
            previous.filter(
                (_, itemIndex) => itemIndex !== index
            )
        );
    };

    // =========================
    // GET PRODUCT
    // =========================

    const getProduct = (productId) => {
        return products.find(
            (product) =>
                Number(product.id) === Number(productId)
        );
    };

    // =========================
    // TOTAL
    // =========================

    const totalAmount = items.reduce((total, item) => {
        const product = getProduct(item.product_id);

        if (!product) return total;

        return (
            total +
            Number(product.sale_price || 0) *
                Number(item.quantity || 0)
        );
    }, 0);

    const paid = Number(paidAmount || 0);

    const remainingAmount = Math.max(
        totalAmount - paid,
        0
    );

    // =========================
    // CREATE SALE
    // =========================

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (items.some((item) => !item.product_id)) {
            setError(
                "Please select a product for every item."
            );
            return;
        }

        if (
            items.some(
                (item) =>
                    Number(item.quantity) <= 0
            )
        ) {
            setError(
                "Quantity must be greater than zero."
            );
            return;
        }

        if (paid < 0) {
            setError(
                "Paid amount cannot be negative."
            );
            return;
        }

        if (paid > totalAmount) {
            setError(
                "Paid amount cannot be greater than total amount."
            );
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/sales", {
                customer_name:
                    customerName || null,

                paid_amount: paid,

                note: note || null,

                items: items.map((item) => ({
                    product_id: Number(
                        item.product_id
                    ),

                    quantity: Number(
                        item.quantity
                    ),
                })),
            });

            console.log(
                "Sale created:",
                response.data
            );

            // =========================
            // SAVE CREATED SALE
            // =========================

            const sale =
                response.data.data;

            setCreatedSale(sale);

            // =========================
            // SHOW TOKEN POPUP
            // =========================

            setTokenDialog(true);

            setSuccess(
                response.data.message ||
                    "Sale created successfully."
            );

        } catch (err) {
            console.error(err);

            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.message ||
                    "Unable to create sale."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // PRINT TOKEN
    // =========================

    const printToken = () => {
        if (!createdSale) return;

        const token =
            createdSale.token_number || "N/A";

        const invoice =
            createdSale.invoice_number || "N/A";

        const customer =
            createdSale.customer_name ||
            "Walk-in Customer";

        const saleItems =
            createdSale.items || [];

        const itemRows = saleItems
            .map((item) => {
                const productName =
                    item.product?.name ||
                    "Product";

                const quantity =
                    item.quantity || 0;

                return `
                    <tr>
                        <td>${productName}</td>
                        <td>${quantity}</td>
                    </tr>
                `;
            })
            .join("");

        const printWindow =
            window.open(
                "",
                "_blank",
                "width=500,height=700"
            );

        if (!printWindow) {
            setError(
                "Please allow popups to print the token."
            );
            return;
        }

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>

                <title>Token ${token}</title>

                <style>

                    * {
                        box-sizing: border-box;
                    }

                    body {
                        margin: 0;
                        padding: 20px;
                        font-family: Arial, sans-serif;
                        background: white;
                        color: #111;
                    }

                    .token {
                        width: 100%;
                        max-width: 400px;
                        margin: auto;
                        text-align: center;
                    }

                    .brand {
                        font-size: 22px;
                        font-weight: bold;
                        margin-bottom: 4px;
                    }

                    .subtitle {
                        font-size: 13px;
                        color: #555;
                        margin-bottom: 20px;
                    }

                    .token-label {
                        font-size: 14px;
                        font-weight: bold;
                        margin-bottom: 5px;
                    }

                    .token-number {
                        font-size: 36px;
                        font-weight: bold;
                        margin: 10px 0 20px;
                        letter-spacing: 2px;
                    }

                    .info {
                        text-align: left;
                        border-top: 1px solid #ddd;
                        border-bottom: 1px solid #ddd;
                        padding: 12px 0;
                        margin-bottom: 15px;
                    }

                    .info-row {
                        display: flex;
                        justify-content: space-between;
                        margin: 6px 0;
                        font-size: 14px;
                    }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 10px;
                    }

                    th,
                    td {
                        border-bottom: 1px solid #ddd;
                        padding: 8px 4px;
                        text-align: left;
                        font-size: 13px;
                    }

                    th:last-child,
                    td:last-child {
                        text-align: right;
                    }

                    .footer {
                        margin-top: 25px;
                        font-size: 12px;
                        color: #555;
                    }

                </style>

            </head>

            <body>

                <div class="token">

                    <div class="brand">
                        DUKAAN PRO
                    </div>

                    <div class="subtitle">
                        Godam Token
                    </div>

                    <div class="token-label">
                        TOKEN NUMBER
                    </div>

                    <div class="token-number">
                        ${token}
                    </div>

                    <div class="info">

                        <div class="info-row">
                            <strong>Invoice</strong>
                            <span>${invoice}</span>
                        </div>

                        <div class="info-row">
                            <strong>Customer</strong>
                            <span>${customer}</span>
                        </div>

                    </div>

                    <table>

                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Qty</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${itemRows}
                        </tbody>

                    </table>

                    <div class="footer">
                        Please present this token at the godam.
                    </div>

                </div>

                <script>
                    window.onload = function () {
                        window.print();
                    };
                </script>

            </body>

            </html>
        `);

        printWindow.document.close();
    };

    // =========================
    // CLOSE TOKEN
    // =========================

    const closeTokenDialog = () => {
        setTokenDialog(false);

        navigate("/sales");
    };

    return (
        <Box className="new-sale-page">

            <Container maxWidth="xl">

                {/* HEADER */}

                <Box className="new-sale-header">

                    <Box>

                        <Typography className="new-sale-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="new-sale-title">
                            New Sale
                        </Typography>

                        <Typography className="new-sale-description">
                            Create a new sale and automatically
                            update inventory.
                        </Typography>

                    </Box>

                    <Button
                        className="back-sale-btn"
                        variant="outlined"
                        onClick={() =>
                            navigate("/sales")
                        }
                    >
                        Back to Sales
                    </Button>

                </Box>

                {/* ALERTS */}

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                        onClose={() =>
                            setError("")
                        }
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

                    {/* CUSTOMER */}

                    <Paper className="new-sale-card">

                        <Box className="section-heading">

                            <Typography className="section-title">
                                Customer Information
                            </Typography>

                            <Typography className="section-subtitle">
                                Add customer details for this sale.
                            </Typography>

                        </Box>

                        <Box className="customer-grid">

                            <TextField
                                fullWidth
                                label="Customer Name"
                                placeholder="Walk-in Customer"
                                value={customerName}
                                onChange={(event) =>
                                    setCustomerName(
                                        event.target.value
                                    )
                                }
                            />

                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Note"
                                placeholder="Optional note"
                                value={note}
                                onChange={(event) =>
                                    setNote(
                                        event.target.value
                                    )
                                }
                            />

                        </Box>

                    </Paper>


                    {/* SALE ITEMS */}

                    <Paper className="new-sale-card">

                        <Box className="items-header">

                            <Box>

                                <Typography className="section-title">
                                    Sale Items
                                </Typography>

                                <Typography className="section-subtitle">
                                    Select products and quantities.
                                </Typography>

                            </Box>

                            <Button
                                className="add-item-btn"
                                startIcon={<Add />}
                                variant="contained"
                                onClick={addItem}
                                type="button"
                            >
                                Add Product
                            </Button>

                        </Box>

                        <Box className="sale-items-wrapper">

                            {items.map(
                                (item, index) => {

                                    const selectedProduct =
                                        getProduct(
                                            item.product_id
                                        );

                                    const itemTotal =
                                        selectedProduct
                                            ? Number(
                                                  selectedProduct.sale_price ||
                                                      0
                                              ) *
                                              Number(
                                                  item.quantity ||
                                                      0
                                              )
                                            : 0;

                                    return (

                                        <Box
                                            className="sale-item"
                                            key={index}
                                        >

                                            <Box className="item-number">
                                                {index + 1}
                                            </Box>

                                            <TextField
                                                fullWidth
                                                select
                                                label="Product"
                                                value={
                                                    item.product_id
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        "product_id",
                                                        event.target
                                                            .value
                                                    )
                                                }
                                                disabled={
                                                    productsLoading
                                                }
                                            >

                                                <MenuItem value="">
                                                    Select Product
                                                </MenuItem>

                                                {products.map(
                                                    (
                                                        product
                                                    ) => (
                                                        <MenuItem
                                                            key={
                                                                product.id
                                                            }
                                                            value={
                                                                product.id
                                                            }
                                                        >
                                                            {
                                                                product.name
                                                            }
                                                            {" — "}
                                                            Rs.{" "}
                                                            {Number(
                                                                product.sale_price ||
                                                                    0
                                                            ).toLocaleString()}
                                                            {" | Stock: "}
                                                            {
                                                                product.current_stock
                                                            }
                                                        </MenuItem>
                                                    )
                                                )}

                                            </TextField>

                                            <TextField
                                                type="number"
                                                label="Quantity"
                                                value={
                                                    item.quantity
                                                }
                                                inputProps={{
                                                    min: 0.01,
                                                    step: 0.01,
                                                }}
                                                onChange={(
                                                    event
                                                ) =>
                                                    handleItemChange(
                                                        index,
                                                        "quantity",
                                                        event.target
                                                            .value
                                                    )
                                                }
                                            />

                                            <TextField
                                                label="Price"
                                                value={
                                                    selectedProduct
                                                        ? `Rs. ${Number(
                                                              selectedProduct.sale_price ||
                                                                  0
                                                          ).toLocaleString()}`
                                                        : "—"
                                                }
                                                disabled
                                            />

                                            <TextField
                                                label="Total"
                                                value={
                                                    selectedProduct
                                                        ? `Rs. ${itemTotal.toLocaleString()}`
                                                        : "—"
                                                }
                                                disabled
                                            />

                                            <Button
                                                className="delete-item-btn"
                                                color="error"
                                                type="button"
                                                onClick={() =>
                                                    removeItem(
                                                        index
                                                    )
                                                }
                                                disabled={
                                                    items.length ===
                                                    1
                                                }
                                            >
                                                <Delete />
                                            </Button>

                                        </Box>
                                    );
                                }
                            )}

                        </Box>

                    </Paper>


                    {/* PAYMENT */}

                    <Paper className="new-sale-card payment-card">

                        <Box className="section-heading">

                            <Typography className="section-title">
                                Payment
                            </Typography>

                            <Typography className="section-subtitle">
                                Review the payment before creating
                                the sale.
                            </Typography>

                        </Box>

                        <Box className="payment-grid">

                            <Box className="payment-summary total-box">

                                <Typography className="summary-label">
                                    Total Amount
                                </Typography>

                                <Typography className="summary-total">
                                    Rs.{" "}
                                    {totalAmount.toLocaleString()}
                                </Typography>

                            </Box>

                            <TextField
                                fullWidth
                                type="number"
                                label="Paid Amount"
                                value={paidAmount}
                                inputProps={{
                                    min: 0,
                                    step: 0.01,
                                }}
                                onChange={(event) =>
                                    setPaidAmount(
                                        event.target.value
                                    )
                                }
                            />

                            <Box className="payment-summary pending-box">

                                <Typography className="summary-label">
                                    Pending
                                </Typography>

                                <Typography className="summary-pending">
                                    Rs.{" "}
                                    {remainingAmount.toLocaleString()}
                                </Typography>

                            </Box>

                        </Box>

                        <Button
                            className="create-sale-btn"
                            type="submit"
                            variant="contained"
                            size="large"
                            fullWidth
                            disabled={
                                loading ||
                                productsLoading
                            }
                        >
                            {loading
                                ? "Creating Sale..."
                                : "Create Sale"}
                        </Button>

                    </Paper>

                </Box>

            </Container>


            {/* =========================
                TOKEN POPUP
            ========================= */}

            <Dialog
                open={tokenDialog}
                onClose={() => {}}
                maxWidth="xs"
                fullWidth
            >

                <DialogTitle
                    sx={{
                        textAlign: "center",
                        fontWeight: 700,
                    }}
                >
                    Token Generated
                </DialogTitle>

                <DialogContent>

                    <Box
                        sx={{
                            textAlign: "center",
                            py: 2,
                        }}
                    >

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Token Number
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: "32px",
                                fontWeight: 800,
                                letterSpacing: "2px",
                                mt: 1,
                                mb: 2,
                            }}
                        >
                            {createdSale?.token_number ||
                                "N/A"}
                        </Typography>

                        <Box
                            sx={{
                                textAlign: "left",
                                backgroundColor:
                                    "#f5f5f5",
                                borderRadius: 2,
                                p: 2,
                            }}
                        >

                            <Typography>
                                <strong>Invoice:</strong>{" "}
                                {createdSale?.invoice_number ||
                                    "N/A"}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Customer:</strong>{" "}
                                {createdSale?.customer_name ||
                                    "Walk-in Customer"}
                            </Typography>

                            <Typography sx={{ mt: 1 }}>
                                <strong>Total:</strong>{" "}
                                Rs.{" "}
                                {Number(
                                    createdSale?.total_amount ||
                                        0
                                ).toLocaleString()}
                            </Typography>

                        </Box>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 2 }}
                        >
                            Token print karke customer ko nahi,
                            godam/employee ko dena hai.
                        </Typography>

                    </Box>

                </DialogContent>

                <DialogActions
                    sx={{
                        p: 2,
                        gap: 1,
                    }}
                >

                    <Button
                        variant="outlined"
                        onClick={closeTokenDialog}
                    >
                        Close
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<Print />}
                        onClick={printToken}
                    >
                        Print Token
                    </Button>

                </DialogActions>

            </Dialog>

        </Box>
    );
}

export default NewSale;