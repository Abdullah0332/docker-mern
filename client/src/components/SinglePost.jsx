import { ListItem, ListItemText } from "@mui/material";

const SinglePost = ({ data }) => (
  <ListItem divider>
    <ListItemText primary={data.content} />
  </ListItem>
);

export default SinglePost;
