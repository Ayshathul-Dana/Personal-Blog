import express from "express";
import bodyParser from "body-parser";
import { dirname } from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import fs from "fs";
import path from "path";

// Get __dirname in ES modules
const __dirname = dirname(fileURLToPath(import.meta.url));

// JSON file path
const postsFile = path.join(__dirname, "posts.json");

// Load posts if file exists
let posts = [];
if (fs.existsSync(postsFile)) {
  posts = JSON.parse(fs.readFileSync(postsFile, "utf-8"));
}

// Save posts function
function savePosts() {
  fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));
}

// Multer setup
const upload = multer({ dest: "public/uploads/" });

const app = express();
const port = 3000;

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Routes
app.get("/", (req, res) => {
  res.render("index.ejs", { posts });
});

app.get("/post/:id", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.redirect("/");
  res.render("post.ejs", { post });
});

app.get("/Contact", (req, res) => res.render("Contact.ejs"));
app.get("/AboutMe", (req, res) => res.render("AboutMe.ejs"));
app.get("/Portfolio", (req, res) => res.render("Portfolio.ejs"));


app.get("/add", (req, res) => {
  res.render("form", { post: null, action: "/add" });
});

// Add post
app.post("/add", upload.single("cover"), (req, res) => {
  const { title, content } = req.body;
  const cover = req.file ? `/uploads/${req.file.filename}` : null;
  const newPost = { id: Date.now(), title, content, cover };
  posts.push(newPost);
  savePosts();
  res.redirect("/");
});

// Edit form
app.get("/edit/:id", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.redirect("/");
  res.render("form", { post, action: `/edit/${post.id}` });
});

// Edit post
app.post("/edit/:id", upload.single("cover"), (req, res) => {
  const { title, content } = req.body;
  const cover = req.file ? `/uploads/${req.file.filename}` : undefined;
  posts = posts.map(p =>
    p.id == req.params.id
      ? { ...p, title, content, cover: cover || p.cover }
      : p
  );
  savePosts();
  res.redirect("/");
});

// Delete post
app.get("/delete/:id", (req, res) => {
  posts = posts.filter(p => p.id != req.params.id);
  savePosts();
  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
