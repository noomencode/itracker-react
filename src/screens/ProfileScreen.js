import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import { changePassword } from "../actions/userActions";
import Message from "../components/Message";
import AuthCard from "../components/AuthCard";

const ProfileScreen = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inputError, setInputError] = useState(false);
  const dispatch = useDispatch();

  const { changePwRequest, error } = useSelector(
    (state) => state.userChangePw
  );

  //Shown while typing, so the problem is clear before saving.
  const mismatch = Boolean(confirmPassword) && newPassword !== confirmPassword;
  const tooShort = Boolean(newPassword) && newPassword.length < 8;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setInputError(false);
    if (oldPassword && newPassword && newPassword === confirmPassword) {
      try {
        dispatch(changePassword(oldPassword, newPassword));
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (error) {}
    } else {
      setInputError(true);
    }
  };

  const renderMessage = (type) => {
    switch (type) {
      case "success":
        return (
          <Message
            severity="success"
            message="Password changed successfully."
          />
        );
      case "fail":
        return (
          <Message
            severity="error"
            message="Something went wrong. Check your inputs."
          />
        );
      default:
        return null;
    }
  };

  return (
    <AuthCard
      icon={<KeyOutlinedIcon />}
      title="Change password"
      subtitle="Enter your current password, then the new one twice."
    >
      <Box sx={{ "& .MuiAlert-root": { mb: 2 } }}>
        {changePwRequest?.message?.length ? renderMessage("success") : null}
        {inputError || error ? renderMessage("fail") : null}
      </Box>
      <Box
        component="form"
        autoComplete="off"
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          id="oldPwField"
          label="Current password"
          type="password"
          inputProps={{
            autoComplete: "current-password",
          }}
          value={oldPassword}
          onChange={(event) => setOldPassword(event.target.value)}
          required
          fullWidth
        />
        <TextField
          id="newPwField"
          label="New password"
          type="password"
          inputProps={{
            autoComplete: "new-password",
            minLength: 8,
          }}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={tooShort}
          helperText="At least 8 characters"
          required
          fullWidth
        />
        <TextField
          id="newPwFieldAgain"
          label="New password again"
          type="password"
          inputProps={{
            autoComplete: "new-password",
          }}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={mismatch}
          helperText={mismatch ? "The passwords are not the same." : " "}
          required
          fullWidth
        />
        <Button
          type="submit"
          fullWidth
          size="large"
          variant="contained"
          color="secondary"
          disabled={mismatch}
        >
          Save new password
        </Button>
      </Box>
    </AuthCard>
  );
};

export default ProfileScreen;
