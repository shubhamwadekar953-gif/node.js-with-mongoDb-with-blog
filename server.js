const express = require("express");

const app = express();

const cors = require("cors");

const mongoose = require("mongoose");

const crypto = require("crypto").webcrypto;

globalThis.crypto = crypto;

require("dotenv").config();

const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());

const blogSchema = new mongoose.Schema({

    title : {
        type : String,
        required : [true, "Title is mandatory"],
        trim : true,
        minlength : [5 , "title must be at least 5 letters long"],
        maxlength : [25 , "title must be at most 25 letters long"]
    },

    content : {
        type : String,
        required : [true, "Content is mandatory"],
        trim : true,
        minlength : [5 , "content must be at least 5 letters long"],
        maxlength : [100 , "content must be at most 100 letters long"]
    },

    author : {
        type : String,
        required : [true, "Author is mandatory"],
    },

    category : {
        type : String,
        required : [true, "Category is mandatory"],
    }

},

{
    timestamps : true
}

);

const Blog = mongoose.model("Blog", blogSchema);


//create a blog 
app.post('/api/blogs', async (req, res) => {
    try {
        let newBlogBody = req.body;
        let newBlog = await Blog.create(newBlogBody);
        res.status(201).json({
            message : "blog created successfully",
            data : newBlog
        })
    }catch(err) {
        if(err.name === "ValidationError") {
            res.status(400).json({
                message : "validation error",
                error : Object.values(err.errors).map(e => e.message)

            })
    }
    else {
        res.status(500).json({
            message : "internal server error",
        })
    }
    }
})

//read all blogs 
app.get('/api/blogs', async (req, res) => {
    try {
        let blogs = await Blog.find();
        res.status(200).json({
            message : "blogs fetched successfully",
            data : blogs
        })
    }catch(err) {
        res.status(500).json({
            message : "internal server error",
        })
    }

})

//read a single blog 
app.get('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params
        let blog = await Blog.findById(id)

        if (!blog) {
            res.status(400).json({
                message: 'Blog Not Found'
            })
        }

        res.status(200).json({
            message: 'Blog found successfully!!!',
            data: blog
        })
    } catch (err) {
        if (err.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid id format'
            })
        }

        else {
            res.status(500).json({
                message: 'Server Issue'
            })
        }
    }
})

//update a blog
app.patch('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params
        let body = req.body
        let blog = await Blog.findByIdAndUpdate(id, body, {
            new: true,
            runValidators: true,
            strict: true,
        })
        res.status(201).json({
            message: 'Blog Updated Successfully!!!',
            data: blog
        })
    } catch (err) {
        if (err.name === 'CastError') {
            res.status(400).json({
                message : 'Please Provide Valid Id'
            })
        } else if (err.name === 'ValidationError') {
            res.status(400).json({
                message : 'Please Provide Valid Data'
            })
        } else {
            res.status(500).json({
                message : 'Server Issue'
            })
        }
    }
})

//delete a blog
app.delete('/api/blogs/:id', async (req, res)=>{
    let {id} = req.params
    let blog = await Blog.findByIdAndDelete(id)

    if(!blog){
        res.status(400).json({
            message : `Blog is not found with id ${id} `
        })
    }

    res.status(200).json({
        message : 'Blog deleted successfully !!!',
        data : blog
    })
})


async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MongoDb URI missing in env folder file")
        }

        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Mongodb connected")

        app.listen(PORT, () => {
            console.log('server is running on port ${PORT}')
        })

    } catch (err) {
        console.log("Error", err.message)
        process.exit(1)
    }
}
startServer()






