
import { getDB } from '../config/database.js';

const COLLECTION_NAME = 'alerts';

const VALID_ISSUE_TYPES = [
    'WATER_OUTAGE',
    'LOW_WATER_PRESSURE',
    'WATER_LEAK'
];

const VALID_ALERT_LEVELS = [
    'HIGH',
    'MEDIUM',
    'LOW',
    'UNKNOWN'
];

function validationError(message) {
    const error = new Error(message);
    error.statusCode = 400;
    return error;
}

function prepareAlert(alert) {
    if (!alert || typeof alert !== 'object' || Array.isArray(alert)) {
        throw validationError('Invalid alert object');
    }

    const reportId = String(alert.reportId ?? '').trim();
    const area = String(alert.area ?? '').trim();
    const issueType = String(alert.issueType ?? '').trim().toUpperCase();
    const alertLevel = String(alert.alertLevel ?? '').trim().toUpperCase();

    const reportedAt = new Date(alert.reportedAt);

    if (!reportId) throw validationError('Report ID is required');
    if (!area) throw validationError('Area is required');

    if (!VALID_ISSUE_TYPES.includes(issueType)) {
        throw validationError('Invalid issue type');
    }

    if (!VALID_ALERT_LEVELS.includes(alertLevel)) {
        throw validationError('Invalid alert level');
    }

    if (Number.isNaN(reportedAt.getTime())) {
        throw validationError('Invalid reportedAt timestamp');
    }

    return {
        reportId,
        area,
        issueType,
        reportedAt,
        alertLevel
    };
}

export async function saveAlerts(alerts) {
    if (!Array.isArray(alerts)) {
        throw validationError('Alerts must be an array');
    }

    if (alerts.length === 0) {
        return {
            received: 0,
            inserted: 0,
            updated: 0,
            matched: 0
        };
    }

    const preparedAlerts = alerts.map(prepareAlert);

    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    await collection.createIndex(
        { reportId: 1 },
        { unique: true }
    );

    const operations = preparedAlerts.map(alert => ({
        updateOne: {
            filter: { reportId: alert.reportId },
            update: { $set: alert },
            upsert: true
        }
    }));

    const result = await collection.bulkWrite(
        operations,
        { ordered: true }
    );

    return {
        received: alerts.length,
        inserted: result.upsertedCount,
        updated: result.modifiedCount,
        matched: result.matchedCount
    };
}

export async function getAllAlerts() {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({})
        .sort({ reportedAt: -1 })
        .toArray();
}

export async function getAlertsByArea(area) {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({ area })
        .sort({ reportedAt: -1 })
        .toArray();
}

export async function getAlertsByLevel(alertLevel) {
    const db = getDB();

    return db.collection(COLLECTION_NAME)
        .find({ alertLevel })
        .sort({ reportedAt: -1 })
        .toArray();
}
