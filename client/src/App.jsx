import { useEffect, useState } from "react";
import { Alert, Container, List, Typography } from "@mui/material";
import AddPost from "./components/AddPost";
import SinglePost from "./components/SinglePost";
import { createPost, fetchPosts } from "./api";

const App = () => {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchPosts()
      .then((data) => active && setPosts(data))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  const addPost = async (content) => {
    setError("");
    try {
      const post = await createPost(content);
      setPosts((current) => [...current, post]);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <AddPost onAdd={addPost} />
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      {posts.length === 0 ? (
        <Typography sx={{ mt: 3 }} color="text.secondary">
          No posts yet.
        </Typography>
      ) : (
        <List sx={{ mt: 2 }}>
          {posts.map((post) => (
            <SinglePost key={post._id} data={post} />
          ))}
        </List>
      )}
    </Container>
  );
};

export default App;
