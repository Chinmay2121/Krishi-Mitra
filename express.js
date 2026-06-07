const express = require('express');
const app = express();
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const { Timestamp } = require('mongodb');
const session = require('express-session');

// Session configuration
app.use(session({
    secret: 'krishi-mitra-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

app.use(bodyParser.json());
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.sendFile("entry.html", { root: __dirname + "/public" });
});

app.get("/signupinvestor", (req, res) => {
    res.sendFile("/signupinvestor.html", { root: __dirname + "/public" });
});
app.get("/signupfarmer", (req, res) => {
    res.sendFile("/signupfarmer.html", { root: __dirname + "/public" });
});

// Logout route
app.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/entry");
});

app.listen(3000, function() {
    console.log("Server is running at http://localhost:3000");
});

mongoose.connect('mongodb://localhost:27017/krishimitradb')
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("Error connecting to MongoDB:", err));

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

// Define schemas
const investorSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const farmerSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const farmerProfileSchema = new mongoose.Schema({
    username: String,  // Link to farmer username
    name: String,
    contact_number: String,
    email: String,
    land_id: String,
    land_size: String,
    location: String,
    soil_type: String,
    irrigation_type: String,
    crop_name: String,
    yield: String,
    createdAt: { type: Date, default: Date.now }
});

const investmentSchema = new mongoose.Schema({
    investorUsername: String,
    amount: Number,
    cardNumber: String,
    expiryDate: String,
    cvv: String,
    createdAt: { type: Date, default: Date.now }
});

const investorProfileSchema = new mongoose.Schema({
    username: String,  // Link to investor username
    email: String,
    phone: String,
    address: String,
    bio: String,
    createdAt: { type: Date, default: Date.now }
});

// Create models
const Investor = mongoose.model('Investor', investorSchema);
const Farmer = mongoose.model('Farmer', farmerSchema);
const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);
const Investment = mongoose.model('Investment', investmentSchema);
const InvestorProfile = mongoose.model('InvestorProfile', investorProfileSchema);

app.post("/signupinvestor", async (req, res) => {
    const { username1, password1 } = req.body;

    try {
        const newInvestor = new Investor({ username: username1, password: password1 });
        await newInvestor.save();
        console.log("Investor signed up successfully");
        res.redirect("/logininvestor");
    } catch (error) {
        console.error("Error signing up investor:", error);
        res.status(500).send("Error signing up investor. Username may already exist.");
    }
});

app.post("/signupfarmer", async (req, res) => {
    const { username, password } = req.body;

    try {
        const newFarmer = new Farmer({ username: username, password: password });
        await newFarmer.save();
        console.log("Farmer signed up successfully");
        res.redirect("/loginfarmer");
    } catch (error) {
        console.error("Error signing up farmer:", error);
        res.status(500).send("Error signing up farmer. Username may already exist.");
    }
});

app.post("/profile", async (req, res) => {
    // Check if user is logged in and is a farmer
    if (!req.session.userId || req.session.userType !== 'farmer') {
        return res.status(403).send("Access denied. Only farmers can create profiles. Please login as a farmer.");
    }

    const {
        name,
        contact_number,
        email,
        land_id,
        land_size,
        location,
        soil_type,
        irrigation_type,
        crop_name,
        yield
    } = req.body;

    try {
        const newProfile = new FarmerProfile({
            username: req.session.username, // Use logged-in farmer's username from session
            name,
            contact_number,
            email,
            land_id,
            land_size,
            location,
            soil_type,
            irrigation_type,
            crop_name,
            yield
        });
        await newProfile.save();
        console.log("Farmer profile saved successfully for:", req.session.username);
        res.redirect("/farmerhome");
    } catch (error) {
        console.error("Error saving farmer profile:", error);
        res.status(500).send("Error saving farmer profile");
    }
});

// Investor profile routes
app.get("/investor-profile", (req, res) => {
    // Check if user is logged in and is an investor
    if (!req.session.userId || req.session.userType !== 'investor') {
        return res.sendFile("/access-denied.html", { root: __dirname + "/public" });
    }
    res.sendFile("/investor-profile.html", { root: __dirname + "/public" });
});

app.post("/investor-profile", async (req, res) => {
    // Check if user is logged in and is an investor
    if (!req.session.userId || req.session.userType !== 'investor') {
        return res.status(403).json({ success: false, message: "Access denied. Only investors can create profiles." });
    }

    const { email, phone, address, bio } = req.body;

    try {
        const newProfile = new InvestorProfile({
            username: req.session.username, // Use logged-in investor's username from session
            email,
            phone,
            address,
            bio: bio || ''
        });
        await newProfile.save();
        console.log("Investor profile saved successfully for:", req.session.username);
        res.json({ success: true, message: "Profile created successfully!" });
    } catch (error) {
        console.error("Error saving investor profile:", error);
        res.status(500).json({ success: false, message: "Error saving investor profile" });
    }
});
app.post("/logininvestor", async (req, res) => {
    const username1 = req.body.username1;
    const password1 = req.body.password1;

    try {
        const investor = await Investor.findOne({ username: username1, password: password1 });
        if (investor) {
            // Save session
            req.session.userId = investor._id;
            req.session.username = investor.username;
            req.session.userType = 'investor';
            res.redirect("/farmerhome");
        } else {
            res.status(401).send("Invalid username or password");
        }
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).send("Error during login");
    }
});

app.post("/loginfarmer", async (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    try {
        const farmer = await Farmer.findOne({ username: username, password: password });
        if (farmer) {
            // Save session
            req.session.userId = farmer._id;
            req.session.username = farmer.username;
            req.session.userType = 'farmer';
            res.redirect("/farmerhome");
        } else {
            res.status(401).send("Invalid username or password");
        }
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).send("Error during login");
    }
});

app.get("/contact", (req, res) => {
    res.sendFile("/contact.html", { root: __dirname + "/public" });
});
app.get("/entry", (req, res) => {
    res.sendFile("/entry.html", { root: __dirname + "/public" });
});
app.get("/about", (req, res) => {
    res.sendFile("/about.html", { root: __dirname + "/public" });
});
app.get("/farmerhome", (req, res) => {
    res.sendFile("/farmerhome.html", { root: __dirname + "/public" });
});
app.get("/farmer", (req, res) => {
    res.sendFile("/farmer.html", { root: __dirname  + "/public"});
});
app.get("/investment-application", (req, res) => {
    res.sendFile("/investment-application.html", { root: __dirname + "/public"});
});
app.get("/investor", (req, res) => {
    res.sendFile("/investor.html", { root: __dirname + "/public"});
});
app.get("/loginfarmer", (req, res) => {
    res.sendFile("/loginfarmer.html", { root: __dirname + "/public" });
});
app.get("/logininvestor", (req, res) => {
    res.sendFile("/logininvestor.html", { root: __dirname + "/public"});
});
app.get("/profile", (req, res) => {
    // Check if user is logged in
    if (!req.session.userId) {
        return res.sendFile("/access-denied.html", { root: __dirname + "/public" });
    }
    
    // Redirect based on user type
    if (req.session.userType === 'farmer') {
        res.sendFile("/profile.html", { root: __dirname + "/public" });
    } else if (req.session.userType === 'investor') {
        res.redirect("/investor-profile");
    } else {
        return res.sendFile("/access-denied.html", { root: __dirname + "/public" });
    }
});
app.get("/rbiguide", (req, res) => {
    res.sendFile("/rbiguide.html", { root: __dirname + "/public"});
});



app.get("/signupinvestor", (req, res) => {
    res.sendFile("/signupinvestor.html", { root: __dirname + "/public"});
});
app.get("/frontpage", (req, res) => {
    res.sendFile("/frontpage.html", { root: __dirname + "/public" });
});

// Route to view all farmers
app.get("/view-farmers", async (req, res) => {
    res.sendFile("/view-farmers.html", { root: __dirname + "/public" });
});

// API to get all farmers data with their profiles
app.get("/api/farmers", async (req, res) => {
    try {
        // Include passwords for admin view
        const farmers = await Farmer.find({});
        const farmerProfiles = await FarmerProfile.find({});
        
        // Merge farmer data with their profiles
        const farmersWithProfiles = farmers.map(farmer => {
            const profile = farmerProfiles.find(p => p.username === farmer.username);
            return {
                username: farmer.username,
                password: farmer.password, // Include password for admin
                createdAt: farmer.createdAt,
                profile: profile || null
            };
        });
        
        res.json({ farmers: farmersWithProfiles });
    } catch (error) {
        console.error("Error fetching farmers:", error);
        res.status(500).json({ error: "Error fetching farmers" });
    }
});

// API to verify password and get farmer details
app.post("/api/farmer-details", async (req, res) => {
    const { username, password } = req.body;
    try {
        const farmer = await Farmer.findOne({ username: username, password: password });
        if (farmer) {
            const profile = await FarmerProfile.findOne({ username: username });
            res.json({ success: true, farmer: { username: farmer.username, createdAt: farmer.createdAt }, profile });
        } else {
            res.status(401).json({ success: false, message: "Invalid password" });
        }
    } catch (error) {
        console.error("Error fetching farmer details:", error);
        res.status(500).json({ error: "Error fetching farmer details" });
    }
});

// Route to view all investors
app.get("/view-investors", async (req, res) => {
    res.sendFile("/view-investors.html", { root: __dirname + "/public" });
});

// API to get all investors data with their profiles
app.get("/api/investors", async (req, res) => {
    try {
        // Include passwords for admin view
        const investors = await Investor.find({});
        const investorProfiles = await InvestorProfile.find({});
        
        // Merge investor data with their profiles
        const investorsWithProfiles = investors.map(investor => {
            const profile = investorProfiles.find(p => p.username === investor.username);
            return {
                username: investor.username,
                password: investor.password, // Include password for admin
                createdAt: investor.createdAt,
                profile: profile || null
            };
        });
        
        res.json({ investors: investorsWithProfiles });
    } catch (error) {
        console.error("Error fetching investors:", error);
        res.status(500).json({ error: "Error fetching investors" });
    }
});

// API to verify password and get investor details
app.post("/api/investor-details", async (req, res) => {
    const { username, password } = req.body;
    try {
        const investor = await Investor.findOne({ username: username, password: password });
        if (investor) {
            const investments = await Investment.find({ investorUsername: username });
            res.json({ success: true, investor: { username: investor.username, createdAt: investor.createdAt }, investments });
        } else {
            res.status(401).json({ success: false, message: "Invalid password" });
        }
    } catch (error) {
        console.error("Error fetching investor details:", error);
        res.status(500).json({ error: "Error fetching investor details" });
    }
});

// Route to handle investment/payment
app.post("/pay", async (req, res) => {
    const { amount, cardNumber, expiryDate, cvv, investorUsername } = req.body;

    try {
        const newInvestment = new Investment({
            investorUsername: investorUsername || "Anonymous",
            amount,
            cardNumber: cardNumber.slice(-4), // Store only last 4 digits for security
            expiryDate,
            cvv: "***", // Don't store CVV
        });
        await newInvestment.save();
        console.log("Investment saved successfully");
        res.status(200).send("Investment completed");
    } catch (error) {
        console.error("Error saving investment:", error);
        res.status(500).send("Error saving investment");
    }
});

// Admin login page route
app.get("/admin-login", (req, res) => {
    res.sendFile("/admin-login.html", { root: __dirname + "/public" });
});

// Admin login POST route
app.post("/admin-login", async (req, res) => {
    const { username, password } = req.body;
    
    // Hardcoded admin credentials (username: admin, password: admin)
    if (username === 'admin' && password === 'admin') {
        // Set admin session
        req.session.isAdmin = true;
        req.session.adminUsername = username;
        res.json({ success: true, message: "Login successful" });
    } else {
        res.json({ success: false, message: "Invalid username or password" });
    }
});

// Admin logout route
app.post("/admin-logout", (req, res) => {
    req.session.isAdmin = false;
    req.session.adminUsername = null;
    res.json({ success: true, message: "Logged out successfully" });
});

// Admin page route (protected)
app.get("/admin", (req, res) => {
    // Check if user is logged in as admin
    if (!req.session.isAdmin) {
        return res.redirect("/admin-login");
    }
    res.sendFile("/admin.html", { root: __dirname + "/public" });
});

// DELETE API - Delete a single farmer and their profile
app.delete("/api/farmers/:username", async (req, res) => {
    const { username } = req.params;
    
    try {
        // Delete farmer
        const farmerResult = await Farmer.deleteOne({ username: username });
        
        // Delete their profile
        const profileResult = await FarmerProfile.deleteMany({ username: username });
        
        if (farmerResult.deletedCount > 0) {
            console.log(`Deleted farmer: ${username} and ${profileResult.deletedCount} profile(s)`);
            res.json({ success: true, message: "Farmer deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "Farmer not found" });
        }
    } catch (error) {
        console.error("Error deleting farmer:", error);
        res.status(500).json({ success: false, message: "Error deleting farmer" });
    }
});

// DELETE API - Delete all farmers and profiles
app.delete("/api/farmers/all", async (req, res) => {
    try {
        const farmersResult = await Farmer.deleteMany({});
        const profilesResult = await FarmerProfile.deleteMany({});
        
        console.log(`Deleted all farmers: ${farmersResult.deletedCount} and profiles: ${profilesResult.deletedCount}`);
        res.json({ 
            success: true, 
            deletedCount: farmersResult.deletedCount,
            message: "All farmers deleted successfully" 
        });
    } catch (error) {
        console.error("Error deleting all farmers:", error);
        res.status(500).json({ success: false, message: "Error deleting farmers" });
    }
});

// DELETE API - Delete a single investor and their investments
app.delete("/api/investors/:username", async (req, res) => {
    const { username } = req.params;
    
    try {
        // Delete investor
        const investorResult = await Investor.deleteOne({ username: username });
        
        // Delete their profile
        const profileResult = await InvestorProfile.deleteMany({ username: username });
        
        // Delete their investments
        const investmentsResult = await Investment.deleteMany({ investorUsername: username });
        
        if (investorResult.deletedCount > 0) {
            console.log(`Deleted investor: ${username}, ${profileResult.deletedCount} profile(s), and ${investmentsResult.deletedCount} investment(s)`);
            res.json({ success: true, message: "Investor deleted successfully" });
        } else {
            res.status(404).json({ success: false, message: "Investor not found" });
        }
    } catch (error) {
        console.error("Error deleting investor:", error);
        res.status(500).json({ success: false, message: "Error deleting investor" });
    }
});

// DELETE API - Delete all investors and investments
app.delete("/api/investors/all", async (req, res) => {
    try {
        const investorsResult = await Investor.deleteMany({});
        const profilesResult = await InvestorProfile.deleteMany({});
        const investmentsResult = await Investment.deleteMany({});
        
        console.log(`Deleted all investors: ${investorsResult.deletedCount}, profiles: ${profilesResult.deletedCount}, and investments: ${investmentsResult.deletedCount}`);
        res.json({ 
            success: true, 
            deletedCount: investorsResult.deletedCount,
            message: "All investors deleted successfully" 
        });
    } catch (error) {
        console.error("Error deleting all investors:", error);
        res.status(500).json({ success: false, message: "Error deleting investors" });
    }
});



