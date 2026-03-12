const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

/* ---------------- Root Route ---------------- */

app.get("/", (req, res) => {
  res.send("Library Management API Running");
});

/* ---------------- MongoDB Connection ---------------- */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* ---------------- Book Schema ---------------- */

const bookSchema = new mongoose.Schema({

title:{
type:String,
required:true
},

author:{
type:String,
required:true
},

isbn:{
type:String,
required:true,
unique:true
},

genre:{
type:String,
required:true
},

publisher:{
type:String,
required:true
},

publicationYear:Number,

totalCopies:{
type:Number,
min:1
},

availableCopies:Number,

shelfLocation:String,

bookType:{
type:String,
enum:["Reference","Circulating"]
},

status:{
type:String,
default:"Available"
}

})

const Book = mongoose.model("Book",bookSchema)

/* ---------------- Add Book ---------------- */

app.post("/books", async(req,res)=>{
try{

const book = new Book(req.body)
await book.save()

res.status(201).json(book)

}catch(err){
res.status(400).json({message:err.message})
}
})

/* ---------------- Get All Books ---------------- */

app.get("/books", async(req,res)=>{

try{

const books = await Book.find()

res.status(200).json(books)

}catch(err){

res.status(500).json({message:err.message})

}

})

/* ---------------- Search Book ---------------- */

app.get("/books/search", async(req,res)=>{

try{

const title = req.query.title

const books = await Book.find({
title:{$regex:title,$options:"i"}
})

res.status(200).json(books)

}catch(err){

res.status(500).json({message:err.message})

}

})

/* ---------------- Get Book By ID ---------------- */

app.get("/books/:id", async(req,res)=>{

try{

const book = await Book.findById(req.params.id)

if(!book){
return res.status(404).json({message:"Book Not Found"})
}

res.status(200).json(book)

}catch(err){

res.status(500).json({message:err.message})

}

})

/* ---------------- Update Book ---------------- */

app.put("/books/:id", async(req,res)=>{

try{

const book = await Book.findByIdAndUpdate(
req.params.id,
req.body,
{new:true}
)

res.status(200).json(book)

}catch(err){

res.status(500).json({message:err.message})

}

})

/* ---------------- Delete Book ---------------- */

app.delete("/books/:id", async(req,res)=>{

try{

await Book.findByIdAndDelete(req.params.id)

res.status(200).json({message:"Book Deleted"})

}catch(err){

res.status(500).json({message:err.message})

}

})

/* ---------------- Server ---------------- */

const PORT = process.env.PORT || 3000

app.listen(PORT,()=>{
console.log(`Server running on port ${PORT}`)
})