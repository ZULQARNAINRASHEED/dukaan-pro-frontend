import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    Alert,
    Box,
    Button,
    IconButton,
    Paper,
    TextField,
    Typography,
} from "@mui/material";

import {
    CheckCircleOutlined,
    ChevronLeft,
    ChevronRight,
    Inventory2Outlined,
    ReceiptLongOutlined,
    TrendingUp,
    Visibility,
    VisibilityOff,
} from "@mui/icons-material";

import api from "../api/axios";

import "./Register.css";

/* Real product photos — copy the whole assets/showcase/ folder
   into frontend/src/assets/ so these imports resolve. */
import sofaImg from "../assets/showcase/sofa.jpg";
import tshirtsImg from "../assets/showcase/tshirts.jpg";
import sneakersImg from "../assets/showcase/sneakers.jpg";
import headphonesImg from "../assets/showcase/headphones.jpg";
import watchImg from "../assets/showcase/watch.jpg";
import groceryImg from "../assets/showcase/grocery.jpg";
import chairImg from "../assets/showcase/chair.jpg";
import sunglassesImg from "../assets/showcase/sunglasses.jpg";

const SHOP_TYPES = [
    "General Store",
    "Kiryana",
    "Electronics",
    "Clothing",
    "Pharmacy",
    "Restaurant",
];

/* The living shop window — real products, real photos. */
const PRODUCTS = [
    {
        img: sofaImg,
        name: "Luxury 3-Seater Sofa",
        category: "Furniture",
        price: "Rs. 85,000",
    },
    {
        img: tshirtsImg,
        name: "T-Shirts Pack of 3",
        category: "Clothing",
        price: "Rs. 2,499",
    },
    {
        img: sneakersImg,
        name: "Running Sneakers",
        category: "Footwear",
        price: "Rs. 7,999",
    },
    {
        img: headphonesImg,
        name: "Wireless Headphones",
        category: "Electronics",
        price: "Rs. 4,499",
    },
    {
        img: watchImg,
        name: "Classic Steel Watch",
        category: "Accessories",
        price: "Rs. 12,999",
    },
    {
        img: groceryImg,
        name: "Monthly Grocery Bundle",
        category: "Grocery",
        price: "Rs. 3,299",
    },
    {
        img: chairImg,
        name: "Modern Armchair",
        category: "Furniture",
        price: "Rs. 42,000",
    },
    {
        img: sunglassesImg,
        name: "UV Sunglasses",
        category: "Accessories",
        price: "Rs. 2,199",
    },
];

/* Small cards that float over the hero and tilt in 3D. */
const FLOAT_CARDS = [PRODUCTS[4], PRODUCTS[7]];

function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        shop_name: "",
        shop_type: "",
        email: "",
        password: "",
        password_confirmation: "",
    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    /* ---------- Showcase state (UI only) ---------- */

    const [slideIndex, setSlideIndex] = useState(0);

    const [paused, setPaused] = useState(false);

    const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

    /* ---------- Form-card life (UI only) ---------- */

    const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });
    const [cardSpot, setCardSpot] = useState({ x: 50, y: 30 });

    /* How many of the 6 fields are filled — drives the progress bar. */
    const filledCount = Object.values(form).filter(
        (value) => String(value).trim() !== ""
    ).length;
    const filledPercent = Math.round((filledCount / 6) * 100);
    const allFilled = filledCount === 6;

    const emailValid = /.+@.+\..+/.test(form.email);
    const passwordsMatch =
        form.password.length > 0 &&
        form.password === form.password_confirmation;

    /* Subtle 3D tilt + spotlight that follows the mouse over the card. */
    const handleCardMove = (event) => {
        const rect =
            event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        setCardTilt({
            rx: (0.5 - y) * 5,
            ry: (x - 0.5) * 5,
        });
        setCardSpot({ x: x * 100, y: y * 100 });
    };

    const resetCard = () => {
        setCardTilt({ rx: 0, ry: 0 });
    };

    /* Auto-play the hero — one product every 4 seconds. */
    useEffect(() => {
        if (paused) {
            return undefined;
        }

        const timer = setInterval(() => {
            setSlideIndex((previous) => (previous + 1) % PRODUCTS.length);
        }, 4000);

        return () => clearInterval(timer);
    }, [paused]);

    const goToSlide = (index) => {
        setSlideIndex(
            (index + PRODUCTS.length) % PRODUCTS.length
        );
    };

    /* 3D tilt — mouse position over the showcase panel. */
    const handleTilt = (event) => {
        const rect =
            event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        setTilt({
            rx: (0.5 - y) * 20,
            ry: (x - 0.5) * 20,
        });
    };

    const resetTilt = () => {
        setTilt({ rx: 0, ry: 0 });
    };

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        setLoading(true);

        try {
            const response = await api.post("/register", form);

            localStorage.setItem(
                "token",
                response.data.data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.data.user)
            );

            navigate("/dashboard");

        } catch (error) {
            const validationErrors =
                error.response?.data?.errors;

            if (validationErrors) {
                const firstError =
                    Object.values(validationErrors)[0]?.[0];

                setError(
                    firstError ||
                        "Please check your information."
                );

            } else {
                setError(
                    error.response?.data?.message ||
                        "Registration failed. Please try again."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    const handleShopTypeChip = (type) => {
        setForm({
            ...form,
            shop_type: type,
        });
    };

    const passwordStrength = (() => {
        const pw = form.password;

        if (!pw) {
            return {
                label: "Minimum 8 characters",
                width: "0%",
                level: "",
            };
        }

        const hasUpper = /[A-Z]/.test(pw);
        const hasLower = /[a-z]/.test(pw);
        const hasDigit = /[0-9]/.test(pw);
        const hasSymbol = /[^A-Za-z0-9]/.test(pw);
        const mixed = hasUpper && hasLower && (hasDigit || hasSymbol);

        if (pw.length < 8) {
            return { label: "Weak", width: "33%", level: "weak" };
        }

        if (pw.length >= 12 && mixed) {
            return { label: "Strong", width: "100%", level: "strong" };
        }

        return { label: "Good", width: "66%", level: "good" };
    })();

    const slide = PRODUCTS[slideIndex];

    return (
        <Box className="register-page">

            <Box className="register-orb register-orb-one" />
            <Box className="register-orb register-orb-two" />
            <Box className="register-orb register-orb-three" />
            <Box className="register-dots" />

            {/* =====================================================
                LEFT — LIVING SHOP SHOWCASE
            ===================================================== */}

            <Box
                className="showcase-panel"
                onMouseMove={handleTilt}
                onMouseLeave={() => {
                    resetTilt();
                    setPaused(false);
                }}
                onMouseEnter={() => setPaused(true)}
            >

                <Box className="showcase-orb showcase-orb-one" />
                <Box className="showcase-orb showcase-orb-two" />
                <Box className="showcase-dots" />

                <Box className="showcase-inner">

                    {/* Brand */}
                    <Box className="showcase-logo">
                        <Box className="showcase-logo-icon">
                            D
                        </Box>
                        <Box>
                            <Typography className="showcase-logo-name">
                                DUKAAN
                            </Typography>
                            <Typography className="showcase-logo-sub">
                                PRO
                            </Typography>
                        </Box>
                        <Typography className="showcase-live-badge">
                            <span className="live-dot" />
                            LIVE SHOP
                        </Typography>
                    </Box>

                    <Typography className="showcase-headline">
                        Apni dukaan,
                        <span> ab digital.</span>
                    </Typography>

                    {/* ---------- Hero slider ---------- */}
                    <Box className="hero-stage">

                        <Box
                            key={slideIndex}
                            className="hero-slide"
                        >
                            <img
                                src={slide.img}
                                alt={slide.name}
                                className="hero-img"
                            />
                            <Box className="hero-shade" />
                            <Box className="hero-info">
                                <Typography className="hero-chip">
                                    {slide.category}
                                </Typography>
                                <Typography className="hero-name">
                                    {slide.name}
                                </Typography>
                                <Typography className="hero-price">
                                    {slide.price}
                                    <span> · In Stock</span>
                                </Typography>
                            </Box>
                        </Box>

                        <IconButton
                            type="button"
                            aria-label="Previous product"
                            onClick={() => goToSlide(slideIndex - 1)}
                            className="hero-arrow hero-arrow-left"
                        >
                            <ChevronLeft />
                        </IconButton>

                        <IconButton
                            type="button"
                            aria-label="Next product"
                            onClick={() => goToSlide(slideIndex + 1)}
                            className="hero-arrow hero-arrow-right"
                        >
                            <ChevronRight />
                        </IconButton>

                        <Box className="hero-dots">
                            {PRODUCTS.map((product, index) => (
                                <button
                                    key={product.name}
                                    type="button"
                                    aria-label={`Show ${product.name}`}
                                    onClick={() => goToSlide(index)}
                                    className={`hero-dot ${
                                        index === slideIndex
                                            ? "active"
                                            : ""
                                    }`}
                                />
                            ))}
                        </Box>

                    </Box>

                    {/* ---------- Floating 3D cards ---------- */}
                    <Box className="float-cards">
                        {FLOAT_CARDS.map((product, index) => {
                            const depth =
                                index === 0 ? 1 : -0.65;
                            return (
                                <Box
                                    key={product.name}
                                    className={`float-card float-card-${
                                        index + 1
                                    }`}
                                    style={{
                                        transform: `perspective(700px) rotateX(${
                                            tilt.rx * depth
                                        }deg) rotateY(${
                                            tilt.ry * depth
                                        }deg)`,
                                    }}
                                >
                                    <img
                                        src={product.img}
                                        alt={product.name}
                                        className="float-card-img"
                                    />
                                    <Box className="float-card-body">
                                        <Typography className="float-card-name">
                                            {product.name}
                                        </Typography>
                                        <Typography className="float-card-price">
                                            {product.price}
                                        </Typography>
                                    </Box>
                                    <Typography className="float-card-stock">
                                        <span className="stock-dot" />
                                        In Stock
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>

                    {/* ---------- Feature strip ---------- */}
                    <Box className="showcase-features">
                        <Box className="showcase-feature">
                            <Inventory2Outlined />
                            <Typography>Stock control</Typography>
                        </Box>
                        <Box className="showcase-feature">
                            <ReceiptLongOutlined />
                            <Typography>Instant invoice</Typography>
                        </Box>
                        <Box className="showcase-feature">
                            <TrendingUp />
                            <Typography>Daily profit</Typography>
                        </Box>
                    </Box>

                </Box>

                {/* ---------- Marquee strip ---------- */}
                <Box className="showcase-marquee">
                    <Box className="marquee-track">
                        {[...PRODUCTS, ...PRODUCTS].map(
                            (product, index) => (
                                <Box
                                    key={`${product.name}-${index}`}
                                    className="marquee-item"
                                    title={`${product.name} — ${product.price}`}
                                >
                                    <img
                                        src={product.img}
                                        alt={product.name}
                                        className="marquee-img"
                                    />
                                    <Box className="marquee-meta">
                                        <Typography className="marquee-name">
                                            {product.name}
                                        </Typography>
                                        <Typography className="marquee-price">
                                            {product.price}
                                        </Typography>
                                    </Box>
                                </Box>
                            )
                        )}
                    </Box>
                </Box>

            </Box>

            {/* =====================================================
                RIGHT — FORM (same as V1)
            ===================================================== */}

            <Box className="register-form-side">

                <Box
                    className="register-card-tilt"
                    onMouseMove={handleCardMove}
                    onMouseLeave={resetCard}
                    style={{
                        transform: `perspective(900px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                        "--mx": `${cardSpot.x}%`,
                        "--my": `${cardSpot.y}%`,
                    }}
                >

                <Paper
                    className="register-card"
                    elevation={0}
                >

                    {/* BRAND */}
                    <Box className="register-brand">
                        <Box className="register-brand-icon">
                            D
                        </Box>
                        <Box>
                            <Typography className="register-brand-name">
                                DUKAAN
                            </Typography>
                            <Typography className="register-brand-subtitle">
                                PRO
                            </Typography>
                        </Box>
                    </Box>

                    {/* HEADING */}
                    <Box className="register-heading">
                        <Typography className="register-title">
                            Create your account
                        </Typography>
                        <Typography className="register-description">
                            Set up your shop and start managing your business
                        </Typography>
                    </Box>

                    {/* PROFILE COMPLETION — fills up as fields are typed */}
                    <Box className="profile-progress">
                        <Box className="profile-progress-top">
                            <Typography className="profile-progress-label">
                                {allFilled
                                    ? "All set — ready to go!"
                                    : "Setting up your shop…"}
                            </Typography>
                            <Typography className="profile-progress-percent">
                                {filledPercent}%
                            </Typography>
                        </Box>
                        <Box className="profile-progress-track">
                            <Box
                                className={`profile-progress-fill ${
                                    allFilled ? "complete" : ""
                                }`}
                                style={{ width: `${filledPercent}%` }}
                            />
                        </Box>
                    </Box>

                    {/* ERROR */}
                    {error && (
                        <Alert
                            severity="error"
                            className="register-alert"
                        >
                            {error}
                        </Alert>
                    )}

                    {/* FORM */}
                    <Box
                        component="form"
                        onSubmit={handleSubmit}
                        className="register-form"
                    >

                        <TextField
                            fullWidth
                            required
                            label="Your Name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "60ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.name.trim().length >= 2
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Shop Name"
                            name="shop_name"
                            value={form.shop_name}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "130ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.shop_name.trim().length >=
                                            2
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Box
                            className="shop-type-chips field-anim"
                            style={{ animationDelay: "200ms" }}
                        >
                            {SHOP_TYPES.map((type) => (
                                <Button
                                    key={type}
                                    type="button"
                                    onClick={() => handleShopTypeChip(type)}
                                    className={`shop-chip ${
                                        form.shop_type === type
                                            ? "active"
                                            : ""
                                    }`}
                                >
                                    {type}
                                </Button>
                            ))}
                        </Box>

                        <TextField
                            fullWidth
                            required
                            label="Shop Type"
                            name="shop_type"
                            placeholder="e.g. General Store"
                            value={form.shop_type}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "200ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            form.shop_type.trim() !== ""
                                                ? "show"
                                                : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <TextField
                            fullWidth
                            required
                            label="Email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "270ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            emailValid ? "show" : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Box
                            className="field-anim"
                            style={{ animationDelay: "340ms" }}
                        >
                            <TextField
                                fullWidth
                                required
                                label="Password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={handleChange}
                                className="register-input"
                                InputProps={{
                                    endAdornment: (
                                        <IconButton
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (previous) => !previous
                                                )
                                            }
                                            className="password-eye"
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <VisibilityOff />
                                            ) : (
                                                <Visibility />
                                            )}
                                        </IconButton>
                                    ),
                                }}
                            />
                            <Box className="password-strength">
                                <Box className="strength-bar-track">
                                    <Box
                                        className={`strength-bar-fill ${passwordStrength.level}`}
                                        style={{
                                            width: passwordStrength.width,
                                        }}
                                    />
                                </Box>
                                <Typography
                                    className={`strength-label ${passwordStrength.level}`}
                                >
                                    {passwordStrength.label}
                                </Typography>
                            </Box>
                        </Box>

                        <TextField
                            fullWidth
                            required
                            label="Confirm Password"
                            name="password_confirmation"
                            type="password"
                            value={form.password_confirmation}
                            onChange={handleChange}
                            className="register-input field-anim"
                            style={{ animationDelay: "410ms" }}
                            InputProps={{
                                endAdornment: (
                                    <CheckCircleOutlined
                                        className={`valid-tick ${
                                            passwordsMatch ? "show" : ""
                                        }`}
                                    />
                                ),
                            }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            disabled={loading}
                            className={`register-button field-anim ${
                                allFilled ? "ready" : ""
                            }`}
                            style={{ animationDelay: "480ms" }}
                        >
                            {loading
                                ? "Creating account..."
                                : "Create Dukaan Pro Account"}
                        </Button>

                    </Box>

                    {/* LOGIN */}
                    <Box className="register-login">
                        <Typography>
                            Already have an account?
                        </Typography>
                        <Button
                            onClick={() => navigate("/login")}
                            className="register-login-button"
                        >
                            Login
                        </Button>
                    </Box>

                    <Typography className="register-footer">
                        Dukaan Pro · Inventory Management
                    </Typography>

                </Paper>

                </Box>

            </Box>

        </Box>
    );

}

export default Register;
