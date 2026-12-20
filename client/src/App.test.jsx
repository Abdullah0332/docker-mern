import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("lists the posts returned by the API", async () => {
  fetch.mockResolvedValueOnce(
    json([
      { _id: "1", content: "first" },
      { _id: "2", content: "second" },
    ])
  );
  render(<App />);
  expect(await screen.findByText("first")).toBeInTheDocument();
  expect(screen.getByText("second")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith("/api/posts");
});

test("shows a placeholder when there are no posts", async () => {
  fetch.mockResolvedValueOnce(json([]));
  render(<App />);
  expect(await screen.findByText("No posts yet.")).toBeInTheDocument();
});

test("sends a new post to the API and appends it to the list", async () => {
  fetch.mockResolvedValueOnce(json([])).mockResolvedValueOnce(json({ _id: "9", content: "hello" }, 201));
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("No posts yet.");

  await user.type(screen.getByLabelText("Content"), "  hello ");
  await user.click(screen.getByRole("button", { name: "Add" }));

  expect(await screen.findByText("hello")).toBeInTheDocument();
  const [url, options] = fetch.mock.calls[1];
  expect(url).toBe("/api/posts");
  expect(options.method).toBe("POST");
  expect(JSON.parse(options.body)).toEqual({ content: "hello" });
  expect(screen.getByLabelText("Content")).toHaveValue("");
});

test("does not call the API when the content is blank", async () => {
  fetch.mockResolvedValueOnce(json([]));
  const user = userEvent.setup();
  render(<App />);
  await screen.findByText("No posts yet.");

  await user.click(screen.getByRole("button", { name: "Add" }));

  expect(screen.getByText("Please write content")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("shows the error message when loading fails", async () => {
  fetch.mockResolvedValueOnce(json({ message: "Internal server error" }, 500));
  render(<App />);
  expect(await screen.findByText("Internal server error")).toBeInTheDocument();
});
