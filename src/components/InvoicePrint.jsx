import { Box, Button, Divider, Paper, Typography } from "@mui/material";
import { PrintOutlined } from "@mui/icons-material";
import "./InvoicePrint.css";

/**
 * Printable receipt for one sale.
 * Usage (see SaleDetails-patch.txt):
 *   <InvoicePrint sale={sale} />
 *
 * The invoice is visible on screen inside a card. When the user
 * clicks Print, window.print() runs and the print CSS in
 * InvoicePrint.css hides everything on the page EXCEPT the
 * .invoice-sheet, so only the receipt comes out of the printer.
 * No new package is needed.
 */
function InvoicePrint({ sale }) {
    if (!sale) return null;

    const items = sale.items || sale.sale_items || [];
    const total = Number(sale.total_amount || sale.total || 0);
    const paid = Number(sale.paid_amount || sale.paid || 0);
    const remaining = Number(
        sale.remaining_amount ?? sale.remaining ?? total - paid
    );
    const dateText = sale.created_at
        ? new Date(sale.created_at).toLocaleString("en-GB")
        : sale.date || "-";

    const itemQty = (item) => Number(item.qty || item.quantity || 0);
    const itemPrice = (item) =>
        Number(
            item.price ?? item.sale_price ?? item.unit_price ?? 0
        );
    const itemTotal = (item) =>
        Number(item.total ?? itemQty(item) * itemPrice(item));
    const itemName = (item) =>
        item.product?.name || item.name || "Product";

    return (
        <Box className="invoice-print-wrap">
            {/* This button is hidden when printing (see CSS). */}
            <Button
                variant="contained"
                className="invoice-print-btn no-print"
                startIcon={<PrintOutlined />}
                onClick={() => window.print()}
            >
                Print Invoice
            </Button>

            <Paper className="invoice-sheet" elevation={0}>
                <Box className="invoice-head">
                    <Typography className="invoice-shop">
                        DUKAAN PRO
                    </Typography>
                    <Typography className="invoice-tagline">
                        Inventory Management
                    </Typography>
                </Box>
                <Divider className="invoice-divider" />

                <Box className="invoice-meta">
                    <Box>
                        <Typography className="invoice-label">
                            Invoice
                        </Typography>
                        <Typography className="invoice-value">
                            {sale.invoice_number || `#${sale.id}`}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                        <Typography className="invoice-label">
                            Date
                        </Typography>
                        <Typography className="invoice-value">
                            {dateText}
                        </Typography>
                    </Box>
                </Box>

                <Typography className="invoice-customer">
                    Customer: {sale.customer_name || "Walk-in Customer"}
                </Typography>

                <Divider className="invoice-divider" />

                {items.length === 0 ? (
                    <Typography className="invoice-empty">
                        No items on this sale.
                    </Typography>
                ) : (
                    <Box className="invoice-table">
                        <Box className="invoice-row invoice-row-head">
                            <span>Item</span>
                            <span>Qty</span>
                            <span>Price</span>
                            <span>Total</span>
                        </Box>
                        {items.map((item, i) => (
                            <Box
                                key={item.id || i}
                                className="invoice-row"
                            >
                                <span>{itemName(item)}</span>
                                <span>{itemQty(item)}</span>
                                <span>
                                    Rs. {itemPrice(item).toLocaleString()}
                                </span>
                                <span>
                                    Rs. {itemTotal(item).toLocaleString()}
                                </span>
                            </Box>
                        ))}
                    </Box>
                )}

                <Divider className="invoice-divider" />

                <Box className="invoice-totals">
                    <Box className="invoice-total-row">
                        <span>Total</span>
                        <b>Rs. {total.toLocaleString()}</b>
                    </Box>
                    <Box className="invoice-total-row">
                        <span>Paid</span>
                        <b className="green">Rs. {paid.toLocaleString()}</b>
                    </Box>
                    <Box className="invoice-total-row">
                        <span>Remaining (Udhar)</span>
                        <b className={remaining > 0 ? "amber" : "green"}>
                            Rs. {remaining.toLocaleString()}
                        </b>
                    </Box>
                </Box>

                <Typography className="invoice-thanks">
                    Thank you for shopping with us!
                </Typography>
            </Paper>
        </Box>
    );
}

export default InvoicePrint;
