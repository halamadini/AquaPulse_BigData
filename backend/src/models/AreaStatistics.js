
import { getDB } from '../config/database.js';

const COLLECTION_NAME = 'areaStatistics';
const ALERTS_COLLECTION = 'alerts';
const REPORTS_COLLECTION = 'reports';

const REQUIRED_FIELDS = [
    'totalReports',
    'waterOutages',
    'lowPressure',
    'waterLeaks'
];

function validationError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
}

function prepareAreaStatistics(statistics) {
    if (
        !statistics ||
        typeof statistics !== 'object' ||
        Array.isArray(statistics)
    ) {
        throw validationError('Invalid area statistics object');
    }

    const area = String(statistics.area ?? '').trim();

    if (!area) {
        throw validationError('Area is required');
    }

    const calculatedAt = new Date(statistics.calculatedAt);

    if (Number.isNaN(calculatedAt.getTime())) {
        throw validationError(
            'Valid calculatedAt timestamp from Spark is required'
        );
    }

    const prepared = {
        area,
        calculatedAt
    };

    for (const field of REQUIRED_FIELDS) {
        const value = Number(statistics[field]);

        if (
            statistics[field] === null ||
            statistics[field] === undefined ||
            !Number.isSafeInteger(value) ||
            value < 0
        ) {
            throw validationError(
                `Invalid statistics field: ${field}`
            );
        }

        prepared[field] = value;
    }

    return prepared;
}

// Save Spark SQL statistics directly into MongoDB.
export async function saveAreaStatistics(statisticsList) {
    if (!Array.isArray(statisticsList)) {
        throw validationError('Statistics must be an array');
    }

    if (statisticsList.length === 0) {
        return {
            received: 0,
            saved: 0,
            areas: 0
        };
    }

    const preparedStatistics =
        statisticsList.map(prepareAreaStatistics);

    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    await collection.createIndex(
        { area: 1 },
        { unique: true }
    );

    const operations = preparedStatistics.map(item => ({
        updateOne: {
            filter: {
                area: item.area
            },
            update: {
                $set: item
            },
            upsert: true
        }
    }));

    const result = await collection.bulkWrite(
        operations,
        { ordered: true }
    );

    return {
        received: preparedStatistics.length,
        inserted: result.upsertedCount,
        updated: result.modifiedCount,
        matched: result.matchedCount,
        areas: preparedStatistics.length
    };
}

// Return all area statistics.
export async function getAllAreaStatistics() {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({})
        .sort({ area: 1 })
        .toArray();
}

export async function getLatestAreaStatistics() {
    return getAllAreaStatistics();
}

// Calculate the dashboard summary from stored data.
export async function getDashboardSummary() {
    const db = getDB();

    const reportsCollection =
        db.collection(REPORTS_COLLECTION);

    const alertsCollection =
        db.collection(ALERTS_COLLECTION);

    const [
        statistics,
        totalStoredReports,
        totalAlerts,
        alertsByLevel
    ] = await Promise.all([
        getLatestAreaStatistics(),

        reportsCollection.countDocuments({}),

        alertsCollection.countDocuments({}),

        alertsCollection.aggregate([
            {
                $group: {
                    _id: '$alertLevel',
                    count: { $sum: 1 }
                }
            }
        ]).toArray()
    ]);

    const summary = statistics.reduce(
        (result, item) => {
            result.totalReports +=
                Number(item.totalReports) || 0;

            result.waterOutages +=
                Number(item.waterOutages) || 0;

            result.lowPressure +=
                Number(item.lowPressure) || 0;

            result.waterLeaks +=
                Number(item.waterLeaks) || 0;

            if (Number(item.totalReports) > 0) {
                result.affectedAreas += 1;
            }

            return result;
        },
        {
            totalReports: 0,
            waterOutages: 0,
            lowPressure: 0,
            waterLeaks: 0,
            affectedAreas: 0
        }
    );

    const alertLevels = {
        HIGH: 0,
        MEDIUM: 0,
        LOW: 0,
        UNKNOWN: 0
    };

    alertsByLevel.forEach(item => {
        if (Object.hasOwn(alertLevels, item._id)) {
            alertLevels[item._id] = item.count;
        }
    });

    const calculatedAt = statistics.reduce(
        (latest, item) => {
            if (
                !latest ||
                new Date(item.calculatedAt) > new Date(latest)
            ) {
                return item.calculatedAt;
            }

            return latest;
        },
        null
    );

    return {
        ...summary,
        totalReports: totalStoredReports,
        storedReports: totalStoredReports,
        totalAlerts,
        alertLevels,
        calculatedAt
    };
}

