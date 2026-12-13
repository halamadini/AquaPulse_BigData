
import { MongoClient } from 'mongodb'

let client
let database

export async function connectDB() {
    try {
        const uri = process.env.MONGODB_URI
        const databaseName = process.env.MONGODB_DATABASE

        if (!uri) {
            throw new Error('MONGODB_URI is missing in .env')
        }

        if (!databaseName) {
            throw new Error('MONGODB_DATABASE is missing in .env')
        }

        client = new MongoClient(uri)

        await client.connect()

        database = client.db(databaseName)

        await database.command({ ping: 1 })

        console.log(`MongoDB connected successfully: ${databaseName}`)

        return database
    } catch (error) {
        console.error('MongoDB connection failed:', error.message)
        throw error
    }
}

export function getDB() {
    if (!database) {
        throw new Error('Database is not connected yet')
    }

    return database
}
