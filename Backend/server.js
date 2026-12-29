require("dotenv").config()
const app = require("./src/app.js")
const connectToDB = require("./src/config/database.js")

async function startServer() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is required to start the authentication service")
    }

    await connectToDB()

    const port = Number(process.env.PORT) || 3000
    app.listen(port, () => {
        console.log(`server is running on port ${port}`)
    })
}

startServer().catch((err) => {
    console.error(`Server startup failed (${err.name || "Error"})`)
    process.exit(1)
})
