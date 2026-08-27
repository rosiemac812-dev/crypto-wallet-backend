import { Request, Response, NextFunction } from 'express'
import { AuthService } from '../services/AuthService'

declare global {
  namespace Express {
    interface Request {
      userId?: string
      email?: string
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const authService = new AuthService()
    const decoded = authService.verifyToken(token)
    req.userId = decoded.userId
    req.email = decoded.email
    next()
  } catch (error: any) {
    return res.status(401).json({ error: error.message })
  }
}
