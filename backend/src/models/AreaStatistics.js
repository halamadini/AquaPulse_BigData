
import { getDB } from '../config/database.js';

const COLLECTION_NAME = 'areaStatistics';

const REQUIRED_FIELDS = [
    'totalReports',
    'waterOutages',
    'lowPressure',
    'waterLeaks'
];


function prepareAreaStatistics(statistics) {
    if (!statistics || typeof statistics !== 'object') {
        throw new Error('Invalid area statistics object');
    }

    const area = String(statistics.area ?? '').trim();

    if (!area) {
        throw new Error('Area is required');
    }

    const prepared = {
        area,
        calculatedAt: new Date()
    };

    for (const field of REQUIRED_FIELDS) {
        const value = Number(statistics[field]);

        if (
            statistics[field] === null ||
            statistics[field] === undefined ||
            !Number.isSafeInteger(value) ||
            value < 0
        ) {
            throw new Error(`Invalid statistics field: ${field}`);
        }

        prepared[field] = value;
    }

    return prepared;
}


export async function saveAreaStatistics(statisticsList) {
    if (!Array.isArray(statisticsList)) {
        throw new Error('Statistics must be an array');
    }

    if (statisticsList.length === 0) {
        return {
            received: 0,
            saved: 0
        };
    }

    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    await collection.createIndex({
        area: 1,
        calculatedAt: -1
    });

    const preparedStatistics = statisticsList.map(
        prepareAreaStatistics
    );

    const result = await collection.insertMany(
        preparedStatistics
    );

    return {
        received: statisticsList.length,
        saved: result.insertedCount
    };
}


export async function getAllAreaStatistics() {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({})
        .sort({ calculatedAt: -1 })
        .toArray();
}


export async function getLatestAreaStatistics() {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .aggregate([
            {
                $sort: {
                    calculatedAt: -1
                }
            },
            {
                $group: {
                    _id: '$area',
                    latest: {
                        $first: '$$ROOT'
                    }
                }
            },
            {
                $replaceRoot: {
                    newRoot: '$latest'
                }
            },
            {
                $sort: {
                    area: 1
                }
            }
        ])
        .toArray();
}
