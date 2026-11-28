import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
    Container,
    Paper,
    Typography,
} from "@mui/material";
import {
    Inventory2Outlined,
} from "@mui/icons-material";
import api from "../api/axios";
import "./Stock.css";

function Stock() {
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadStock = async () => {
            try {
                const response = await api.get("/stock-movements");

                console.log("Stock API:", response.data);

                setMovements(
                    response.data.data ||
                    response.data.stock_movements ||
                    []
                );
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load stock movements."
                );
            } finally {
                setLoading(false);
            }
        };

        loadStock();
    }, []);

    if (loading) {
        return (
            <Box className="stock-loading">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box className="stock-page">
            <Container maxWidth="xl">

                {/* HEADER */}
                <Box className="stock-header">

                    <Box>
                        <Typography className="stock-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="stock-title">
                            Stock
                        </Typography>

                        <Typography className="stock-description">
                            Track all inventory stock movements.
                        </Typography>
                    </Box>

                </Box>

                {error && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                    >
                        {error}
                    </Alert>
                )}

                {/* CARD */}
                <Paper className="stock-table-card">

                    <Box className="stock-card-header">

                        <Box>
                            <Typography className="stock-card-title">
                                Stock Movements
                            </Typography>

                            <Typography className="stock-card-subtitle">
                                {movements.length} movement
                                {movements.length !== 1 ? "s" : ""}
                            </Typography>
                        </Box>

                        <Inventory2Outlined />

                    </Box>

                    {movements.length === 0 ? (

                        <Box className="stock-empty">

                            <Inventory2Outlined />

                            <Typography>
                                No stock movements found.
                            </Typography>

                            <Typography>
                                Stock movements will appear here
                                when you purchase or sell products.
                            </Typography>

                        </Box>

                    ) : (

                        <Box className="stock-table-wrapper">

                            <Box className="stock-table">

                                {/* HEADER */}
                                <Box className="stock-table-row stock-table-head">

                                    <Typography>
                                        Product
                                    </Typography>

                                    <Typography>
                                        Type
                                    </Typography>

                                    <Typography>
                                        Quantity
                                    </Typography>

                                    <Typography>
                                        Reference
                                    </Typography>

                                    <Typography>
                                        Date
                                    </Typography>

                                </Box>

                                {/* ROWS */}
                                {movements.map((movement) => {

                                    const quantity =
                                        Number(movement.quantity) || 0;

                                    const type =
                                        movement.type || "";

                                    return (
                                        <Box
                                            key={movement.id}
                                            className="stock-table-row"
                                        >

                                            <Typography className="stock-product">
                                                {movement.product?.name ||
                                                    "Unknown Product"}
                                            </Typography>

                                            <Typography
                                                className={
                                                    type === "purchase"
                                                        ? "stock-purchase"
                                                        : type === "sale"
                                                        ? "stock-sale"
                                                        : "stock-other"
                                                }
                                            >
                                                {type
                                                    ? type
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                      type.slice(1)
                                                    : "-"}
                                            </Typography>

                                            <Typography className="stock-quantity">
                                                {type === "sale"
                                                    ? `-${quantity}`
                                                    : `+${quantity}`}
                                            </Typography>

                                            <Typography className="stock-reference">
                                                {movement.reference || "-"}
                                            </Typography>

                                            <Typography className="stock-date">
                                                {movement.created_at
                                                    ? new Date(
                                                          movement.created_at
                                                      ).toLocaleString()
                                                    : "-"}
                                            </Typography>

                                        </Box>
                                    );
                                })}

                            </Box>

                        </Box>
                    )}

                </Paper>

            </Container>
        </Box>
    );
}

export default Stock;