import { useEffect, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Container,
    Divider,
    Paper,
    TextField,
    Typography,
} from "@mui/material";

import {
    PersonOutlineOutlined,
    StorefrontOutlined,
    LockOutlined,
} from "@mui/icons-material";

import api from "../api/axios";
import "./Settings.css";

function Settings() {
    const [profile, setProfile] = useState({
        name: "",
        email: "",
    });

    const [business, setBusiness] = useState({
        name: "Dukaan Pro",
        phone: "",
        address: "",
    });

    const [password, setPassword] = useState({
        current: "",
        newPassword: "",
        confirm: "",
    });

    const [loadingProfile, setLoadingProfile] = useState(false);
    const [loadingPassword, setLoadingPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    // =========================
    // LOAD USER
    // =========================

    useEffect(() => {
        const loadUser = async () => {
            try {
                const response = await api.get("/me");

                const user = response.data.data;

                setProfile({
                    name: user.name || "",
                    email: user.email || "",
                });

                localStorage.setItem(
                    "user",
                    JSON.stringify(user)
                );
            } catch (err) {
                console.error("User loading error:", err);

                const savedUser = JSON.parse(
                    localStorage.getItem("user") || "{}"
                );

                setProfile({
                    name: savedUser.name || "",
                    email: savedUser.email || "",
                });
            }
        };

        loadUser();

        // Load business settings
        const savedBusiness = JSON.parse(
            localStorage.getItem("business") || "{}"
        );

        setBusiness({
            name: savedBusiness.name || "Dukaan Pro",
            phone: savedBusiness.phone || "",
            address: savedBusiness.address || "",
        });
    }, []);

    // =========================
    // PROFILE CHANGE
    // =========================

    const handleProfileChange = (event) => {
        setProfile({
            ...profile,
            [event.target.name]: event.target.value,
        });
    };

    // =========================
    // BUSINESS CHANGE
    // =========================

    const handleBusinessChange = (event) => {
        setBusiness({
            ...business,
            [event.target.name]: event.target.value,
        });
    };

    // =========================
    // PASSWORD CHANGE
    // =========================

    const handlePasswordChange = (event) => {
        setPassword({
            ...password,
            [event.target.name]: event.target.value,
        });
    };

    // =========================
    // MESSAGE
    // =========================

    const showMessage = (message, type = "success") => {
        setMessage(message);
        setMessageType(type);
    };

    // =========================
    // SAVE PROFILE
    // =========================

    const saveProfile = async () => {
        if (!profile.name.trim()) {
            showMessage(
                "Name is required.",
                "error"
            );
            return;
        }

        if (!profile.email.trim()) {
            showMessage(
                "Email is required.",
                "error"
            );
            return;
        }

        try {
            setLoadingProfile(true);

            const response = await api.put("/profile", {
                name: profile.name,
                email: profile.email,
            });

            const updatedUser =
                response.data.data.user ||
                response.data.data;

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            showMessage(
                response.data.message ||
                    "Profile updated successfully."
            );
        } catch (err) {
            console.error(
                "Profile update error:",
                err
            );

            showMessage(
                err.response?.data?.message ||
                    "Unable to update profile.",
                "error"
            );
        } finally {
            setLoadingProfile(false);
        }
    };

    // =========================
    // SAVE BUSINESS
    // =========================

    const saveBusiness = () => {
        localStorage.setItem(
            "business",
            JSON.stringify(business)
        );

        showMessage(
            "Business settings saved successfully."
        );
    };

    // =========================
    // CHANGE PASSWORD
    // =========================

    const changePassword = async () => {
        if (
            !password.current ||
            !password.newPassword ||
            !password.confirm
        ) {
            showMessage(
                "Please fill all password fields.",
                "error"
            );
            return;
        }

        if (password.newPassword.length < 8) {
            showMessage(
                "New password must be at least 8 characters.",
                "error"
            );
            return;
        }

        if (
            password.newPassword !==
            password.confirm
        ) {
            showMessage(
                "New passwords do not match.",
                "error"
            );
            return;
        }

        try {
            setLoadingPassword(true);

            const response = await api.put(
                "/profile/password",
                {
                    current_password:
                        password.current,

                    new_password:
                        password.newPassword,

                    new_password_confirmation:
                        password.confirm,
                }
            );

            showMessage(
                response.data.message ||
                    "Password changed successfully."
            );

            setPassword({
                current: "",
                newPassword: "",
                confirm: "",
            });
        } catch (err) {
            console.error(
                "Password change error:",
                err
            );

            showMessage(
                err.response?.data?.message ||
                    "Unable to change password.",
                "error"
            );
        } finally {
            setLoadingPassword(false);
        }
    };

    return (
        <Box className="settings-page">
            <Container maxWidth="lg">

                {/* HEADER */}

                <Box className="settings-header">

                    <Box>
                        <Typography className="settings-eyebrow">
                            DUKAAN PRO
                        </Typography>

                        <Typography className="settings-title">
                            Settings
                        </Typography>

                        <Typography className="settings-description">
                            Manage your profile, business and account settings.
                        </Typography>
                    </Box>

                </Box>

                {/* MESSAGE */}

                {message && (
                    <Alert
                        severity={messageType}
                        sx={{ mb: 3 }}
                        onClose={() =>
                            setMessage("")
                        }
                    >
                        {message}
                    </Alert>
                )}

                {/* =========================
                    PROFILE
                ========================= */}

                <Paper className="settings-card">

                    <Box className="settings-card-header">

                        <Box className="settings-icon">
                            <PersonOutlineOutlined />
                        </Box>

                        <Box>
                            <Typography className="settings-card-title">
                                Profile Information
                            </Typography>

                            <Typography className="settings-card-subtitle">
                                Update your personal account information.
                            </Typography>
                        </Box>

                    </Box>

                    <Divider />

                    <Box className="settings-form">

                        <TextField
                            fullWidth
                            label="Name"
                            name="name"
                            value={profile.name}
                            onChange={
                                handleProfileChange
                            }
                        />

                        <TextField
                            fullWidth
                            label="Email"
                            name="email"
                            type="email"
                            value={profile.email}
                            onChange={
                                handleProfileChange
                            }
                        />

                    </Box>

                    <Button
                        variant="contained"
                        className="settings-save-button"
                        onClick={saveProfile}
                        disabled={loadingProfile}
                    >
                        {loadingProfile
                            ? "Saving..."
                            : "Save Profile"}
                    </Button>

                </Paper>

                {/* =========================
                    BUSINESS
                ========================= */}

                <Paper className="settings-card">

                    <Box className="settings-card-header">

                        <Box className="settings-icon cyan">
                            <StorefrontOutlined />
                        </Box>

                        <Box>
                            <Typography className="settings-card-title">
                                Business Information
                            </Typography>

                            <Typography className="settings-card-subtitle">
                                Configure your shop information.
                            </Typography>
                        </Box>

                    </Box>

                    <Divider />

                    <Box className="settings-form">

                        <TextField
                            fullWidth
                            label="Business Name"
                            name="name"
                            value={business.name}
                            onChange={
                                handleBusinessChange
                            }
                        />

                        <TextField
                            fullWidth
                            label="Phone"
                            name="phone"
                            value={business.phone}
                            onChange={
                                handleBusinessChange
                            }
                        />

                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Business Address"
                            name="address"
                            value={business.address}
                            onChange={
                                handleBusinessChange
                            }
                        />

                    </Box>

                    <Button
                        variant="contained"
                        className="settings-save-button"
                        onClick={saveBusiness}
                    >
                        Save Business
                    </Button>

                </Paper>

                {/* =========================
                    PASSWORD
                ========================= */}

                <Paper className="settings-card">

                    <Box className="settings-card-header">

                        <Box className="settings-icon orange">
                            <LockOutlined />
                        </Box>

                        <Box>
                            <Typography className="settings-card-title">
                                Change Password
                            </Typography>

                            <Typography className="settings-card-subtitle">
                                Update your account password.
                            </Typography>
                        </Box>

                    </Box>

                    <Divider />

                    <Box className="settings-form">

                        <TextField
                            fullWidth
                            type="password"
                            label="Current Password"
                            name="current"
                            value={password.current}
                            onChange={
                                handlePasswordChange
                            }
                        />

                        <TextField
                            fullWidth
                            type="password"
                            label="New Password"
                            name="newPassword"
                            value={password.newPassword}
                            onChange={
                                handlePasswordChange
                            }
                        />

                        <TextField
                            fullWidth
                            type="password"
                            label="Confirm New Password"
                            name="confirm"
                            value={password.confirm}
                            onChange={
                                handlePasswordChange
                            }
                        />

                    </Box>

                    <Button
                        variant="contained"
                        className="settings-save-button"
                        onClick={changePassword}
                        disabled={loadingPassword}
                    >
                        {loadingPassword
                            ? "Changing..."
                            : "Change Password"}
                    </Button>

                </Paper>

            </Container>
        </Box>
    );
}

export default Settings;