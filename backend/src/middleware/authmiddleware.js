
import jwt from "jsonwebtoken"

export async function authuser(req, res, next) {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(401).json({
            message: "Token not provided"
        })
    }
    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET)
    }
    catch (err) {
        return res.status(401).json({
            message: "invalid token"
        })
    }

    req.user = decoded
    next()
}


