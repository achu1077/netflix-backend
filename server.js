const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app=express();
app.use(express.json());
app.use(cors());

const DEFAULT_FEATURED_MOVIES = [
    {
        name: "Squid Game",
        video: "https://www.youtube.com/watch?v=oqxAJKy0ii4",
        trailer: "https://www.youtube.com/watch?v=oqxAJKy0ii4",
        desc: "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits with deadly high stakes.",
        cast: "Lee Jung-jae, Park Hae-soo, Wi Ha-joon, HoYeon Jung",
        genre: "Thriller, Survival Drama, Mystery",
        cover: "/posters/squid-game.jpg",
        poster: "/posters/squid-game.jpg",
        rating: "8.0",
        year: "2021",
        releaseYear: "2021",
    },
    {
        name: "Alice in Borderland",
        video: "https://www.youtube.com/watch?v=49_44FFKZ1M",
        trailer: "https://www.youtube.com/watch?v=49_44FFKZ1M",
        desc: "An aimless gamer and his two friends find themselves in a parallel Tokyo, where they are forced to compete in a series of sadistic games to survive.",
        cast: "Kento Yamazaki, Tao Tsuchiya, Nijiro Murakami, Ayaka Miyoshi",
        genre: "Sci-Fi, Thriller, Survival Drama",
        cover: "/posters/alice-in-borderland.jpg",
        poster: "/posters/alice-in-borderland.jpg",
        rating: "7.8",
        year: "2020",
        releaseYear: "2020",
    },
    {
        name: "Game of Thrones",
        video: "https://youtu.be/bjqEWgDVPe0?si=ygQbpc9gy-Y05LoJ",
        trailer: "https://youtu.be/bjqEWgDVPe0?si=ygQbpc9gy-Y05LoJ",
        desc: "Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.",
        cast: "Kit Harington, Emilia Clarke, Lena Headey, Peter Dinklage",
        genre: "Action, Adventure, Fantasy Drama",
        cover: "/posters/game-of-thrones.jpg",
        poster: "/posters/game-of-thrones.jpg",
        rating: "9.2",
        year: "2011",
        releaseYear: "2011",
    },
    {
        name: "Breaking Bad",
        video: "https://youtu.be/HhesaQXLuRY?si=cjGYLQCHqLBE1n4D",
        trailer: "https://youtu.be/HhesaQXLuRY?si=cjGYLQCHqLBE1n4D",
        desc: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student to secure his family future.",
        cast: "Bryan Cranston, Anna Gunn, Aaron Paul, Bob Odenkirk",
        genre: "Crime Drama, Thriller",
        cover: "/posters/breaking-bad.jpg",
        poster: "/posters/breaking-bad.jpg",
        rating: "9.5",
        year: "2008",
        releaseYear: "2008",
    },
    {
        name: "Dark",
        video: "https://youtu.be/ESEUoa-mz2c?si=t5mlSSller2lZmw8",
        trailer: "https://youtu.be/ESEUoa-mz2c?si=t5mlSSller2lZmw8",
        desc: "A family saga with a supernatural twist set in a German town where the disappearance of two young children exposes the relationships among four families.",
        cast: "Louis Hofmann, Lisa Vicari, Oliver Masucci, Jordis Triebel",
        genre: "Sci-Fi, Mystery, Thriller",
        cover: "/posters/dark.jpg",
        poster: "/posters/dark.jpg",
        rating: "8.7",
        year: "2017",
        releaseYear: "2017",
    },
    {
        name: "Lost",
        video: "https://www.youtube.com/watch?v=KTu8iDynwNc",
        trailer: "https://www.youtube.com/watch?v=KTu8iDynwNc",
        desc: "The survivors of a plane crash are forced to work together in order to survive on a seemingly deserted tropical island filled with dark mysteries.",
        cast: "Matthew Fox, Evangeline Lilly, Josh Holloway, Terry O'Quinn",
        genre: "Adventure, Mystery, Sci-Fi Drama",
        cover: "/posters/lost.jpg",
        poster: "/posters/lost.jpg",
        rating: "8.3",
        year: "2004",
        releaseYear: "2004",
    },
    {
        name: "Vikings",
        video: "https://www.youtube.com/watch?v=9GgxinPwAGc",
        trailer: "https://www.youtube.com/watch?v=9GgxinPwAGc",
        desc: "Vikings transports us to the brutal and mysterious world of Ragnar Lothbrok, a Viking warrior and farmer who yearns to explore and raid distant shores across the ocean.",
        cast: "Travis Fimmel, Katheryn Winnick, Clive Standen, Gustaf Skarsgard",
        genre: "Action, Adventure, Historical Drama",
        cover: "/posters/vikings.jpg",
        poster: "/posters/vikings.jpg",
        rating: "8.5",
        year: "2013",
        releaseYear: "2013",
    },
];

async function seedFeaturedMovies() {
    try {
        for (const movie of DEFAULT_FEATURED_MOVIES) {
            const exists = await MovieModel.findOne({
                name: { $regex: `^${escapeRegex(movie.name)}$`, $options: "i" },
            });
            if (!exists) {
                await MovieModel.create(movie);
            }
        }
    } catch (error) {
        console.error("Failed to seed featured movies:", error.message);
    }
}

mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log("MONGO DB connected");
    seedFeaturedMovies();
}).catch((err) => console.log(err));

const Movies = new mongoose.Schema({
        name:String,
        video:String,
        trailer:String,
        desc:String,
        cast:String,
        genre:String,
        cover:String,
        poster:String,
        rating:String,
        year:String,
        releaseYear:String,

});

const UserSchema = new mongoose.Schema({
    username:String,
    email:String,
    password:String,
})

const MovieModel=mongoose.model("movies",Movies);
const UserModel = mongoose.model("users",UserSchema);

app.post("/login",async(req,res)=>{
    try {
        const rawEmail = typeof req.body.email === "string" ? req.body.email.trim() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if(!rawEmail || !password){
            return res.status(400).json({message:"Email and password are required"});
        }

        const user = await UserModel.findOne({
            email: { $regex: `^${escapeRegex(rawEmail)}$`, $options: "i" }
        });
        if(!user){
            return res.status(404).json({message:"User not found. Please sign up first."});
        }
        const match=await bcrypt.compare(password,user.password);
        if(!match){
            return res.status(401).json({message:"Incorrect password"});
        }
        res.json({
            message:"Login Successful",
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
       res.status(500).json({message:"Login failed", error: error.message}); 
    }
});

app.post("/signup",async(req,res)=>{
    try {
        const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
        const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
        const password = typeof req.body.password === "string" ? req.body.password : "";

        if(!email || !username || !password){
            return res.status(400).json({message:"Username, email, and password are required"});
        }

        const existingUser = await UserModel.findOne({
            email: { $regex: `^${escapeRegex(email)}$`, $options: "i" }
        });
        if(existingUser){
            return res.status(409).json({message:"An account with this email already exists"});
        }

        const hashpass = await bcrypt.hash(password,10);
        const user = new UserModel({
            username:username,
            email:email,
            password:hashpass
        });
        await user.save();
        res.json({message:"User added"});
  } catch (error){
      res.status(500).json({message:"Signup failed", error: error.message});

    }
})

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.get('/movies',async(req,res)=>{
    try {
        const searchTerm = typeof req.query.search === "string"
            ? req.query.search.trim()
            : "";
        const filter = searchTerm
            ? { name: { $regex: escapeRegex(searchTerm), $options: "i" } }
            : {};
        const movie_ind=await MovieModel.find(filter).lean();
        res.json(movie_ind);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch movies", error: error.message });
    }
})

app.get("/test",(req,res) => {
    console.log("Test OK");
    res.send("Test OK");
    

})

app.listen(5000,()=>{
    console.log("port runnging at 5000");

})