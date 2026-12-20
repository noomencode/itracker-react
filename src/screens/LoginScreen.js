import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { login } from "../actions/userActions";
import ScaleLoader from "react-spinners/ScaleLoader";
import AuthCard from "../components/AuthCard";

export default function SignIn() {
  const { userInfo, loading, error } = useSelector((state) => state.userLogin);
  const { isAuthenticated } = userInfo;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");
    setMissing(!email || !password);
    if (email && password) {
      dispatch(login(email, password));
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <ScaleLoader
          color="#00f59f"
          cssOverride={{ marginBottom: "20px" }}
          width={5}
        ></ScaleLoader>
        <Typography variant="h5">
          Starting the server. This might take some time.
        </Typography>
      </Box>
    );
  }
  return (
    <AuthCard
      icon={<LockOutlinedIcon />}
      title="Sign in"
      subtitle="Welcome back. Sign in to see your portfolio."
      footer={
        <>
          {"Don't have an account? "}
          <Link component={RouterLink} to="/signup" color="secondary.main" underline="hover" sx={{ fontWeight: 600 }}>
            Sign up
          </Link>
        </>
      }
    >
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      <Box
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          required
          fullWidth
          id="email"
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          error={missing}
        />
        <TextField
          required
          fullWidth
          name="password"
          label="Password"
          type="password"
          id="password"
          autoComplete="current-password"
          error={missing}
          helperText={missing ? "Enter your email and password." : undefined}
        />
        <Button type="submit" fullWidth size="large" variant="contained" color="secondary" sx={{ mt: 1 }}>
          Sign in
        </Button>
      </Box>
    </AuthCard>
  );
}
