const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

const getCookieOptions = (req) => {
    const isHttps = process.env.NODE_ENV === "production" || 
                    process.env.COOKIE_SECURE === "true" || 
                    (req && (req.secure || req.headers['x-forwarded-proto'] === 'https')) ||
                    (process.env.CLIENT_URL && process.env.CLIENT_URL.startsWith('https'));
    return {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax"
    };
};

async function registerUserController(req, res){

    const { username, email, password } = req.body || {}

    if (typeof username !== "string" || !username.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password){
        return res.status(400).json({
            message: "Please provide username, email and password"
        })
    }

    const normalizedUsername = username.trim()
    const normalizedEmail = email.trim().toLowerCase()

    const isUserAlreadyExists = await userModel.findOne({
        $or: [{username: normalizedUsername},{email: normalizedEmail}]
    })

    if(isUserAlreadyExists){
        return res.status(400).json({
            message: "Account already exists with this email address or username"
        })
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username: normalizedUsername,
        email: normalizedEmail,
        password: hash
    })
    
    const token = jwt.sign(
        {id: user._id, username: user.username },
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token, getCookieOptions(req))

    res.status(201).json({
        message: "user registered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email 
        }
    })
}

async function loginUserController(req,res){
    const {email,password} = req.body || {}
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
        return res.status(400).json({ message: "Please provide email and password" })
    }

    const submittedEmail = email.trim()
    const normalizedEmail = submittedEmail.toLowerCase()
    const user = await userModel.findOne({email: submittedEmail}) ||
        (submittedEmail !== normalizedEmail ? await userModel.findOne({email: normalizedEmail}) : null)

    if (!user){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)

    if(!isPasswordValid){
        return res.status(400).json({
            message: "Invalid email or password"
        })
    }

    const token = jwt.sign(
        {id: user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token, getCookieOptions(req))

    res.status(200).json({
        message:"user login successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

async function logoutUserController(req, res){
    const token = req.cookies.token 

    if(token){
        await tokenBlacklistModel.create({token})
    }
    res.clearCookie("token", getCookieOptions(req))

    res.status(200).json({
        message: "user logged out successfully"
    })
}

async function getMeController(req, res){
    const user = await userModel.findById(req.user.id)

    if (!user) {
        return res.status(401).json({ message: "Session is no longer valid. Please sign in again." })
    }

    res.status(200).json({
        message:"user details fetched successfully",
        user:{
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
