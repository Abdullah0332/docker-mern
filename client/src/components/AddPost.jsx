import { useState } from "react";
import { Button, Stack, TextField, Typography } from "@mui/material";

const AddPost = ({ onAdd }) => {
  const [content, setContent] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const trimmed = content.trim();
  const showError = touched && trimmed === "";

  const submitHandler = async (event) => {
    event.preventDefault();
    setTouched(true);
    if (trimmed === "") return;
    setSubmitting(true);
    const added = await onAdd(trimmed);
    setSubmitting(false);
    if (added) {
      setContent("");
      setTouched(false);
    }
  };

  return (
    <form onSubmit={submitHandler} noValidate>
      <Stack spacing={2}>
        <Typography variant="h5" component="h1">
          Add Post
        </Typography>
        <TextField
          label="Content"
          variant="outlined"
          fullWidth
          value={content}
          onChange={(event) => setContent(event.target.value)}
          error={showError}
          helperText={showError ? "Please write content" : " "}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
        />
        <Button variant="contained" type="submit" fullWidth disabled={submitting}>
          Add
        </Button>
      </Stack>
    </form>
  );
};

export default AddPost;
